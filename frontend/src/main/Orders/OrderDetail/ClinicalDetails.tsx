import { Grid, Typography, Stack, Alert } from "@mui/material";
import DocumentsTable from "../../../shared-components/DocumentsTable";
import type {
  DocumentItem,
  WoundDetails,
  WoundInfo,
} from "../types/orderTypes";
import type {
  BodyRegion,
  ClinicalField,
  ICD10Code,
  WoundType,
} from "../../../api/Orders/orderType";
import {
  dateFormatWithoutConversion,
  displayValue,
  findWoundTextById,
  formatUSCurrency,
  getConservativeDaysInfo,
  getPlaceOfService,
  getWoundDurationInfo,
} from "../../../utils/formatters";
import {
  APPLICATION_CPT_CODES,
  ORDER_MESSAGES,
  ORDER_PLACE_OF_SERVICE,
  PLACE_OF_SERVICE_MAP,
  POS_RULES,
} from "../../../constants/orderConstants";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import {
  deleteOrderDocument,
  getOrderDocument,
  viewOrderDocument,
} from "../../../api/Orders/orderService";
import { trackPromise } from "react-promise-tracker";
import dataConstant from "../../../constants/dataConstants";
import { useMemo, useState } from "react";
import { orderClinicalValidation } from "../../../validation/orderClinicalValidation";
import DocumentPreviewDialog from "../../../shared-components/DocumentPreviewDialog";
interface ClinicalInformationProps {
  wounds: WoundDetails;
  woundType: WoundType[];
  bodyRegions: BodyRegion[];
  lateralityList: ClinicalField[];
  stageList: ClinicalField[];
  encounterTypeList: ClinicalField[];
  conditionalFieldList: ClinicalField[];
  icd10PrimaryList: ICD10Code[];
  icd10SecondaryList: ICD10Code[];
  matchedRule: any;
  clinicalDocuments?: DocumentItem[];
  refreshOrder?: () => void;
  deleteClinicalDocument?: (documents: DocumentItem[]) => void;
  orderId?: string;
  isAdmin?: any;
}
type POSKey = keyof typeof POS_RULES;
const getPOSKey = (value: any): POSKey => {
  return value === "31" || value === "34" ? value : "default";
};

const ClinicalInformation = ({
  orderId,
  wounds,
  woundType,
  bodyRegions,
  lateralityList,
  stageList,
  encounterTypeList,
  conditionalFieldList,
  icd10PrimaryList,
  icd10SecondaryList,
  matchedRule,
  clinicalDocuments,
  deleteClinicalDocument,
  refreshOrder,
  isAdmin,
}: ClinicalInformationProps) => {
  const { duration, isAcuteWound } = getWoundDurationInfo(
    wounds?.wound?.dateOfDiagnosis
  );
  const { isBelowThreshold : showAlert } = getConservativeDaysInfo(
      wounds?.therapy?.startDate,
    wounds?.therapy?.endDate
  );

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewName, setPreviewName] = useState<string>();
  const [snack, closeSnack, showSnackbar] = useSnackState();

  const placeOfServiceMap = getPlaceOfService(
    wounds?.facility?.placeOfService as keyof typeof PLACE_OF_SERVICE_MAP
  );

  const posConfig = POS_RULES[getPOSKey(wounds?.facility?.placeOfService)];
  const wound = wounds?.wound;

  const woundTypeName =
    wound?.woundTypeText ||
    findWoundTextById(woundType, Number(wound?.type), "name");

  const bodyRegionName =
    wound?.bodyRegionText ||
    findWoundTextById(bodyRegions, Number(wound?.bodyRegion), "region");

  const lateralityName =
    wound?.lateralityText ||
    findWoundTextById(lateralityList, Number(wound?.laterality), "valueDesc");
  const stageName =
    wound?.stageText ||
    findWoundTextById(stageList, Number(wound?.stage), "valueDesc");
  const conditionalName =
    wound?.[`${matchedRule?.name}Text` as keyof WoundInfo] ||
    findWoundTextById(
      conditionalFieldList,
      Number(wounds?.wound?.[matchedRule?.name as keyof WoundInfo]),
      "valueDesc"
    );

  const encounterTypeName =
    wound?.encounterTypeText ||
    findWoundTextById(
      encounterTypeList,
      Number(wound?.encounterType),
      "valueDesc"
    );

  const icd10PrimaryText = useMemo(() => {
    if (wound?.icd10PrimaryText) {
      return wound.icd10PrimaryText;
    }
    const id = Number(wound?.icd10Primary);
    if (!Number.isFinite(id) || id <= 0) return "-";

    const match = icd10PrimaryList?.find((ins) => ins.id === id);
    return match ? `${match.name} - ${match.label}` : "-";
  }, [icd10PrimaryList, wound?.icd10Primary, wound?.icd10PrimaryText]);

  const icd10SecondaryText = useMemo(() => {
    if (wound?.icd10SecondaryText) {
      return wound.icd10SecondaryText;
    }

    const id = Number(wound?.icd10Secondary);
    if (!Number.isFinite(id) || id <= 0) return "-";

    const match = icd10SecondaryList?.find((ins) => ins.id === id);
    return match ? `${match.name} - ${match.label}` : "-";
  }, [icd10SecondaryList, wound?.icd10Secondary, wound?.icd10SecondaryText]);

  const handleViewDocument = async (doc: DocumentItem) => {
    try {
      if (!orderId && doc.file) {
        const blobUrl = URL.createObjectURL(doc.file);

        setPreviewUrl(blobUrl);
        setPreviewName(doc.name);
        setPreviewOpen(true);
        return;
      }
      const extension = doc?.name?.split(".").pop()?.toLowerCase();
      trackPromise(
        getOrderDocument(doc.documentPath ?? "")
          .then(async (res) => {
            const sasUrl = res?.bytes?.result;

            if (!sasUrl) {
              showSnackbar("Invalid document URL", "error");
              return;
            }
            setPreviewUrl(sasUrl);
            setPreviewName(doc.name);
            setPreviewOpen(true);
          })
          .catch((error) => {
            console.error("Document preview error:", error);
            showSnackbar("Error while fetching document", "error");
          })
      );
    } catch (error) {
      showSnackbar("Something went wrong while opening document", "error");
    }
  };

  const handleGetDocument = async (doc: DocumentItem, contentType: string) => {
    if (!orderId) {
      if (doc.file) {
        const url = URL.createObjectURL(doc.file);

        if (contentType === "Inline") {
          window.open(url, "_blank");
        } else {
          const a = document.createElement("a");
          a.href = url;
          a.download = doc.name || "document";
          a.click();
        }

        return;
      }

      showSnackbar("File not found locally", "error");
      return;
    }
    trackPromise(
      viewOrderDocument(doc.id ?? "", contentType)
        .then((res) => {
          // SUCCESS CASE
          if (String(res.status) === dataConstant.APIStatus.Success) {
            const sasUrl = res.data?.mediaSASUrl;

            if (!sasUrl) {
              showSnackbar("Invalid SAS URL", "error");
              return;
            }

            window.open(sasUrl, "_blank");
            return;
          }

          showSnackbar(res?.message || "Unable to view document", "error");
        })

        .catch((error) => {
          console.error("View Document Error:", error);
          showSnackbar("Error while fetching the document.", "error");
        })

        .finally(() => {})
    );
  };

  const handleDeleteDocument = async (doc: DocumentItem) => {
    if (!orderId) {
      const filteredDocs = clinicalDocuments?.filter((d) => d.id !== doc.id);
      deleteClinicalDocument?.(filteredDocs || []);
      return;
    }
    trackPromise(
      deleteOrderDocument(doc.id ?? "")
        .then((res) => {
          // SUCCESS CASE
          if (String(res.status) === dataConstant.APIStatus.Success) {
            showSnackbar(res?.message, "success");
            refreshOrder?.();
            return;
          }

          showSnackbar(res?.message || "Unable to view document", "error");
        })

        .catch((error) => {
          console.error("Delete Document Error:", error);
          showSnackbar("Error while deleting the document.", "error");
        })

        .finally(() => {
          // optional cleanup (loader handled by trackPromise)
        })
    );
  };

  return (
    <Stack flex="1 1 0" overflow="auto">
      <Stack gap={2}>
        {/* Wound Details */}
        <Typography variant="h5" color="primary" flex="1 1 0">
          Wound Details
        </Typography>
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.type.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(woundTypeName)}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.bodyRegion.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(bodyRegionName)}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.regionGroup.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(wounds?.wound?.regionGroup)}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.laterality.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(lateralityName)}
            </Typography>
          </Grid>
          {wounds?.wound?.stage && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                {orderClinicalValidation.stage.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {displayValue(stageName)}
              </Typography>
            </Grid>
          )}
          {matchedRule && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                {matchedRule?.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {displayValue(conditionalName)}
              </Typography>
            </Grid>
          )}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.encounterType.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(encounterTypeName)}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.woundDuration.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {duration} Days
            </Typography>
            {isAcuteWound &&
              orderId &&
              isAdmin && (
                <Alert severity="info" color="warning">
                  {ORDER_MESSAGES.woundDuration}
                </Alert>
              )}
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.dateOfDiagnosis.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                dateFormatWithoutConversion(wounds?.wound?.dateOfDiagnosis)
              )}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Length (cm)
            </Typography>
            <Typography variant="h6" color="secondary">
              {wounds?.wound?.length ?? 0}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Width (cm)
            </Typography>
            <Typography variant="h6" color="secondary">
              {wounds?.wound?.width ?? 0}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Depth (cm)
            </Typography>
            <Typography variant="h6" color="secondary">
              {wounds?.wound?.depth ?? 0}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Area (cm²)
            </Typography>
            <Typography variant="h6" color="secondary">
              {orderId
                ? formatUSCurrency(
                    Number(wounds?.wound?.area?.toString().replace(/,/g, "")) ||
                      0,
                    false
                  )
                : wounds?.wound?.area || 0}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Application CPT(s)
            </Typography>
            <Typography variant="h6" color="secondary">
              {(() => {
                const cpt = wounds?.wound?.cptCodes;
                if (!cpt) return "-";

                const selected = APPLICATION_CPT_CODES.filter(({ key }) => {
                  const value = cpt[key];
                  return value === true || String(value) === "true";
                }).map(({ code }) => code);

                return selected.length ? selected.join(", ") : "-";
              })()}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.cptAdditional.label}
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
              {displayValue(wounds?.wound?.cptCodes?.additional)}
            </Typography>
          </Grid>
          {wounds?.wound?.icd10Primary && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                {orderClinicalValidation.icd10Primary.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {icd10PrimaryText}
              </Typography>
            </Grid>
          )}
          {wounds?.wound?.icd10Secondary && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                {orderClinicalValidation.icd10Secondary.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {icd10SecondaryText}
              </Typography>
            </Grid>
          )}

          <Grid size={12}>
            <Typography variant="h6" color="secondary">
              Previously Used Therapies
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.startDateConservative.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                dateFormatWithoutConversion(wounds?.therapy?.startDate)
              )}
            </Typography>
            {showAlert && orderId && isAdmin && (
              <Alert severity="info" color="warning">
                {ORDER_MESSAGES.conservativeCare}
              </Alert>
            )}
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.endDateConservative.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                dateFormatWithoutConversion(wounds?.therapy?.endDate)
              )}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.confirmConservativeTherapy.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {wounds?.therapy?.confirmConservativeTherapy === true ||
              String(wounds?.therapy?.confirmConservativeTherapy) === "true"
                ? "Yes"
                : "No"}
            </Typography>
          </Grid>
          {(wounds?.therapy?.confirmNpwtTherapy === true ||
            String(wounds?.therapy?.confirmNpwtTherapy) === "true") && (
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <Typography variant="body2" color="secondary.light">
                {orderClinicalValidation.confirmNpwtTherapy.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {wounds?.therapy?.confirmNpwtTherapy === true ||
                String(wounds?.therapy?.confirmNpwtTherapy) === "true"
                  ? "Yes"
                  : "No"}
              </Typography>
            </Grid>
          )}
          {(wounds?.therapy?.confirmAdjunctiveTherapy === true ||
            String(wounds?.therapy?.confirmAdjunctiveTherapy) === "true") && (
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <Typography variant="body2" color="secondary.light">
                {orderClinicalValidation.confirmAdjunctiveTherapy.label}
              </Typography>
              <Typography variant="h6" color="secondary">
                {wounds?.therapy?.confirmAdjunctiveTherapy ? "Yes" : "No"}
              </Typography>
            </Grid>
          )}
        </Grid>
        {/* Application History */}
        <Typography variant="h5" color="primary" flex="1 1 0">
          Application History
        </Typography>
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.firstApplicationDate.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                dateFormatWithoutConversion(
                  wounds?.applicationHistory?.firstApplicationDate
                )
              )}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.applicationNumber.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(wounds?.applicationHistory?.applicationNumber)}
            </Typography>
          </Grid>
        </Grid>
        <Typography variant="h5" color="primary" flex="1 1 0">
          Facility Information
        </Typography>

        {/* Row Layout */}
        <Grid container spacing={2} alignItems="flex-start" mb={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.placeOfService.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {displayValue(
                ORDER_PLACE_OF_SERVICE?.find(
                  (option) => option.value === wounds?.facility?.placeOfService
                )?.label
              )}
            </Typography>
            {placeOfServiceMap && isAdmin && (
              <Alert severity="info" color="warning">
                {placeOfServiceMap.message}
              </Alert>
            )}
          </Grid>
          {(posConfig?.showMedicareB === true ||
            String(posConfig?.showMedicareB) === "true") && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  {orderClinicalValidation.medicarePartBAuthorized.label}
                </Typography>
                <Typography variant="h6" color="secondary">
                  {wounds?.facility?.medicarePartBAuthorized === true ||
                  String(wounds?.facility?.medicarePartBAuthorized) === "true"
                    ? "Yes"
                    : "No"}
                </Typography>
              </Grid>
              {(wounds?.facility?.medicarePartBAuthorized === true ||
                String(wounds?.facility?.medicarePartBAuthorized) ===
                  "true") && (
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography variant="body2" color="secondary.light">
                    {orderClinicalValidation.medicareDaysInFacility.label}
                  </Typography>
                  <Typography variant="h6" color="secondary">
                    {displayValue(wounds?.facility?.medicareDaysInFacility)}
                  </Typography>
                </Grid>
              )}
            </>
          )}
          {(posConfig.showHospice === true ||
            String(posConfig.showHospice) === "true") && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  {orderClinicalValidation.hospiceFamilyConsent.label}
                </Typography>
                <Typography variant="h6" color="secondary">
                  {wounds?.facility?.hospiceFamilyConsent === true ||
                  String(wounds?.facility?.hospiceFamilyConsent) === "true"
                    ? "Yes"
                    : "No"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  {orderClinicalValidation.hospiceClinicallyNecessary.label}
                </Typography>
                <Typography variant="h6" color="secondary">
                  {wounds?.facility?.hospiceClinicallyNecessary === true ||
                  String(wounds?.facility?.hospiceClinicallyNecessary) ===
                    "true"
                    ? "Yes"
                    : "No"}
                </Typography>
              </Grid>
            </>
          )}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              {orderClinicalValidation.postOpGlobalPeriod.label}
            </Typography>
            <Typography variant="h6" color="secondary">
              {wounds?.facility?.postOpGlobalPeriod === true ||
              String(wounds?.facility?.postOpGlobalPeriod) === "true"
                ? "Yes"
                : "No"}
            </Typography>
          </Grid>
          {(wounds?.facility?.postOpGlobalPeriod === true ||
            String(wounds?.facility?.postOpGlobalPeriod) === "true") && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  {orderClinicalValidation.previousSurgeryCpt.label}
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(wounds?.facility?.previousSurgeryCpt)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="body2" color="secondary.light">
                  {orderClinicalValidation.previousSurgeryDate.label}
                </Typography>
                <Typography variant="h6" color="secondary">
                  {displayValue(
                    dateFormatWithoutConversion(
                      wounds?.facility?.previousSurgeryDate ?? ""
                    )
                  )}
                </Typography>
              </Grid>
            </>
          )}
        </Grid>
        <DocumentsTable
          title="Clinical and Demographics / Supporting Documents"
          notFound="No document Found"
          documents={clinicalDocuments || []}
          showTypeColumn
          showDelete
          onView={(doc) => handleViewDocument(doc)}
          onDownload={(doc) => handleGetDocument(doc, "Attachment")}
          onDelete={(doc) => handleDeleteDocument(doc)}
        />
        <DocumentPreviewDialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          fileUrl={previewUrl}
          fileName={previewName}
        />
      </Stack>
    </Stack>
  );
};

export default ClinicalInformation;
