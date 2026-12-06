import React, { useEffect, useRef, useState } from "react";
import {
  Stack,
  TextField,
  Button,
  Typography,
  MenuItem,
  Autocomplete,
  Grid,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Link, useParams, useNavigate } from "react-router-dom";
import PageHeader from "../../shared-components/PageHeader";
import {
  getUserMasterDropdowns,
  addUser,
  updateUser,
  getInviteUserById,
  type UserPayload,
} from "../../api/userService";
import useSnackState from "../../shared-components/snackbar/SnackState";
import dataConstant from "../../constants/dataConstants";
import CommonSnackBar from "../../shared-components/snackbar/CommonSnackbar";
import { trackPromise } from "react-promise-tracker";
import PhoneNumberInputField from "../../shared-components/form/PhoneNumberInputField";
import { userValidation } from "../../validation/userValidation";
import { handleApiError } from "../../utils/handleApiError";
import { USER_ERROR_MESSAGES } from "../../constants/ApiErrorMessageConstants";
import { capitalizeFirst } from "../../utils/formatters";

interface Option {
  unqGUID: string;
  name: string;
}

interface InviteUserForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  roleType: string;
  organizationName: Option | null;
  facilities: Option[];
  title?: string;
  physicianNpi?: string;
  address?: string;
  physicianPTAN?: string;
  status: string;
  isInvitationAccepted: boolean;
}

const UserForm: React.FC = () => {
  const { userId } = useParams();
  const isEdit = Boolean(userId);
  const navigate = useNavigate();
  const [roles, setRoles] = useState<Option[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [facilitiesList, setFacilitiesList] = useState<Option[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [orgsLoaded, setOrgsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<InviteUserForm>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      roleType: "",
      organizationName: null,
      facilities: [],
      title: "",
      physicianNpi: "",
      address: "",
      physicianPTAN: "",
      status: "",
      isInvitationAccepted: false,
    },
  });

  const selectedOrganization = watch("organizationName");
  const selectedRoleId = watch("roleType");
  const selectedRoleObj = roles.find((r) => r.unqGUID === selectedRoleId);
  const selectedRoleName = selectedRoleObj?.name || "";
  const orgChangeInitialized = useRef(false);
  const roleChangeInitialized = useRef(false);
  const previousRole = useRef<string | null>(null);
  const showTitleField =
    dataConstant.rolesRequiringTitle.includes(selectedRoleName);
  const hideOrgFacility =
    dataConstant.rolesWithoutOrgFacility.includes(selectedRoleName);
  /** Load roles & organizations */
  useEffect(() => {
    trackPromise(
      getUserMasterDropdowns()
        .then((data) => {
          setRoles(data.roles || []);
          setOrganizations(data.organizations || []);
          setOrgsLoaded(true);
        })
        .catch((error) => {
          const message =
            error instanceof Error ? error.message : "Failed to load dropdowns";

          showSnackbar(message, "error");
        })
    );
  }, []);

  /** Fetch user if editing */
  useEffect(() => {
    if (!isEdit || !userId) return;
    setLoading(true);

    (async () => {
      try {
        const res = await trackPromise(getInviteUserById(userId));

        if (res?.status === dataConstant.APIStatus.Success) {
          setUserData(res.data);
          setLoading(false);
        } else {
          showSnackbar(res?.message || "Failed to load user", "error");
          return;
        }
      } catch (error: any) {
        handleApiError({
          error,
          moduleMessages: USER_ERROR_MESSAGES,
          navigate,
          redirectTo: "/users",
          showSnackbar,
        });
      }
    })();
  }, [isEdit, userId]);

  useEffect(() => {
    if (!userData || !orgsLoaded || organizations.length === 0) return;

    const roleId = userData.role?.unqGUID || "";

    // Check if this role should skip organization/facility loading
    const skipOrgFacility =
      dataConstant.rolesWithoutOrgFacility.includes(roleId);

    let org = null;
    let orgFacilities: any[] = [];
    let selectedFacilities: any[] = [];

    if (!skipOrgFacility && userData.organization?.unqGUID) {
      org = organizations.find(
        (o) => o.unqGUID === userData.organization.unqGUID
      );
      orgFacilities = org?.facilities || [];

      selectedFacilities =
        userData.facilities?.filter((f: any) =>
          orgFacilities.some((fo: any) => fo.unqGUID === f.unqGUID)
        ) || [];
    }

    // Reset form with user data
    setTimeout(() => {
      reset({
        firstName: capitalizeFirst(userData.firstName?.trim()) || "",
        lastName: capitalizeFirst(userData.lastName?.trim()) || "",
        email: userData.email?.trim() || "",
        phone: userData.phone || "",
        roleType: roleId,
        organizationName: skipOrgFacility ? null : org || null,
        facilities: skipOrgFacility ? [] : selectedFacilities,
        title: userData.title || "",
        physicianNpi: userData.physicianNPI?.trim() || "",
        address: userData.address?.trim() || "",
        physicianPTAN: userData?.physicianPTAN?.trim() || "",
        status:
          userData.isActive === true
            ? "Active"
            : userData.isActive === false
            ? "Inactive"
            : "Please select status",
        isInvitationAccepted: userData.isInvitationAccepted || false,
      });

      // Update local states for dependent dropdowns
      setFacilitiesList(skipOrgFacility ? [] : orgFacilities);
      orgChangeInitialized.current = false;
      roleChangeInitialized.current = false;
      previousRole.current = roleId;
    }, 0);
  }, [userData, orgsLoaded, organizations, reset]);

  /** Handle organization change */
  /** Handle organization change */
  useEffect(() => {
    if (!selectedOrganization) {
      setFacilitiesList([]);
      setValue("facilities", []); // reset facilities if no org selected
      return;
    }

    const org = organizations.find(
      (o) => o.unqGUID === selectedOrganization.unqGUID
    );

    if (!org) {
      setFacilitiesList([]);
      setValue("facilities", []); // reset facilities if org not found
      return;
    }

    const newFacilitiesList = org.facilities || [];
    setFacilitiesList(newFacilitiesList);

    // Calculate new value: only keep facilities that exist in the new org
    const prevFacilities = watch("facilities") || [];
    const updatedFacilities = prevFacilities.filter((f) =>
      newFacilitiesList.some((nf: Option) => nf.unqGUID === f.unqGUID)
    );

    setValue("facilities", updatedFacilities);
  }, [selectedOrganization, organizations, setValue, watch]);

  /** Clear facilities on role change if role requires skipping org/facility */
  useEffect(() => {
    if (!orgsLoaded) return;

    if (dataConstant.rolesWithoutOrgFacility.includes(selectedRoleId)) {
      setValue("facilities", []);
    }
  }, [selectedRoleId, orgsLoaded, setValue]);

  /** Submit Handler */
  const onSubmit = async (data: InviteUserForm) => {
    const payload: UserPayload = {
      ...data,
      role: data.roleType,
      email: data.email?.toLowerCase() ?? "",
      firstName: capitalizeFirst(data.firstName) ?? "",
      lastName: capitalizeFirst(data.lastName) ?? "",
      organizationId: data.organizationName?.unqGUID ?? null,
      facilityIds: data.facilities.map((f) => f.unqGUID),
      IsActive:
        data.status === "Active"
          ? true
          : data.status === "Inactive"
          ? false
          : null,
      inviteUserGuid: userId,
    };

    trackPromise(
      (async () => {
        try {
          setLoading(true);
          const res = isEdit
            ? await updateUser(payload)
            : await addUser(payload);
          if (String(res?.status) === dataConstant.APIStatus.Success) {
            showSnackbar(
              isEdit
                ? res?.message || "User updated successfully!"
                : res?.message || "User invited successfully!",
              "success"
            );
            setTimeout(() => navigate("/users"), 1500);
          } else {
            showSnackbar(res?.message || "Something went wrong!", "error");
          }
        } catch (err: any) {
          showSnackbar(
            err?.response?.data?.message || "Something went wrong!",
            "error"
          );
        } finally {
          setLoading(false);
        }
      })()
    );
  };

  /** Render */
  return (
    <>
      {/* Header */}
      <PageHeader
        title={isEdit ? "Edit User" : "Invite User"}
        subtitle={
          <Typography
            component="span"
            variant="body1"
            color="secondary.light"
            sx={{ opacity: 0.8 }}
          >
            {isEdit
              ? "Seamless user management starts here."
              : "Bring your people onboard with one click."}
          </Typography>
        }
        backPath="/users"
      />

      {/* Form */}
      <Stack flex="1 1 0" overflow="auto">
        <Grid
          container
          spacing={2}
          component="form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          {/* First Name */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="firstName"
              control={control}
              rules={userValidation.firstName}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="First Name"
                  placeholder="Enter first name"
                  fullWidth
                  slotProps={{ inputLabel: { required: true } }}
                  error={!!errors.firstName}
                  helperText={errors.firstName?.message}
                />
              )}
            />
          </Grid>

          {/* Last Name */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="lastName"
              control={control}
              rules={userValidation.lastName}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Last Name"
                  placeholder="Enter last name"
                  fullWidth
                  slotProps={{ inputLabel: { required: true } }}
                  error={!!errors.lastName}
                  helperText={errors.lastName?.message}
                />
              )}
            />
          </Grid>

          {/* Email */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="email"
              control={control}
              rules={userValidation.email}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  placeholder="Enter email"
                  fullWidth
                  slotProps={{
                    input: { readOnly: isEdit, disabled: isEdit },
                    inputLabel: { shrink: true, required: true },
                  }}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
          </Grid>

          {/* Phone */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <PhoneNumberInputField
              name="phone"
              control={control}
              label="Phone"
              required={false}
              messages={{
                minLength: "Please enter full 10 digit phone number",
                maxLength: "Too many digits entered",
              }}
            />
          </Grid>

          {/* Role Type */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="roleType"
              control={control}
              rules={userValidation.role}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Role"
                  fullWidth
                  slotProps={{
                    inputLabel: { required: true },
                    select: { displayEmpty: true },
                  }}
                  error={!!errors.roleType}
                  helperText={errors.roleType?.message}
                >
                  <MenuItem value="">Select role</MenuItem>
                  {roles.map((role) => (
                    <MenuItem key={role.unqGUID} value={role.unqGUID}>
                      {role.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          {hideOrgFacility && (
            <>
              {/* Organization Name  */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="organizationName"
                  control={control}
                  rules={userValidation.organizationName}
                  render={({ field }) => (
                    <Autocomplete
                      options={organizations}
                      getOptionLabel={(option) => option?.name || ""}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value || null)}
                      isOptionEqualToValue={(option, value) =>
                        option?.unqGUID === value?.unqGUID
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Organization Name"
                          placeholder="Select organization name"
                          fullWidth
                          slotProps={{ inputLabel: { required: true } }}
                          error={!!errors.organizationName}
                          helperText={errors.organizationName?.message}
                        />
                      )}
                    />
                  )}
                />
              </Grid>
              {/* Facilities  */}
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="facilities"
                  control={control}
                  rules={{
                    validate: (val) =>
                      val.length > 0 || userValidation?.facilityName?.message,
                  }}
                  render={({ field }) => {
                    const isOfficeManager =
                      selectedRoleName === dataConstant.officeManagerRoleName;
                    const selectedValue = isOfficeManager
                      ? field.value[0] || null
                      : field.value;

                    return (
                      <Autocomplete<Option, boolean, false, false>
                        multiple={!isOfficeManager}
                        options={facilitiesList}
                        getOptionLabel={(option) => option?.name ?? ""}
                        value={selectedValue as any}
                        onChange={(_, value) => {
                          if (isOfficeManager) {
                            field.onChange(value ? [value as Option] : []);
                          } else {
                            field.onChange(value as Option[]);
                          }
                        }}
                        isOptionEqualToValue={(option, value) =>
                          option.unqGUID === value.unqGUID
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Facilities"
                            slotProps={{ inputLabel: { required: true } }}
                            placeholder={
                              selectedOrganization
                                ? isOfficeManager
                                  ? "Select one facility"
                                  : "Select facilities"
                                : "Select an organization first"
                            }
                            error={!!errors.facilities}
                            helperText={errors.facilities?.message}
                          />
                        )}
                      />
                    );
                  }}
                />
              </Grid>
            </>
          )}
          {/* Additional Fields (conditional) */}
          {showTitleField && (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="title"
                  control={control}
                  rules={userValidation.title}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Title"
                      placeholder="Enter title"
                      fullWidth
                      slotProps={{ inputLabel: { required: true } }}
                      error={!!errors.title}
                      helperText={errors.title?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="physicianNpi"
                  control={control}
                  rules={userValidation.physicianNpi}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Physician NPI"
                      placeholder="Enter physician NPI"
                      slotProps={{
                        inputLabel: { required: true },
                        htmlInput: {
                          maxLength: 10,
                          inputMode: "numeric",
                        },
                      }}
                      fullWidth
                      error={!!errors.physicianNpi}
                      helperText={errors.physicianNpi?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Controller
                  name="address"
                  control={control}
                  rules={userValidation.address}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Address"
                      placeholder="Enter address"
                      fullWidth
                      slotProps={{ inputLabel: { required: true } }}
                      error={!!errors.address}
                      helperText={errors.address?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="physicianPTAN"
                  control={control}
                  rules={userValidation.physicianPTAN}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Physician PTAN"
                      placeholder="Enter physician PTAN"
                      fullWidth
                      slotProps={{ inputLabel: { required: true } }}
                      error={!!errors.physicianPTAN}
                      helperText={errors.physicianPTAN?.message}
                    />
                  )}
                />
              </Grid>
            </>
          )}

          {/* Status */}
          {isEdit && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Status"
                    fullWidth
                    error={!!errors.status}
                    helperText={errors.status?.message}
                  >
                    {((getValues("status") !== "Active" &&
                      getValues("status") !== "Inactive") ||
                      !getValues("isInvitationAccepted")) && (
                      <MenuItem value="Please select status">
                        Please select status
                      </MenuItem>
                    )}
                    <MenuItem value="Active">Active</MenuItem>
                    {getValues("isInvitationAccepted") && (
                      <MenuItem value="Inactive">Inactive</MenuItem>
                    )}
                  </TextField>
                )}
              />
            </Grid>
          )}

          {/* Buttons */}
          <Stack
            direction="row"
            justifyContent="flex-end"
            mt={4}
            gap={2}
            width="100%"
          >
            <Button
              variant="outlined"
              color="primary"
              component={Link}
              to="/users"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {isEdit ? "Save" : "Invite User"}
            </Button>
          </Stack>
        </Grid>

        {/* Snackbar */}
        <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      </Stack>
    </>
  );
};

export default UserForm;
