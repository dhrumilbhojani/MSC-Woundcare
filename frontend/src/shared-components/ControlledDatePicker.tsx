import { useState } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import { IconCalendarWeek } from "@tabler/icons-react";
import dataConstant from "../constants/dataConstants";
export interface ControlledDatePickerProps {
  label: string;
  value: string | null; // ISO string or null
  onChange: (value: string | null) => void;
  required?: boolean;
  disableFuture?: boolean;
  minDate?: string | Dayjs | null;
  error?: boolean;
  helperText?: string | null;
  disabled?: boolean;
}

const ControlledDatePicker = ({
  label,
  value,
  onChange,
  required = false,
  disableFuture = false,
  minDate = null,
  error = false,
  helperText = "",
  disabled = false,
}: ControlledDatePickerProps) => {
  const [open, setOpen] = useState(false);
  const safeDayjs = (val: any) =>
    val && dayjs(val).isValid() ? dayjs(val) : null;

  return (
    <DatePicker
      label={label}
      value={safeDayjs(value)}
      onChange={(date) =>
        onChange(
          date && dayjs(date).isValid()
            ? date.format(dataConstant.dateFormat.dateFormatUSFormat)
            : null
        )
      }
      disableFuture={disableFuture}
      minDate={minDate ? dayjs(minDate) : undefined}
      open={open}
      onOpen={() => !disabled && setOpen(true)}
      onClose={() => setOpen(false)}
      disabled={disabled}
      slots={{
        openPickerIcon: () => (
          <IconCalendarWeek stroke={1.5} color="var(--secondary-main)" />
        ),
      }}
      slotProps={{
        openPickerButton: {
          tabIndex: disabled ? -1 : 0,
          sx: {
            borderRadius: 1,
            transition: "background-color 0.2s ease",

            "&:hover": {
              backgroundColor: "action.hover",
            },

            "&.Mui-focusVisible": {
              backgroundColor: "action.selected",
              boxShadow: (theme) => `0 0 0 2px ${theme.palette.primary.main}`,
            },
          },
        },
        textField: {
          fullWidth: true,
          required,
          error,
          helperText,
          InputLabelProps: { shrink: true },
          onClick: () => {
            if (!disabled) setOpen(true);
          },
          inputProps: { readOnly: true },
        },
      }}
    />
  );
};

export default ControlledDatePicker;
