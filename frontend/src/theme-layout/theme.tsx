import "./palette.types"; // <-- MUST BE FIRST
import { createTheme } from "@mui/material/styles";
import typography from "./typography";
import { lightPalette, darkPalette } from "./palette";
import "@mui/x-data-grid/themeAugmentation";
import {
  IconCheck,
  IconCircle,
  IconCircleCheckFilled,
  IconCircleFilled,
  IconInfoCircle,
} from "@tabler/icons-react";

const getTheme = (mode: "light" | "dark" = "dark") => {
  const selectedPalette = mode === "light" ? lightPalette : darkPalette;
  return createTheme({
    typography,
    palette: selectedPalette,
    breakpoints: {
      values: {
        xs: 0,
        sm: 768,
        md: 992,
        lg: 1200,
        xl: 1536,
      },
    },
    components: {
      MuiContainer: {
        defaultProps: {
          maxWidth: false,
        },
        styleOverrides: {
          root: {
            maxWidth: "100%",
            "@media (min-width:600px)": { maxWidth: "768px" },
            "@media (min-width:900px)": { maxWidth: "900px" },
            "@media (min-width:1200px)": { maxWidth: "1320px" },
            "@media (min-width:1536px)": { maxWidth: "1440px" },
            "@media (min-width:2160px)": { maxWidth: "1600px" },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          elevation0: {
            boxShadow: "none",
          },
          elevation: {
            boxShadow: "0 0 15px rgba(204, 204, 204, 0.20)",
          },
          elevation3: {
            boxShadow: "5px 0px 15px rgba(204, 204, 204, 0.25)",
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableRipple: true,
        },
        styleOverrides: {
          root: {
            textTransform: "capitalize",
            borderRadius: 8,
            textAlign: "left",
            boxShadow: "none !important",

            "&.Mui-disabled": {
              opacity: 0.5,
            },

            "&.Mui-focusVisible": {
              border: "inheit",
              outline: "none",
              backgroundColor: selectedPalette.primary.dark,
              color: selectedPalette.common.white,
            },
          },

          sizeMedium: {
            padding: "10px 16px",
          },

          sizeSmall: {
            padding: "4px 8px",
          },

          containedPrimary: {
            border: "1px solid",
            borderColor: selectedPalette.primary.main,

            "a&": {
              color: selectedPalette.common.white,
            },

            "&.Mui-disabled": {
              borderColor: selectedPalette.primary.main,
              backgroundColor: selectedPalette.primary.main,
              color: selectedPalette.common.white,
            },

            "&:hover": {
              borderColor: selectedPalette.primary.dark,
              backgroundColor: selectedPalette.primary.dark,
              color: selectedPalette.common.white,
            },
          },

          outlinedPrimary: {
            ":hover": {
              backgroundColor: selectedPalette.primary.dark,
              color: selectedPalette.common.white,
              borderColor: selectedPalette.primary.dark,
            },

            "&.Mui-disabled": {
              borderColor: selectedPalette.primary.main,
              color: selectedPalette.primary.main,
            },
          },
        },
      },
      MuiIconButton: {
        defaultProps: {
          disableRipple: true,
        },
        styleOverrides: {
          root: {
            "&:focus": {
              outline: "none",
              border: "none",
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            // borderColor: selectedPalette.secondary.lighter,
            height: "auto",
            lineHeight: 1.5,

            "& legend": {
              fontSize: 14,
              minHeight: 11,

              "& span": {
                display: "none",
              },
            },

            "&.MuiSelect-root": {
              padding: 0,
            },
          },

          notchedOutline: {
            borderColor: selectedPalette.secondary.lighter,
          },

          input: {
            padding: "12px 16px",

            "::placeholder": {
              color: selectedPalette.secondary.main,
              fontSize: 16,
            },
          },

          multiline: {
            padding: 0,

            "& .MuiInputBase-input": {
              padding: "12px 16px",
              resize: "vertical",
              minHeight: "48px",
            },
          },

          sizeSmall: {
            padding: "8px 12px",

            "& .MuiInputBase-input": {
              padding: 0,
            },
          },
        },
      },
      MuiInputLabel: {
        defaultProps: {
          shrink: true,
        },
        styleOverrides: {
          root: {
            color: selectedPalette.secondary.main,
            transform: "unset",
            position: "static",
            maxWidth: "100%",
            textAlign: "left",
            paddingLeft: 4,
            paddingBottom: 4,
            fontSize: 14,
            lineHeight: 1.25,

            "&.Mui-disabled": {
              color: selectedPalette.secondary.main,
            },
          },
          asterisk: {
            color: selectedPalette.error.main,
          },
        },
      },
      MuiFormControl: {
        styleOverrides: {
          root: {
            marginBottom: 0,

            "& .MuiFormLabel-asterisk": {
              color: selectedPalette.error.main,
            },

            "& .MuiPickersInputBase-root": {
              "& .MuiPickersSectionList-root": {
                padding: "12px 0",
              },
            },

            "& .MuiPickersOutlinedInput-notchedOutline": {
              "& legend": {
                fontSize: 14,
                minHeight: 11,

                "& span": {
                  display: "none",
                },
              },
            },
          },
        },
      },
      MuiFormGroup: {
        styleOverrides: {
          root: {
            "&.MuiRadioGroup-root": {
              gap: 8,

              ".MuiRadio-root": {
                padding: 0,
              },
            },
          },
        },
      },
      MuiRadio: {
        defaultProps: {
          icon: (
            <IconCircle
              stroke={1}
              fill={selectedPalette.primary.lightest1}
              color={selectedPalette.primary.main}
            />
          ),
          checkedIcon: (
            <>
              <IconCircle
                stroke={1}
                fill={selectedPalette.primary.lightest1}
                color={selectedPalette.primary.main}
              />
              <IconCircleFilled
                stroke={1}
                color={selectedPalette.primary.main}
                size={12}
                style={{ position: "absolute" }}
              />
            </>
          ),
        },
      },
      MuiFormControlLabel: {
        defaultProps: {
          slotProps: {
            typography: {
              variant: "subtitle2",
              color: "secondary",
              lineHeight: 1.25,
            },
          },
        },
        styleOverrides: {
          root: {
            gap: 8,
            margin: 0,
            width: "fit-content",

            "& > div": {
              flex: "1 1 0",
            },
          },
          asterisk: {
            color: selectedPalette.error.main,
          },
        },
      },
      MuiCheckbox: {
        defaultProps: {
          disableFocusRipple: true,
          disableTouchRipple: true,
          checkedIcon: <IconCheck size={16} />,
        },
        styleOverrides: {
          root: {
            padding: 0,
            backgroundColor: selectedPalette.primary.lightest1,
            color: selectedPalette.primary.main,
            border: "1px solid",
            borderRadius: 4,
            aspectRatio: 1,
            width: "1.5em",

            "& .MuiSvgIcon-root": {
              display: "none",
            },
          },
        },
      },
      MuiInputAdornment: {
        styleOverrides: {
          root: {
            color: selectedPalette.secondary.light,

            ".MuiButtonBase-root": {
              padding: 0,
              marginRight: 0,
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: {
            padding: 0,
          },
          outlined: {
            padding: "12px 16px",
            minHeight: "auto",
            lineHeight: 1.4375,
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          inputRoot: {
            padding: "12px 16px",

            "& .MuiInputBase-input": {
              padding: 0,
            },
          },
        },
        defaultProps: {
          slotProps: {
            chip: {
              color: "primary",
              variant: "filled",
              size: "small",
            },
          },
        },
      },
      MuiListItem: {
        styleOverrides: {
          root: {
            paddingLeft: 12,
            paddingRight: 12,
            gap: 8,
            color: selectedPalette.default.main,

            "&.active": {
              backgroundColor: selectedPalette.primary.main,
              color: selectedPalette.common.white,
            },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            margin: 0,
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: {
            minWidth: "unset",
            color: "inherit",
          },
        },
      },
      MuiListItemText: {
        styleOverrides: {
          root: {
            fontSize: 14,
          },
        },
        defaultProps: {
          slotProps: {
            primary: {
              variant: "body2",
            },
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            ".MuiList-root": {
              paddingTop: 0,
              paddingBottom: 0,

              ".MuiMenuItem-root": {
                ":empty": {
                  height: 0,
                  padding: 0,
                },
              },
            },
          },
        },
      },
      MuiPopper: {
        styleOverrides: {
          root: {
            "&.MuiPickersPopper-root": {
              ".MuiList-root": {
                "::-webkit-scrollbar": {
                  width: 0 /* Remove scrollbar space */,
                  backgroundColor:
                    "transparent" /* Optional: just make scrollbar invisible */,
                },

                "&.MuiMultiSectionDigitalClockSection-root": {
                  "&::after": {
                    display: "none",
                  },
                },
              },
            },
            "&.MuiPickerPopper-root": {
              ".MuiDateCalendar-root": {
                ".MuiYearCalendar-root": {
                  ".MuiYearCalendar-button": {
                    padding: "8px",
                  },
                },
              },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 8,
            paddingTop: 8,
            paddingBottom: 8,
          },
          paperWidthXs: {
            maxWidth: 500,
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            gap: 16,
            paddingLeft: 24,
            paddingRight: 24,
            paddingTop: 0,
            paddingBottom: 12,
          },
        },
        defaultProps: {
          disableSpacing: true,
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            padding: "12px 24px 24px",
            textAlign: "center",

            "& .MuiIconButton-root": {
              padding: 4,
              position: "absolute",
              top: 0,
              right: 0,
              backgroundColor: lightPalette.primary.lightest1,
              borderRadius: "0 8px 0 16px",
            },
          },
        },
        defaultProps: {
          component: "div",
          color: "secondary",
          typography: "h5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // borderBottom: "1px solid",
          // borderColor: selectedPalette.default.lightest1,
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "24px",
            color: selectedPalette.secondary.main,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            fontSize: 14,
            fontWeight: 500,
            height: "auto",
            paddingTop: 4,
            paddingBottom: 4,
            lineHeight: "normal",

          "&.MuiChip-lightFilled": {
            "&.MuiChip-colorPrimary": {
              backgroundColor: selectedPalette.primary.lightest1,
              color: selectedPalette.primary.dark,
            },
            "&.MuiChip-colorSuccess": {
              backgroundColor: selectedPalette.success.lighter,
              color: selectedPalette.success.dark,
            },
            "&.MuiChip-colorWarning": {
              backgroundColor: selectedPalette.warning.lighter,
              color: selectedPalette.warning.dark,
            },
            "&.MuiChip-colorDefault": {
              backgroundColor: selectedPalette.default.lightest1,
              color: selectedPalette.default.darker,
            },
            "&.MuiChip-colorInfo": {
              backgroundColor: selectedPalette.info.lighter,
              color: selectedPalette.info.dark,
            },
            "&.MuiChip-colorError": {
              backgroundColor: selectedPalette.error.lighter,
              color: selectedPalette.error.darker,
            },
          },
          },

          icon: {
            margin: 0,
          },
        },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: {
            "& .MuiDataGrid-mainContent": {
              overflow: "auto",

              "& .MuiDataGrid-main": {
                minWidth: 1000,
              },
            },
            "& .MuiDataGrid-row": {
              "& .MuiDataGrid-columnHeader": {
                padding: "12px",
                fontWeight: 500,
                color: selectedPalette.secondary.main,
                "--DataGrid-rowBorderColor": selectedPalette.primary.lighter,
                alignContent: "center",
              },
              "& .MuiDataGrid-cell": {
                padding: "12px",
                color: selectedPalette.secondary.main,
                "--rowBorderColor": selectedPalette.primary.lightest1,
                alignContent: "center",
              },
            },
            "& .MuiDataGrid-footerContainer": {
              "--DataGrid-t-color-border-base":
                selectedPalette.primary.lightest1,
              position: "sticky",
              left: 0,
              bottom: 0,
            },
            "& .MuiDataGrid-filler": {
              "--DataGrid-rowBorderColor": selectedPalette.primary.lightest1,
            },
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            padding: 8,
            minHeight: "auto",
            color: selectedPalette.secondary.light,
            textTransform: "capitalize",

            "&.Mui-selected": {
              color: selectedPalette.secondary.main,
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            minHeight: "auto",
          },
          indicator: {
            backgroundColor: selectedPalette.secondary.main,
          },
        },
      },
      MuiButtonBase: {
        styleOverrides: {
          root: {
            "&:focus-visible, &:focus": {
              outline: "none",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: 12,
            lineHeight: 1.25,
            color: selectedPalette.secondary.main,
            borderColor: selectedPalette.primary.lightest1,

            ".cm-total-table &": {
              fontSize: 16,
              fontWeight: 600,
            },
          },

          head: {
            borderColor: selectedPalette.primary.lighter,
          },
        },
      },
      MuiStep: {
        styleOverrides: {
          root: {
            "@media screen and (max-width: 991px)": {
              flex: "none",
              width: "30%",
            },
            "@media screen and (max-width: 767px)": {
              flex: "none",
              width: "50%",
            },
          },
        },
      },
      MuiStepLabel: {
        styleOverrides: {
          root: {
            alignItems: "flex-start",
            fontSize: 16,
            color: selectedPalette.secondary.main,
            fontWeight: 600,

            "& .MuiStepLabel-labelContainer": {
              "& .MuiStepLabel-alternativeLabel": {
                textAlign: "left",
                marginTop: 8,
              },
            },
          },
          iconContainer: {
            "& .MuiStepIcon-text": {
              opacity: 0,
            }
          },
        },
      },
      MuiStepConnector: {
        styleOverrides: {
          root: {
            right: "calc(100% - 8px)",
            left: "unset",
            width: "calc(100% - 32px)",
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            display: "inline-flex",
            alignItems: "center",
            padding: 8,
            borderRadius: 8,

            "&.MuiAlert-colorPrimary": {
              border: "1px solid",
              color: selectedPalette.primary.main,
              backgroundColor: selectedPalette.primary.lightest2,
              borderColor: selectedPalette.primary.lightest1,
            },
          },
          message: {
            padding: 0,
            fontSize: 12,
          },
          icon: {
            padding: 0,
            marginRight: 8,
          },
          standardWarning: {
            color: selectedPalette.warning.dark,
            backgroundColor: selectedPalette.warning.lighter,
          },
        },
        defaultProps: {
          iconMapping: {
            success: <IconCircleCheckFilled stroke={1.5} />,
            info: <IconInfoCircle stroke={1.5} />,
          },
        },
      },
    },
  });
};

export default getTheme;
