import React, { useState, useEffect } from "react";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate, useLocation, matchPath } from "react-router-dom";
import getTheme from "../theme-layout/theme";
import { useSelector, useDispatch } from "react-redux";
import {
  selectIsDrawerOpen,
  selectMenuList,
  selectUserDetail,
  setIsDrawerOpen,
} from "../redux/slice/UserSlice";
import * as TablerIcons from "@tabler/icons-react";
import { signOut } from "../utils/authProvider";
import { IconChevronDown } from "@tabler/icons-react";

const SideBar: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const menuList = useSelector(selectMenuList);
  const userDetails = useSelector(selectUserDetail);
  const dispatch = useDispatch();
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(
    null
  );

  const getIsDrawerOpen = useSelector(selectIsDrawerOpen);

  useEffect(() => {
    // Desktop: always open
    if (!isMobile) dispatch(setIsDrawerOpen(true));
  }, [isMobile]);

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) dispatch(setIsDrawerOpen(false));
  };

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const renderMenuItems = () =>
    menuList
      ?.filter((item: any) => item.isSidebarMenu === true)
      ?.sort((a: any, b: any) => a.menuOrder - b.menuOrder)
      ?.map((item: any) => {
        const currentMenu = menuList.find((route: any) =>
          matchPath(
            { path: route.pathName, end: true },
            location.pathname
          ));

        const isActive = currentMenu?.sidebarPathname === item.pathName;
        const iconName = item.icon as keyof typeof TablerIcons;
        const Icon = TablerIcons[iconName];

        return (
          <ListItemButton
            key={item.menuName}
            onClick={() => handleNavigation(item.pathName)}
            sx={{
              flexDirection: "column",
              gap: 0.5,
              color: "white",
              p: 1,
              borderRadius: 1,
              backgroundColor: isActive ? "var(--primary-main)" : "transparent",
              "&:hover": {
                backgroundColor: isActive ? "var(--primary-dark)" : "#333",
              },
            }}
          >
            <ListItemIcon>
              <Icon stroke={1} color="white" />
            </ListItemIcon>
            <ListItemText
              sx={{ my: 0, textAlign: "center" }}
              primary={item.menuName}
            />
          </ListItemButton>
        );
      });
  // Dynamic width
  const desktopWidth = "min(10vw, 200px)";
  const mobileWidth = 150;
  const drawerWidth = isMobile ? mobileWidth : desktopWidth;
  const sidebarContent = (
    <Stack
      bgcolor={getTheme("light").palette.secondary.main}
      overflow="auto"
      px={1}
      py={2}
      width="100%"
      minWidth="105px"
      maxWidth={drawerWidth}
      flex="1 1 0"
      position="sticky"
      top={0}
    >
      <img src="../../msc-icon-white.png" alt="logo" className="cm-logo-icon" />
      <List
        sx={{ pt: 2.5, display: "flex", flexDirection: "column", gap: 0.5 }}
      >
        {renderMenuItems()}
      </List>
      <List
        sx={{
          pt: 2.5,
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          mt: "auto",
        }}
      >
        <ListItemButton
          onClick={() => handleNavigation("/help-support")}
          sx={{
            flexDirection: "column",
            alignItems: "center",
            gap: 0.5,
            color: "white",
            p: 1,
            borderRadius: 1,
            backgroundColor: location.pathname === "/help-support" ? "var(--primary-main)" : "transparent",
            "&:hover": {
              backgroundColor: location.pathname === "/help-support" ? "var(--primary-dark)" : "#333",
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 0 }}>
            <TablerIcons.IconHours24 stroke={1} color="white" />
          </ListItemIcon>
          <ListItemText
            sx={{ my: 0, textAlign: "center" }}
            primary={"Help & Support"}
          />
        </ListItemButton>
        {/* Profile button */}
        <ListItemButton
          onClick={handleOpenUserMenu}
          sx={{
            flexDirection: "column",
            alignItems: "center",
            gap: 0.5,
            color: "white",
            p: 1,
            borderRadius: 1,
          }}
        >
          {/* User Icon */}
          <ListItemIcon sx={{ minWidth: 0 }}>
            <TablerIcons.IconUserCircle stroke={1} color="white" />
          </ListItemIcon>

          {/* Name + Arrow Row */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
            }}
          >
            <ListItemText
              sx={{ my: 0, textAlign: "center" }}
              primary={userDetails?.firstName + " " + userDetails?.lastName}
            />
            <IconChevronDown
              stroke={1.5}
              color="white"
              style={{
                transform:
                  anchorElUser === null ? "rotate(360deg)" : "rotate(270deg)",
                transition: "transform 0.2s",
              }}
            />
          </Box>
        </ListItemButton>
      </List>
      {/* The popup menu (MUI Menu) */}
      <Menu
        id="profile-menu"
        anchorEl={anchorElUser}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
        anchorOrigin={{
          vertical: "center",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "center",
          horizontal: "left",
        }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              borderRadius: 1,
              border: "1px solid",
              borderColor: "primary.lightest1",
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            handleCloseUserMenu();
            signOut();
          }}
          sx={{ padding: 1, minWidth: 120 }}
        >
          <ListItemText
            sx={{ my: 0 }}
            primary="Sign Out"
            slotProps={{
              primary: {
                color: "secondary",
                typography: "subtitle2",
              },
            }}
          />
        </MenuItem>
      </Menu>
    </Stack>
  );

  return isMobile ? (
    <Drawer
      open={getIsDrawerOpen}
      onClose={() => dispatch(setIsDrawerOpen(false))}
      variant="temporary"
      sx={{ "& .MuiDrawer-paper": { width: drawerWidth, border: "none" } }}
    >
      {sidebarContent}
    </Drawer>
  ) : (
    sidebarContent
  );
};

export default SideBar;
