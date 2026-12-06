import { Grid, Typography, Button, Stack } from "@mui/material";
import {
  GENDER_OPTIONS,
  ORDER_PHYSICIAN_STATUS_OPTION,
  ORDER_PLAN_TYPE_OPTIONS,
} from "../../../constants/orderConstants";
import {
  dateFormat,
  dateFormatWithoutConversion,
  displayValue,
  findWoundTextById,
  formatPhoneNumber,
  isTrue,
} from "../../../utils/formatters";
import type { Insurance } from "../../../api/Orders/orderType";
import { trackPromise } from "react-promise-tracker";
import { downloadOrderDocuments } from "../../../api/Orders/orderService";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import type { DocumentItem } from "../types/orderTypes";

interface PatientDetailsProps {
  orderId?: string; // orderId from orderDetails
  patientDetails: any;
  insurance: Insurance[];
  InsuranceCardDocuments?: DocumentItem[];
}

const PatientDetails: React.FC<PatientDetailsProps> = ({
  orderId,
  patientDetails,
  insurance,
  InsuranceCardDocuments,
}) => {
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const primaryInsuranceName =
    patientDetails?.primaryInsurance?.insuranceText ||
    findWoundTextById(
      insurance,
      Number(patientDetails?.primaryInsurance?.insuranceId),
      "name"
    );

  const secondaryInsuranceName =
    patientDetails?.secondaryInsurance?.insuranceText ||
    findWoundTextById(
      insurance,
      Number(patientDetails?.secondaryInsurance?.insuranceId),
      "name"
    );
  const insuranceDocs = orderId
    ? InsuranceCardDocuments
    : patientDetails?.insuranceDoc;

  const handleDownload = async () => {
    if (!orderId) {
      const docs = patientDetails?.insuranceDoc ?? [];
      if (!docs.length) {
        showSnackbar("No insurance documents available", "warning");
        return;
      }

      // Create ZIP in browser
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      docs.forEach((doc: any, index: number) => {
        const file = doc.file;

        if (file) {
          zip.file(file.name || `insuranceDoc_${index}.jpg`, file);
        }
      });

      const content = await zip.generateAsync({ type: "blob" });

      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Insurance_Documents.zip`;
      a.click();
      URL.revokeObjectURL(url);

      showSnackbar("Insurance documents downloaded", "success");
      return;
    }

    trackPromise(
      (async () => {
        try {
          const payload = { orderId, docType: "InsuranceCard" };
          const response = await downloadOrderDocuments(payload);

          // Save the ZIP file
          const blob = new Blob([response], { type: "application/zip" });

          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Order_${orderId}_Documents.zip`;
          a.click();
          URL.revokeObjectURL(url);

          showSnackbar("Documents downloaded successfully", "success");
        } catch (err: any) {
          showSnackbar(
            err?.message || "Something went wrong while downloading documents",
            "error"
          );
        }
      })()
    );
  };

  return (
    <Stack overflow="auto" flex="1 1 0">
      <Stack gap={2}>
        {/* Section Title */}
        <Typography variant="h5" color="primary" flex="1 1 0">
          Patient Details
        </Typography>
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Full Name
            </Typography>
            <Typography variant="h6" color="secondary">
              {`${patientDetails?.patient?.firstName ?? ""} ${
                patientDetails?.patient?.lastName ?? ""
              }`.trim()}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Date of Birth
            </Typography>
            <Typography variant="h6" color="secondary">
              {patientDetails?.patient?.dob
                ? dateFormatWithoutConversion(patientDetails?.patient?.dob)
                : "-"}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Gender
            </Typography>
            <Typography variant="h6" color="secondary">
              {GENDER_OPTIONS.find(
                (option) =>
                  option.value ===
                  patientDetails?.patient?.gender?.toLowerCase()
              )?.label ?? "-"}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Phone
            </Typography>
            <Typography variant="h6" color="secondary">
              {formatPhoneNumber(patientDetails?.patient?.phone || "-")}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Email
            </Typography>
            <Typography
              variant="h6"
              color="secondary"
              sx={{
                wordBreak: "break-word",
                overflowWrap: "anywhere",
                whiteSpace: "normal",
              }}
            >
              {displayValue(patientDetails?.patient?.email)}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Address
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(patientDetails?.patient?.address)}
            </Typography>
          </Grid>
        </Grid>
        <Typography variant="h5" color="primary" flex="1 1 0">
          Service Date & Shipping
        </Typography>
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Expected Service Date
            </Typography>
            <Typography variant="h6" color="secondary">
              {dateFormatWithoutConversion(
                patientDetails?.serviceInfo?.expectedServiceDate
              ) ?? "-"}
            </Typography>
          </Grid>
        </Grid>
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
          <Typography variant="h5" color="primary" flex="1 1 0">
            Primary Insurance
          </Typography>
          {insuranceDocs && insuranceDocs.length > 0 && (
            <Button
              variant="contained"
              onClick={() => handleDownload()}
              sx={{
                background: "var(--primary-main)",
                textTransform: "none",
                borderRadius: "8px",
              }}
            >
              Download Insurance Card
            </Button>
          )}
        </Stack>

        {/* Row Layout */}
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Is the patient the insurance subscriber?
            </Typography>
            <Typography variant="h6" color="secondary">
              {isTrue(patientDetails?.primaryInsurance?.subscriber)
                ? "Yes"
                : "No"}
            </Typography>
          </Grid>
          {!isTrue(patientDetails?.primaryInsurance?.subscriber) && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Subscriber Name
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(
                    patientDetails?.primaryInsurance?.subscriberName
                  )}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Relationship to Patient
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(
                    patientDetails?.primaryInsurance?.relationshipToPatient
                  )}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Phone Number
                </Typography>
                <Typography variant="h6" color="secondary">
                  {formatPhoneNumber(
                    patientDetails?.primaryInsurance?.subscriberPhone
                  ) || "-"}
                </Typography>
              </Grid>
            </>
          )}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Insurance Name
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(primaryInsuranceName)}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Member ID
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(patientDetails?.primaryInsurance?.memberId)}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Payer Phone
            </Typography>
            <Typography variant="h6" color="secondary">
              {formatPhoneNumber(
                patientDetails?.primaryInsurance?.payerPhone
              ) || "-"}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Plan Type
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                ORDER_PLAN_TYPE_OPTIONS.find(
                  (option) =>
                    option.value === patientDetails?.primaryInsurance?.planType
                )?.label
              )}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Physician Status With Primary
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                ORDER_PHYSICIAN_STATUS_OPTION.find(
                  (option) =>
                    option.value ===
                    patientDetails?.primaryInsurance?.physicianStatus
                )?.label
              )}
            </Typography>
          </Grid>
        </Grid>
        {(patientDetails?.primaryInsurance?.hasSecondaryInsurance === true ||
          patientDetails?.primaryInsurance?.hasSecondaryInsurance ===
            "true") && (
          <>
            <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
              <Typography variant="h5" color="primary" flex="1 1 0">
                Secondary Insurance
              </Typography>
            </Stack>

            {/* Row Layout */}
            <Grid container spacing={2} alignItems="flex-start">
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Is the patient the secondary insurance subscriber?
                </Typography>
                <Typography variant="h6" color="secondary">
                  {isTrue(patientDetails?.secondaryInsurance?.subscriber)
                    ? "Yes"
                    : "No"}
                </Typography>
              </Grid>
              {!isTrue(patientDetails?.secondaryInsurance?.subscriber) && (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="body2" color="secondary.light">
                      Subscriber Name
                    </Typography>
                    <Typography variant="h6" color="secondary">
                      {displayValue(
                        patientDetails?.secondaryInsurance?.subscriberName
                      )}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="body2" color="secondary.light">
                      Relationship to Patient
                    </Typography>
                    <Typography variant="h6" color="secondary">
                      {displayValue(
                        patientDetails?.secondaryInsurance
                          ?.relationshipToPatient
                      )}
                    </Typography>
                  </Grid>
                </>
              )}
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Insurance Name
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(secondaryInsuranceName)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Member ID
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(patientDetails?.secondaryInsurance?.memberId)}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Payer Phone
                </Typography>
                <Typography variant="h6" color="secondary">
                  {formatPhoneNumber(
                    patientDetails?.secondaryInsurance?.payerPhone
                  ) || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Plan Type
                </Typography>
                <Typography variant="h6" color="secondary">
                  {ORDER_PLAN_TYPE_OPTIONS.find(
                    (option) =>
                      option.value ===
                      patientDetails?.secondaryInsurance?.planType
                  )?.label || "-"}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  Physician Status With Secondary
                </Typography>
                <Typography variant="h6" color="secondary">
                  {ORDER_PHYSICIAN_STATUS_OPTION.find(
                    (option) =>
                      option.value ===
                      patientDetails?.secondaryInsurance?.physicianStatus
                  )?.label || "-"}
                </Typography>
              </Grid>
            </Grid>
          </>
        )}
      </Stack>
      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </Stack>
  );
};

export default PatientDetails;
