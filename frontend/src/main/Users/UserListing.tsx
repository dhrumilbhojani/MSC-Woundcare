import React, { useEffect, useState } from "react";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import GridComponent from "../../shared-components/GridComponent";
import {
  Chip,
  Stack,
  Button,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  IconCircleCheck,
  IconEye,
  IconMailForward,
  IconMapPin,
  IconPencil,
  IconTrash,
  IconUserPlus,
  IconUsersGroup,
  IconUserX,
} from "@tabler/icons-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import StatCard from "../../shared-components/StatCard";
import ConfirmDialog from "../../shared-components/ConfirmDialog";
import PageHeader from "../../shared-components/PageHeader";
import {
  deleteUser,
  getUserGridCount,
  getUserGridData,
  resendInvitation,
  type ResendUserInvitationPayload,
  type UserGridCountData,
  type UserListPayload,
} from "../../api/userService";
import useSnackState from "../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../shared-components/snackbar/CommonSnackbar";
import { trackPromise } from "react-promise-tracker";
import { useSelector } from "react-redux";
import { selectRolePermissionsList } from "../../redux/slice/UserSlice";
import dataConstant from "../../constants/dataConstants";

const UserListing: React.FC = () => {
  const navigate = useNavigate();
  const roleRightsPermissions = useSelector(selectRolePermissionsList);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "",
    onConfirm: () => {},
  });

  const [loading, setLoading] = useState(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const [userStats, setUserStats] = useState<UserGridCountData | null>(null);
  const [gridKey, setGridKey] = useState<string>("users"); // Used to refresh GridComponent
  const location = useLocation();
  const error = location.state?.error;

  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
    }
  }, [error]);
  // ---------------- Fetch User Stats ----------------
  const fetchUserStats = async () => {
    try {
      const res = await getUserGridCount();
      if (res.status === "Success" && res.data) {
        setUserStats(res.data);
      } else {
        showSnackbar(res.message || "unable to fetch user stats", "error");
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error);
    }
  };

  useEffect(() => {
    fetchUserStats();
  }, []);

  // ---------------- Handlers ----------------
  const handleView = (row: any) =>
    navigate(`/view-user/${row.id}`, { state: row });
  const handleEdit = (row: any) =>
    navigate(`/edit-user/${row.unqGUID}`, { state: row });
  const handleResendInvite = (row: UserListPayload) =>
    resendUserInvitation(row.unqGUID);

  const handleDelete = (user: any) => {
    setConfirmDialog({
      open: true,
      title: `Are you sure you want to delete ${user.fullName}?`,
      message: "You won’t be able to restore this user once deleted.",
      confirmText: "Delete",
      onConfirm: () => confirmDelete(user?.id),
    });
  };

  const resendUserInvitation = async (userInvitaionGUID: string) => {
    const payload: ResendUserInvitationPayload = {
      userInvitaionGUID: userInvitaionGUID,
    };

    trackPromise(
      (async () => {
        try {
          setLoading(true);
          const res = await resendInvitation(payload);
          if (String(res?.status) === dataConstant.APIStatus.Success) {
            showSnackbar(res?.message, "success");
          } else {
            showSnackbar(res?.message || "Something went wrong!", "error");
            window.location.reload();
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

  const confirmDelete = async (userId: string) => {
    const loggedInUserId = userId; // Replace with actual logged-in user id
    trackPromise(
      deleteUser(userId, loggedInUserId)
        .then((response) => {
          if (response.status === "Success") {
            showSnackbar("User deleted successfully!", "success");
            // Refresh grid by updating key
            setGridKey(`users_${Date.now()}`);
            // Refresh stats
            fetchUserStats();
            setConfirmDialog((prev) => ({ ...prev, open: false }));
          } else {
            showSnackbar(response.message, "error");
          }
        })
        .catch(() => {
          showSnackbar("Something went wrong!", "error");
        })
    );
  };

  // ---------------- Render Status Chip ----------------
  const renderStatusChip = (status: string) => {
    const statusMap: Record<
      string,
      { label: string; color: "success" | "info" | "error" | "default" }
    > = {
      Active: { label: "Active", color: "success" },
      Invited: { label: "Invited", color: "info" },
      Inactive: { label: "Inactive", color: "error" },
    };
    const { label, color } = statusMap[status] || statusMap.Inactive;
    return (
      <Chip
        label={label}
        color={color}
        className="MuiChip-lightFilled"
        size="small"
      />
    );
  };

  // ---------------- Grid Columns ----------------
  const columns: GridColDef[] = [
    { field: "fullName", headerName: "Name", flex: 1 },
    { field: "roleName", headerName: "Role", flex: 1 },
    {
      field: "orgName",
      headerName: "Organization",
      flex: 1.2,
      renderCell: ({ row }) => {
        return row.orgName ?? "-";
      },
    },
    {
      field: "facilityCount",
      headerName: "Facilities",
      flex: 1,
      renderCell: ({ row }) => {
        const count = row.facilityCount ?? 0;
        const facilityName = row.facilityName?.trim();
        const showTooltip = count > 0 && !!facilityName;

        if (count === 0) {
          return <Typography variant="body2">-</Typography>;
        }

        const facilityList = facilityName
          ?.split(",")
          .map((item: string) => item.trim())
          .filter(Boolean);

        const content = (
          <Stack direction="row" alignItems="center" spacing={1}>
            <IconMapPin size={18} stroke={1.5} color="#555" />
            <Typography variant="body2">{count}</Typography>
          </Stack>
        );

        return showTooltip ? (
          <Tooltip
            arrow
            title={
              <Stack spacing={0.5}>
                {facilityList.map((f: any, i: any) => (
                  <Typography key={i} variant="body2">
                    {f}
                  </Typography>
                ))}
              </Stack>
            }
          >
            <span>{content}</span>
          </Tooltip>
        ) : (
          content
        );
      },
    },

    {
      field: "phone",
      headerName: "Phone",
      flex: 1.5,
      renderCell: (params) => {
        if (!params.value) return "";

        // Remove non-digits
        let digits = String(params.value).replace(/\D/g, "");

        // If backend stored +1XXXXXXXXXX → remove leading 1 for UI
        if (digits.length === 11 && digits.startsWith("1")) {
          digits = digits.substring(1);
        }

        // If not 10 digits, return raw
        if (digits.length !== 10) return params.value;

        // Format UI
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(
          6
        )}`;
      },
    },
    { field: "email", headerName: "Email", flex: 1.5 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      renderCell: (params) => renderStatusChip(params.value),
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.5,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row">
          {roleRightsPermissions?.resendUserInvitation && (
            <Tooltip title="Resend Invite" arrow>
              <span>
                <IconButton
                  disabled={params.row.status !== "Invited"}
                  sx={{ py: 0 }}
                  color="secondary"
                  onClick={() => handleResendInvite(params.row)}
                >
                  <IconMailForward stroke={1.5} />
                </IconButton>
              </span>
            </Tooltip>
          )}
          {roleRightsPermissions?.viewUser && (
            <Tooltip title="View" arrow>
              <span>
                <IconButton
                  sx={{ py: 0 }}
                  color="secondary"
                  onClick={() => handleView(params.row)}
                >
                  <IconEye stroke={1.5} />
                </IconButton>
              </span>
            </Tooltip>
          )}
          {roleRightsPermissions?.editUser && (
            <Tooltip title="Edit" arrow>
              <span>
                <IconButton
                  sx={{ py: 0 }}
                  color="secondary"
                  onClick={() => handleEdit(params.row)}
                >
                  <IconPencil stroke={1.5} />
                </IconButton>
              </span>
            </Tooltip>
          )}
          {roleRightsPermissions?.deleteUser && (
            <Tooltip title="Delete" arrow>
              <span>
                <IconButton
                  sx={{ py: 0 }}
                  color="secondary"
                  onClick={() => handleDelete(params.row)}
                >
                  <IconTrash stroke={1.5} />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Stack>
      ),
    },
  ];

  // ---------------- Grid Data Bridge ----------------
  const handleGetGridData = async ({
    page,
    pageSize,
    sortModel,
    searchText,
    filters,
  }: {
    page: number;
    pageSize: number;
    sortModel: GridSortModel;
    searchText: string;
    filters: Record<string, any>;
  }): Promise<{ items: any[]; totalCount: number }> => {
    try {
      const sortColumnName = sortModel?.[0]?.field || "";
      const sortOrder = sortModel?.[0]?.sort || "";
      const res = await trackPromise(
        getUserGridData({
          pageNumber: page,
          rowsPerPage: pageSize,
          searchText,
          sortColumnName,
          sortOrder,
        })
      );
      return {
        items: res.items || [],
        totalCount: res.totalCount || 0,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load grid data";
      showSnackbar(errorMessage, "error");
      return { items: [], totalCount: 0 };
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage users"
        showBack={false}
        showMenu
        rightSection={
          roleRightsPermissions?.inviteUser && (
            <Button
              variant="contained"
              startIcon={<IconUserPlus stroke={1} color="white" />}
              component={Link}
              to="/add-user"
            >
              Invite User
            </Button>
          )
        }
      />

      {/* Stats Cards */}
      <Stack
        direction="row"
        gap={{ xs: 2, md: 4 }}
        flexWrap={{ xs: "wrap", sm: "nowrap" }}
      >
        <StatCard
          title="Total Users"
          value={userStats?.totalUser ?? 0}
          icon={
            <IconUsersGroup
              strokeWidth={1.5}
              size="1em"
              color="var(--primary-main)"
            />
          }
        />
        <StatCard
          title="Active"
          value={userStats?.acceptedUser ?? 0}
          icon={
            <IconCircleCheck
              strokeWidth={1.5}
              size="1em"
              color="var(--success-main)"
            />
          }
        />
        <StatCard
          title="Invited"
          value={userStats?.pendingUser ?? 0}
          icon={
            <IconMailForward
              strokeWidth={1.5}
              size="1em"
              color="var(--primary-main)"
            />
          }
        />
        <StatCard
          title="Inactive"
          value={userStats?.inactiveUser ?? 0}
          icon={
            <IconUserX strokeWidth={1.5} size="1em" color="var(--error-main)" />
          }
        />
      </Stack>

      {/* Grid Component */}
      <GridComponent
        columns={columns}
        getGridData={handleGetGridData}
        gridKey={gridKey} // <-- change triggers grid refresh
        searchPlaceholder="Search name, role, organization, email.."
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        onConfirm={confirmDialog.onConfirm}
      />

      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </>
  );
};

export default UserListing;
