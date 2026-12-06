import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Grid, Stack, Typography } from "@mui/material";
import PageHeader from "../../shared-components/PageHeader";
import useSnackState from "../../shared-components/snackbar/SnackState";
import dataConstant from "../../constants/dataConstants";
import { getInviteUserById } from "../../api/userService";
import { trackPromise } from "react-promise-tracker";
import { dateFormat, formatPhoneNumber } from "../../utils/formatters";
import { handleApiError } from "../../utils/handleApiError";
import { USER_ERROR_MESSAGES } from "../../constants/ApiErrorMessageConstants";

const UserDetail = () => {
  const { userId } = useParams();
  const isView = Boolean(userId);
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  // Helper function

  // -----------------------------
  // Fetch User Details
  // -----------------------------
  useEffect(() => {
    if (!isView || !userId) return;

    (async () => {
      try {
        const res = await trackPromise(getInviteUserById(userId));

        if (res?.status === dataConstant.APIStatus.Success) {
          setUserData(res.data);
        } else {
          const message = "Invalid request. Data not found.";
          navigate("/users", {
            state: {
              error: message,
            },
          });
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
  }, [isView, userId]);
  // -----------------------------
  // Derived Role-Based Visibility
  // -----------------------------
  const roleName = userData?.role?.name || "";

  const showOrgFacility =
    dataConstant.rolesWithoutOrgFacility.includes(roleName);
  if (!userData) {
    return (
      <>
        <PageHeader title="User Details" subtitle="Loading..." />
        <Typography p={2}>Loading user details...</Typography>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="User Details"
        subtitle={
          <Typography component="span" variant="h6" color="secondary.main">
            Your complete user overview
          </Typography>
        }
      />

      <Stack overflow="auto" flex="1 1 0">
        <Stack gap={3} p={2}>
          <Grid container spacing={3}>
            {/* =====================
                BASIC INFORMATION 
            ====================== */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Name
              </Typography>
              <Typography variant="h6" color="secondary">
                {userData?.firstName} {userData?.lastName}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Email
              </Typography>
              <Typography variant="h6" color="secondary">
                {userData?.email}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Phone
              </Typography>
              <Typography variant="h6" color="secondary">
                {formatPhoneNumber(userData?.phone)}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Role
              </Typography>
              <Typography variant="h6" color="secondary">
                {roleName}
              </Typography>
            </Grid>

            {/* =====================
                ORGANIZATION
            ====================== */}
            {showOrgFacility && (
              <>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    Organization
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {userData?.organization?.name || "—"}
                  </Typography>
                </Grid>

                {/* =====================
                    FACILITIES (Multiple)
                ====================== */}
                {userData?.facilities?.length > 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="body2" color="secondary.light">
                      Facilities
                    </Typography>

                    <Stack mt={1} pl={1} spacing={1}>
                      {userData?.facilities.map((f: any) => (
                        <Typography
                          key={f.unqGUID}
                          variant="body1"
                          color="secondary"
                        >
                          • {f.name}
                        </Typography>
                      ))}
                    </Stack>
                  </Grid>
                )}
              </>
            )}
            {/* =====================
                TITLE / NPI (only if applicable)
            ====================== */}
            {dataConstant.rolesRequiringTitle.includes(roleName) && (
              <>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    Title
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {userData?.title || "—"}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    Physician NPI
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {userData?.physicianNPI || "—"}
                  </Typography>
                </Grid>
                {/* =====================
                SHIPPING ADDRESS
            ====================== */}
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    Address
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {userData?.address || "—"}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    Physician PTAN
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {userData?.physicianPTAN || "—"}
                  </Typography>
                </Grid>
              </>
            )}
            {/* =====================
                ACCOUNT STATUS
            ====================== */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Status
              </Typography>
              <Typography variant="h6" color="secondary">
                {userData?.onBoardingDate
                  ? userData?.isActive
                    ? "Active"
                    : "Inactive"
                  : "Invited"}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Onboarding Date
              </Typography>
              <Typography variant="h6" color="secondary">
                {userData?.onBoardingDate
                  ? dateFormat(userData?.onBoardingDate)
                  : "-"}
              </Typography>
            </Grid>
          </Grid>
        </Stack>
      </Stack>
    </>
  );
};

export default UserDetail;
