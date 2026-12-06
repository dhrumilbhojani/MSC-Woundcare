import React, { useState, useEffect } from "react";
import {
  Box,
  InputAdornment,
  TextField,
  Typography,
  Button,
  IconButton,
  CircularProgress,
  Autocomplete,
  Grid,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import useDebounce from "./UseDebounce";
import {
  IconCalendarWeek,
  IconDownload,
  IconFilterOff,
  IconPlus,
  IconSearch,
} from "@tabler/icons-react";
import { lightPalette } from "../theme-layout/palette";

// 🔹 Types for Filters
interface FilterOption {
  id?: string | number;
  name: string;
}

type FilterType = "text" | "select" | "date-range";

interface AdvanceFilterConfig {
  type: FilterType;
  label: string;
  name: string;
  options?: FilterOption[];
}

interface GridComponentProps {
  columns: GridColDef[];
  getGridData: (params: {
    page: number;
    pageSize: number;
    sortModel: GridSortModel;
    searchText: string;
    filters: Record<string, any>;
  }) => Promise<{ items: any[]; totalCount: number }>;

  gridKey?: string;
  isRequiredAdvanceFilter?: boolean;
  addButtonTitle?: string;
  onAdd?: () => void;
  isAddButton?: boolean;
  isDownloadButton?: boolean;
  addDownloadTitle?: string;
  onDownload?: () => void;
  downloadLoading?: boolean;
  advanceFiltersConfig?: AdvanceFilterConfig[];
  searchPlaceholder?: string;
}

const GridComponent: React.FC<GridComponentProps> = ({
  columns,
  getGridData,
  gridKey,
  isRequiredAdvanceFilter = false,
  addButtonTitle,
  onAdd,
  isAddButton,
  isDownloadButton,
  addDownloadTitle,
  onDownload,
  downloadLoading,
  advanceFiltersConfig = [],
  searchPlaceholder
}) => {
  const [rows, setRows] = useState<any[]>([]);
  const [rowCount, setRowCount] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [previousSearchText, setPreviousSearchText] = useState<string>("");
  const [isApiCalled, setIsApiCalled] = useState<boolean>(false);
  const [advanceFiltersState, setAdvanceFiltersState] = useState<
    Record<string, any>
  >({});
  const [advanceFiltersValue, setAdvanceFiltersValue] = useState<
    Record<string, any>
  >({});
  const [isShowAdvanceFilter, setIsShowAdvanceFilter] =
    useState<boolean>(false);
  const debouncedFilter = useDebounce(advanceFiltersState, 300);

  const handleFilterChange = (
    name: string,
    value: any,
    isNeedApiCalled = true
  ) => {
    if (isNeedApiCalled) {
      setAdvanceFiltersState((prev) => ({ ...prev, [name]: value }));
    }
    setAdvanceFiltersValue((prev) => ({ ...prev, [name]: value }));
  };

  const loadData = async () => {
    try {
      const response = await getGridData({
        page: page + 1,
        pageSize,
        sortModel,
        searchText: previousSearchText?.trim() || "",
        filters: advanceFiltersState,
      });
      setRows(response.items || []);
      setRowCount(response.totalCount || 0);
    } catch (error) {
      console.error("Failed to fetch grid data:", error);
    } finally {
      setIsApiCalled(true);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, pageSize, sortModel, gridKey, debouncedFilter, previousSearchText]);

  const renderFilter = (filter: AdvanceFilterConfig) => {
    const { type, label, name, options = [] } = filter;
    const value = advanceFiltersValue[name] || "";

    switch (type) {
      case "text":
        return (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={name}>
            <TextField
              label={label}
              size="small"
              value={value}
              onChange={(e) => handleFilterChange(name, e.target.value)}
              fullWidth
            />
          </Grid>
        );

      case "select":
        return (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={name}>
            <Autocomplete
              options={options}
              size="small"
              value={options.find((opt) => opt.name === value) || null}
              onChange={(_, newValue) =>
                handleFilterChange(name, newValue?.name ?? "")
              }
              getOptionLabel={(option) => option.name || ""}
              renderInput={(params) => <TextField {...params} label={label} />}
              isOptionEqualToValue={(option, val) => option?.id === val?.id}
              fullWidth
            />
          </Grid>
        );

      case "date-range":
        const fromDate = value?.from || "";
        const toDate = value?.to || "";
        const isValidRange =
          fromDate && toDate && dayjs(fromDate) <= dayjs(toDate);
        const showError = fromDate && toDate && !isValidRange;

        return (
          <LocalizationProvider dateAdapter={AdapterDayjs} key={name}>
            <Grid
              size={{ xs: 12, sm: 6, md: 6 }}
              display="flex"
              alignItems="center"
              gap={2}
            >
              <DatePicker
                label={`${label} To`}
                value={value?.to ? dayjs(value.to) : null}
                onChange={(newValue: Dayjs | null) => {
                  const to = newValue ? newValue.toISOString() : "";
                  const updated = { ...value, to };
                  setAdvanceFiltersValue((prev) => ({
                    ...prev,
                    [name]: updated,
                  }));

                  const fromDateObj = value?.from ? dayjs(value.from) : null;
                  const toDateObj = to ? dayjs(to) : null;

                  if (
                    fromDateObj &&
                    toDateObj &&
                    fromDateObj.isBefore(toDateObj.add(1, "day"))
                  ) {
                    handleFilterChange(name, updated);
                  }
                }}
                slotProps={{
                  textField: {
                    size: "small",
                    placeholder: "MM/DD/YYYY",
                    readOnly: true,
                    error: showError,
                    InputLabelProps: { shrink: true },
                  },
                }}
                slots={{
                  openPickerIcon: () => (
                    <IconCalendarWeek
                      stroke={1.5}
                      color="var(--secondary-main)"
                    />
                  ),
                }}
              />

              <DatePicker
                label={`${label} To`}
                value={value?.to ? dayjs(value.to) : null}
                onChange={(newValue: Dayjs | null) => {
                  const to = newValue ? newValue.toISOString() : "";
                  const updated = { ...value, to };
                  setAdvanceFiltersValue((prev) => ({
                    ...prev,
                    [name]: updated,
                  }));
                  if (value?.from && to && value?.from <= dayjs(to)) {
                    handleFilterChange(name, updated);
                  }
                }}
                slotProps={{
                  textField: {
                    size: "small",
                    placeholder: "MM/DD/YYYY",
                    readOnly: true,
                    error: showError,
                    helperText: showError
                      ? "To date must be after From date"
                      : "",
                  },
                }}
                slots={{
                  openPickerIcon: () => (
                    <IconCalendarWeek
                      stroke={1.5}
                      color="var(--secondary-main)"
                    />
                  ),
                }}
              />

              {(fromDate !== "" || toDate !== "") && (
                <IconButton
                  onClick={() => handleFilterChange(name, "", !showError)}
                >
                  <IconFilterOff />
                </IconButton>
              )}
            </Grid>
          </LocalizationProvider>
        );

      default:
        return null;
    }
  };

  useEffect(() => {
    setPage(0);
  }, [debouncedFilter]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      width="100%"
      gap={3}
    // minHeight={350}
    >
      {/* 🔹 Top Controls */}
      <Box
        display="flex"
        alignItems="center"
        gap={2}
        px={2}
        py={1.5}
        bgcolor="rgba(255,255,255,0.5)"
        boxShadow="0px 0px 15px rgba(204, 204, 204, 0.15)"
        borderRadius={2}
        sx={{ backdropFilter: "blur(5px)" }}
      >
        <Box
          display="flex"
          alignItems="center"
          width="100%"
          gap={2}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (searchText !== "") {
              setPage(0);
              setPreviousSearchText(searchText);
            }
          }}
        >
          <TextField
            placeholder={searchPlaceholder ?? "Search....."}
            variant="outlined"
            size="small"
            fullWidth
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (e.target.value === "" && previousSearchText !== "") {
                setPage(0);
                setPreviousSearchText("");
              }
            }}
            sx={{ flex: "1 1 0" }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconSearch stroke={1} color={lightPalette.secondary.light} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button variant="contained" type="submit">
            Search
          </Button>

        </Box>

        {isAddButton && (
          <Button
            variant="contained"
            startIcon={<IconPlus stroke={1.5} />}
            onClick={onAdd}
          >
            {addButtonTitle || "Add New"}
          </Button>
        )}

        {isRequiredAdvanceFilter && (
          <Button
            variant="outlined"
            onClick={() => setIsShowAdvanceFilter(!isShowAdvanceFilter)}
          >
            Advanced Filter
          </Button>
        )}

        {isDownloadButton && (
          <Button
            variant="contained"
            startIcon={
              downloadLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <IconDownload stroke={1.5} />
              )
            }
            onClick={onDownload}
            disabled={downloadLoading}
          >
            {downloadLoading
              ? "Downloading..."
              : addDownloadTitle || "Download"}
          </Button>
        )}
      </Box>

      {/* 🔹 Advanced Filters */}
      {isShowAdvanceFilter && (
        <Grid container spacing={2}>
          {advanceFiltersConfig.map((filter) => renderFilter(filter))}
        </Grid>
      )}

      {/* 🔹 Data Grid */}
      <DataGrid
        disableColumnMenu
        isRowSelectable={() => false}
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        paginationMode="server"
        sortingMode="server"
        getRowId={(row) => row.unqGUID || row.id}
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={(model) => {
          setPage(model.page);
          setPageSize(model.pageSize);
        }}
        columnHeaderHeight={44}
        getRowHeight={() => "auto"}
        slots={{
          noRowsOverlay: () => (
            <Typography
              sx={{ mt: 4, textAlign: "center", color: "text.secondary" }}
            >
              {isApiCalled ? "No records found." : ""}
            </Typography>
          ),
        }}
        pageSizeOptions={[10, 20, 50]}
        onSortModelChange={(model) => {
          setSortModel(model);
          setPage(0);
        }}
        sx={{
          height: "100%",
          backgroundColor: "rgba(255, 255, 255, 0.5)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          boxShadow: "0px 0px 15px rgba(204, 204, 204, 0.15)",
          backdropFilter: "blur(5px)",
          borderRadius: 2,
        }}
      />
    </Box>
  );
};

export default GridComponent;
