import React from "react";
import { TextField } from "@mui/material";
import { Controller, type Control } from "react-hook-form";
import { PatternFormat } from "react-number-format";

interface PhoneNumberInputFieldProps {
  name: string;
  control: Control<any>;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  messages?: {
    required?: string;
    minLength?: string;
    maxLength?: string;
  };
}

const PhoneNumberInputField: React.FC<PhoneNumberInputFieldProps> = ({
  name,
  control,
  label = "Phone Number",
  required = true,
  disabled = false,
  messages = {},
}) => {
  return (
    <Controller
      name={name}
      control={control}
      rules={{
        required: required
          ? messages.required || `${label} is required`
          : false,
        validate: (val: string | undefined) => {
          const digits = val ? val.replace(/\D/g, "").replace(/^1/, "") : "";

          // If completely empty → no validation message
          if (digits.length === 0) return true;

          if (digits.length < 10) {
            return messages.minLength || `${label} must be 10 digits`;
          }

          if (digits.length > 10) {
            return messages.maxLength || `${label} cannot exceed 10 digits`;
          }

          return true;
        },
      }}
      render={({ field: { onChange, value, ...rest }, fieldState }) => {
        const digits = value?.replace(/\D/g, "").replace(/^1/, "") || "";

        const uiFormatted =
          digits.length === 10
            ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
            : value || "";

        return (
          <PatternFormat
            {...rest}
            value={uiFormatted}
            format="(###) ###-####"
            allowEmptyFormatting
            mask="_"
            customInput={TextField}
            placeholder="(800) 555-1212"
            fullWidth
            disabled={disabled}
            label={label}
            slotProps={{ inputLabel: { required } }}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            onValueChange={(values) => {
              const raw = values.value.replace(/\D/g, "");
              if (!raw || raw.length === 0) {
                onChange(""); // send empty
                return;
              }

              let digits = raw;
              if (digits.length > 11) digits = digits.slice(0, 11);

              let uiDigits = digits;
              if (digits.length === 11 && digits.startsWith("1")) {
                uiDigits = digits.substring(1);
              }

              const formattedUI =
                uiDigits.length === 10
                  ? `(${uiDigits.slice(0, 3)}) ${uiDigits.slice(
                      3,
                      6
                    )}-${uiDigits.slice(6)}`
                  : values.formattedValue;

              const backendValue =
                uiDigits.length === 10 ? `+1${uiDigits}` : formattedUI;

              onChange(backendValue);
            }}
          />
        );
      }}
    />
  );
};

export default PhoneNumberInputField;
