import { Box, Typography, Stack, Button } from "@mui/material";
import { useFormContext } from "react-hook-form";
import CustomDrawer from "../../../shared-components/CustomDrawer";
import dataConstant from "../../../constants/dataConstants";
import { useMemo, useState } from "react";
import DocumentsTable from "../../../shared-components/DocumentsTable";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import IVRFormPDF from "./IVRFormPDF";
import type {
  BodyRegion,
  ClinicalField,
  Facility,
  ICD10Code,
  Insurance,
  Provider,
  WoundType,
} from "../../../api/Orders/orderType";
import type {
  DocumentItem,
  IVRPdfData,
  OrderData,
  roleRightsPermissions,
} from "../types/orderTypes";
import { displayValue } from "../../../utils/formatters";
import { buildIVRFormPdfData } from "../../../utils/order/buildIVRFormPdfData";
import DocumentPreviewDialog from "../../../shared-components/DocumentPreviewDialog";

interface IVRFormStepProps {
  providers: Provider[];
  facilities: Facility[];
  insurance: Insurance[];
  woundTypes: WoundType[];
  icd10PrimaryList: ICD10Code[];
  icd10SecondaryList: ICD10Code[];
  roleRightsPermissions: roleRightsPermissions;
  orderDetails?: OrderData | null;
  bodyRegions: BodyRegion[];
  lateralityList: ClinicalField[];
  orderGuid?: string;
}

const IVRFormStep: React.FC<IVRFormStepProps> = (props) => {
  const { getValues, watch, setValue } = useFormContext();
  const formValues = getValues();
  const [clinialDrawerOpen, setClinicalDrawerOpen] = useState(false);
  const [demographicDrawerOpen, setDemographicDrawerOpen] = useState(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewName, setPreviewName] = useState<string>();
  const clinicalDocsRaw = watch("ivr.clinicalDocs");
  const demographicDocsRaw = watch("ivr.demographicDocs");

  // Ensure they are arrays
  const clinicalDocs = Array.isArray(clinicalDocsRaw) ? clinicalDocsRaw : [];
  const demographicDocs = Array.isArray(demographicDocsRaw)
    ? demographicDocsRaw
    : [];

  const uploadedDocs = [...clinicalDocs, ...demographicDocs];

  const pdfData = useMemo<IVRPdfData | null>(() => {
    if (!formValues) return null;

    return buildIVRFormPdfData({
      formValues,
      props,
      displayValue,
    });
  }, [
    formValues,
    props.icd10PrimaryList,
    props.icd10SecondaryList,
    props.providers,
    props.facilities,
    props.bodyRegions,
    props.lateralityList,
  ]);
  const handleViewDocument = async (doc: DocumentItem) => {
    if (!props.orderGuid && doc.file) {
      try {
        const blobUrl = URL.createObjectURL(doc.file);
        setPreviewUrl(blobUrl);
        setPreviewName(doc.name);
        setPreviewOpen(true);
      } catch {
        showSnackbar("Unable to open local document", "error");
      }
      return;
    }
  };
  return (
    <>
      <Typography variant="h5" color="secondary" mb={3} px={2}>
        Complete IVR Form
      </Typography>
      <Box flex="1 1 0" overflow="auto" px={2}>
        <Typography variant="h6" color="secondary">
          Insurance Verification Request (IVR)
        </Typography>
        <Typography variant="body1" color="secondary.light" mb={2}>
          Complete the manufacturer&apos;s insurance verification form for{" "}
          {formValues?.cart?.[0]?.productName || "this product"}.
        </Typography>
        {pdfData && <IVRFormPDF pdfData={pdfData} />}

        <Stack gap={2} px={2} alignItems="flex-start" mt={3}>
          <Typography variant="h6" color="secondary">
            Document Upload (Optional)
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
            {/* <DragDropUpload name="insurances.insuranceCards" /> */}
            <Button
              variant="contained"
              sx={{ width: "auto" }}
              onClick={() => setClinicalDrawerOpen(true)}
            >
              Upload Clinical Documents
            </Button>
            <Button
              variant="contained"
              sx={{ width: "auto" }}
              onClick={() => setDemographicDrawerOpen(true)}
            >
              Upload Demographic & Supporting Documents
            </Button>
          </Stack>
          <CustomDrawer
            open={clinialDrawerOpen}
            showSnackbar={showSnackbar}
            onClose={() => setClinicalDrawerOpen(false)}
            title="Upload Documents"
            name="ivr.clinicalDocs"
            maxFiles={
              dataConstant.documentUpload
                .IVRDemographicDocumentMaxFileUploadLimit
            }
            documentType={dataConstant.documentUpload.IVRClinicalDocType}
            maxFileSizeMB={10}
            acceptedTypes={["image/jpeg", "image/png", "application/pdf"]}
          ></CustomDrawer>
          <CustomDrawer
            open={demographicDrawerOpen}
            showSnackbar={showSnackbar}
            onClose={() => setDemographicDrawerOpen(false)}
            title="Upload Documents"
            name="ivr.demographicDocs"
            maxFiles={
              dataConstant.documentUpload
                .IVRDemographicDocumentMaxFileUploadLimit
            }
            documentType={dataConstant.documentUpload.IVRDemographicDocType}
            maxFileSizeMB={10}
            acceptedTypes={["image/jpeg", "image/png", "application/pdf"]}
          ></CustomDrawer>
        </Stack>
        {uploadedDocs.length > 0 && (
          <DocumentsTable
            title="Uploaded Documents"
            notFound="No documents uploaded"
            documents={uploadedDocs}
            showDelete
            onView={(doc: any) => handleViewDocument(doc)}
            onDownload={(doc) => {
              const url = URL.createObjectURL(doc.file);
              const a = document.createElement("a");
              a.href = url;
              a.download = doc.name;
              a.click();
              URL.revokeObjectURL(url);
            }}
            onDelete={(doc) => {
              if (clinicalDocs.some((d) => d.name === doc.name)) {
                setValue(
                  "ivr.clinicalDocs",
                  clinicalDocs.filter((d) => d.name !== doc.name),
                  { shouldValidate: true }
                );
              } else {
                setValue(
                  "ivr.demographicDocs",
                  demographicDocs.filter((d) => d.name !== doc.name),
                  { shouldValidate: true }
                );
              }
            }}
          />
        )}
        <DocumentPreviewDialog
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          fileUrl={previewUrl}
          fileName={previewName}
        />
        <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      </Box>
    </>
  );
};

export default IVRFormStep;
