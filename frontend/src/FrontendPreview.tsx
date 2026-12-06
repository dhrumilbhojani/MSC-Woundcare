import { useMemo, useState } from "react";
import { Alert, Box, Button, Chip, List, ListItemButton, ListItemIcon, ListItemText, Paper, Stack, Tooltip, Typography } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { IconCheckbox, IconDeviceIpadHorizontalX, IconReceipt, IconShoppingCart, IconShoppingCartExclamation } from "@tabler/icons-react";
import { mainMenu } from "./config/menuConfig";
import PageHeader from "./shared-components/PageHeader";
import StatCard from "./shared-components/StatCard";
import getTheme from "./theme-layout/theme";

const sampleOrders = [
  { id: "sample-001", orderId: "PREVIEW-001", patientName: "Sample patient 001", provider: "Sample provider A", product: "Wound dressing kit", ivrStatus: "Verified", orderStatus: "Pending Review", orderDate: "Nov 18, 2026" },
  { id: "sample-002", orderId: "PREVIEW-002", patientName: "Sample patient 002", provider: "Sample provider B", product: "Compression therapy", ivrStatus: "N/A", orderStatus: "Completed", orderDate: "Nov 17, 2026" },
  { id: "sample-003", orderId: "PREVIEW-003", patientName: "Sample patient 003", provider: "Sample provider A", product: "Negative pressure supplies", ivrStatus: "Pending", orderStatus: "Pending IVR Review", orderDate: "Nov 16, 2026" },
  { id: "sample-004", orderId: "PREVIEW-004", patientName: "Sample patient 004", provider: "Sample provider C", product: "Advanced wound dressing", ivrStatus: "Verified", orderStatus: "Rejected", orderDate: "Nov 14, 2026" },
  { id: "sample-005", orderId: "PREVIEW-005", patientName: "Sample patient 005", provider: "Sample provider B", product: "Wound dressing kit", ivrStatus: "N/A", orderStatus: "Completed", orderDate: "Nov 12, 2026" },
];

const columns: GridColDef[] = [
  { field: "orderId", headerName: "Order ID", flex: 0.8, minWidth: 130 },
  { field: "patientName", headerName: "Patient", flex: 1, minWidth: 170 },
  { field: "provider", headerName: "Provider", flex: 1, minWidth: 150 },
  { field: "product", headerName: "Product", flex: 1.15, minWidth: 190 },
  { field: "ivrStatus", headerName: "IVR Status", flex: 0.8, minWidth: 130, renderCell: ({ value }) => <Chip size="small" label={value} color={value === "Verified" ? "success" : "warning"} className="MuiChip-lightFilled" /> },
  { field: "orderStatus", headerName: "Order Status", flex: 1, minWidth: 170, renderCell: ({ value }) => <Chip size="small" label={value} color={value === "Completed" ? "success" : value === "Rejected" ? "error" : "warning"} className="MuiChip-lightFilled" /> },
  { field: "orderDate", headerName: "Order Date", flex: 0.8, minWidth: 140 },
];

function PreviewSidebar({ active, onSelect }: { active: string; onSelect: (label: string) => void }) {
  const palette = getTheme("light").palette;
  return <Box component="aside" sx={{ width: { xs: 76, md: 130 }, flex: "0 0 auto", minHeight: "100vh", bgcolor: palette.secondary.main, color: "white", display: "flex", flexDirection: "column", py: 2, px: 1, position: { md: "sticky" }, top: 0 }}>
    <Box component="img" src="/msc-icon-white.png" alt="MSC Woundcare" sx={{ width: 52, height: 52, objectFit: "contain", alignSelf: "center", mb: 2 }} />
    <List sx={{ p: 0, display: "grid", gap: 0.5 }}>
      {mainMenu.map(({ label, icon: Icon }) => <Tooltip key={label} title={label} placement="right"><ListItemButton onClick={() => onSelect(label)} aria-label={label} selected={active === label} sx={{ minHeight: 62, px: 0.5, py: 1, borderRadius: 1, flexDirection: "column", gap: 0.5, color: "white", "&.Mui-selected": { bgcolor: "primary.main", color: "white" }, "&.Mui-selected:hover": { bgcolor: "primary.dark" }, "&:hover": { bgcolor: "#3b3b3b" } }}><ListItemIcon sx={{ minWidth: 0, color: "inherit" }}><Icon stroke={1.4} /></ListItemIcon><ListItemText primary={label} sx={{ m: 0, textAlign: "center", "& .MuiTypography-root": { fontSize: 10, lineHeight: 1.15 } }} /></ListItemButton></Tooltip>)}
    </List><Box sx={{ mt: "auto", pt: 2, textAlign: "center" }}><Typography variant="caption" sx={{ fontSize: 10, color: "rgba(255,255,255,.75)" }}>PREVIEW</Typography></Box>
  </Box>;
}

export default function FrontendPreview() {
  const [active, setActive] = useState("Orders");
  const rows = useMemo(() => sampleOrders, []);
  const isOrders = active === "Orders";
  return <Stack direction="row" minHeight="100vh" alignItems="stretch">
    <PreviewSidebar active={active} onSelect={setActive} />
    <Stack sx={{ minWidth: 0, flex: 1, px: { xs: 2, sm: 3, lg: 4 }, py: 3 }} gap={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}><Box><Typography variant="subtitle2" color="secondary.light">MSC Woundcare</Typography><Typography variant="caption" color="secondary.light">Prior Authorization Portal</Typography></Box><Chip label="FRONTEND PREVIEW · SAMPLE DATA" color="warning" size="small" /></Stack>
      <Alert severity="info" icon={false} sx={{ py: 0.25 }}>Preview mode: this is the original MSC Woundcare frontend using fictional sample records. Sign-in, APIs, and live patient data are not connected.</Alert>
      <PageHeader title={active} subtitle={isOrders ? "Manage orders from the Quick Request workflow" : "MSC Woundcare " + active + " screen preview"} showBack={false} rightSection={isOrders ? <Button variant="contained" disabled>New Order</Button> : undefined} />
      {isOrders ? <>
        <Stack direction="row" gap={{ xs: 1, md: 2 }} flexWrap="wrap">
          <StatCard title="Pending IVR Review" value="3" icon={<IconReceipt size="1em" color="var(--warning-main)" />} />
          <StatCard title="Pending Order Review" value="8" icon={<IconShoppingCartExclamation size="1em" color="var(--warning-main)" />} />
          <StatCard title="Completed Orders" value="12" icon={<IconCheckbox size="1em" color="var(--success-main)" />} />
          <StatCard title="Rejected Orders" value="2" icon={<IconDeviceIpadHorizontalX size="1em" color="var(--error-main)" />} />
          <StatCard title="Total Orders" value="25" icon={<IconShoppingCart size="1em" color="var(--primary-main)" />} />
        </Stack>
        <Paper sx={{ height: 530, width: "100%", p: 2, borderRadius: 2, bgcolor: "rgba(255,255,255,.65)" }}><DataGrid rows={rows} columns={columns} disableRowSelectionOnClick pageSizeOptions={[5, 10]} initialState={{ pagination: { paginationModel: { pageSize: 5, page: 0 } } }} sx={{ border: 0, "& .MuiDataGrid-columnHeaders": { color: "secondary.main" }, "& .MuiDataGrid-cell": { color: "secondary.main" } }} /></Paper>
        <Typography variant="caption" color="secondary.light">All counts, names, and orders above are fictional placeholders. Backend features will be connected later.</Typography>
      </> : <Paper sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, minHeight: 300 }}><Typography variant="h6" color="secondary.main" gutterBottom>{active} frontend preview</Typography><Typography color="secondary.light">This section belongs to the original portal. Its live records and actions will appear after backend and sign-in are connected.</Typography></Paper>}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: "auto" }}><IconShoppingCart size={18} color="var(--secondary-light)" /><Typography variant="caption" color="secondary.light">MSC Woundcare</Typography></Box>
    </Stack>
  </Stack>;
}
