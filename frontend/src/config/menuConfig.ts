import {
  Icon24Hours,
  IconHome,
  IconLayoutGrid,
  IconSettings,
  IconShield,
  IconShoppingCart,
  IconUserCircle,
  IconUsersGroup,
  IconWorld,
} from "@tabler/icons-react";

export interface MenuItem {
  label: string;
  icon: React.ComponentType<{ stroke?: number; color?: string }>; // Component reference
  path: string;
}

export const mainMenu: MenuItem[] = [
  { label: "Dashboard", icon: IconHome, path: "/dashboard" },
  { label: "Products", icon: IconLayoutGrid, path: "/products" },
  { label: "Organizations", icon: IconWorld, path: "/organizations" },
  { label: "Orders", icon: IconShoppingCart, path: "/orders" },
  { label: "Users", icon: IconUsersGroup, path: "/users" },
  { label: "Roles", icon: IconShield, path: "/roles" },
  { label: "System Settings", icon: IconSettings, path: "/settings" },
];

export const bottomMenu: MenuItem[] = [
  { label: "Help & Support", icon: Icon24Hours, path: "/help" },
  { label: "John Doe", icon: IconUserCircle, path: "/logout" },
];
