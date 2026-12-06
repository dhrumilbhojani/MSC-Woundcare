import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, Grid, Stack } from "@mui/material";
import IVRPdfDocument from "./IVRPdfDocument";
import { pdf } from "@react-pdf/renderer";
import { IVRPdfTitle } from "../../../validation/IVRPdfTitle";
import type { IVRPdfData } from "../types/orderTypes";
import { useFormContext } from "react-hook-form";
import dataConstant from "../../../constants/dataConstants";
import axiosClient from "../../../lib/api";
import urlConstant from "../../../constants/urlConstants";
import { useSelector } from "react-redux";
import { selectUserDetail } from "../../../redux/slice/UserSlice";
import { getCurrentDateTimeInCST } from "../../../utils/formatters";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";

interface IVRFormPDFProps {
  pdfData: IVRPdfData;
}
export default function IVRFormPDF({ pdfData }: IVRFormPDFProps) {
  const { setValue } = useFormContext();
  const userDetails = useSelector(selectUserDetail);
  const [logoUrl, setLogoUrl] = useState<string>("");
  const hasGeneratedRef = useRef(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();

  const generateAndStorePDF = async () => {
    if (!pdfData || hasGeneratedRef.current) return;

    hasGeneratedRef.current = true;

    try {
      const res = await axiosClient(
        `${urlConstant.blob.getBase64Url}?sasurl=${userDetails?.whiteLabelGuid}/LOGO/Logo.png`
      );
      const blob = await pdf(
        <IVRPdfDocument pdfData={pdfData} logoUrl={res.bytes?.result} />
      ).toBlob();

      const file = new File([blob], "insurance_verification.pdf", {
        type: "application/pdf",
      });

      const documentItem = {
        file,
        name: file.name,
        uploadedOn: getCurrentDateTimeInCST(),
        type: file.type,
        documentType: dataConstant.documentUpload.ProviderIVRFormPDFDocType,
      };

      setValue("ivr.ivrFormPdf", [documentItem], {
        shouldValidate: false,
        shouldDirty: false,
      });
    } catch (error) {
      showSnackbar(
        "Unable to download Order Form PDF. Please try again.",
        "error"
      );
    }
  };
  useEffect(() => {
    const getLogourl = async () => {
      const sasResponse = await axiosClient.get(
        `${urlConstant.blob.getSas}?blobPath=${userDetails?.whiteLabelGuid}/LOGO/Logo.png`
      );
      if (sasResponse?.sasUrl) {
        setLogoUrl(sasResponse.sasUrl);
      }
    };

    getLogourl();
  }, []);

  useEffect(() => {
    generateAndStorePDF();
  }, []);

  return (
    <Box p={2} boxShadow="0 0 20px rgba(204,204,204,0.25)" borderRadius={4}>
      {logoUrl !== "" && (
        <img
          src={logoUrl}
          style={{
            width: "100%",
            maxHeight: 96,
            objectFit: "contain",
            marginBottom: 0,
          }}
        />
      )}
      <Typography
        variant="h2"
        component="h5"
        fontWeight="bold"
        textAlign="center"
      >
        Insurance Verification Request
      </Typography>
      <Typography variant="h4" mt={3}>
        Facility Information
      </Typography>
      <Grid container spacing={2} mt={2}>
        <Grid size={{ xs: 12 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.representativeName}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.representativeName}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.physicianName}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.physicianName}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.practiceName}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.practiceName}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.physicianPTAN}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.physicianPTAN}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.practicePTAN}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.practicePTAN}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.physicianNPI}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.physicianNPI}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle?.practiceNPI}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.practiceNPI}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.taxID}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.taxId}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.ofcContactName}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.ofcContactName}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.ofcContactEmail}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.ofcContactEmail}
          </Typography>
        </Grid>
      </Grid>

      <Typography variant="h4" mt={3}>
        Patient Information
      </Typography>
      <Grid container spacing={2} mt={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.patientName}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.patientName}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.patientDOB}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.patientDOB}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.primaryInsurance}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.primaryInsurance}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.memberID}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.primaryMemberId}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.secondaryInsurance}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.secondaryInsurance}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.memberID}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.secondaryMemberId}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 12 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body1">
              {IVRPdfTitle.insuranceCardAttach}
            </Typography>
            <Typography variant="h6">{pdfData.copyAttached}</Typography>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body1">
              {IVRPdfTitle.placeOfService}{" "}
            </Typography>
            <Typography variant="h6">{pdfData.placeOfService}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body1">
              {" "}
              {IVRPdfTitle.nursingHomeFacility}{" "}
            </Typography>
            <Typography variant="h6">{pdfData.nursingHome}</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body1">
              {" "}
              {IVRPdfTitle.facilityNumber}
            </Typography>
            <Typography variant="h6">
              {pdfData.facilityNumber === "" ? "-" : pdfData.facilityNumber}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body1"> {IVRPdfTitle.postPeriod}</Typography>
            <Typography variant="h6">{pdfData.postPeriod}</Typography>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.listCPT}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.listCPT}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.surgeryDate}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.surgeryDate}
          </Typography>
        </Grid>
      </Grid>
      <Typography variant="h4" mt={3}>
        Procedure Information
      </Typography>
      <Grid container spacing={2} mt={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.procedureDate}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.procedureDate}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.graftRequested}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.graftRequested}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 12 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.woundLocation}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.woundLocation}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 12 }}>
          <Typography variant="body1">Wound Size</Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.length}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.length}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.width}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.width}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.total}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.total}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.ICD10}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.ICD10}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.CPT}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.CPT}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography
            variant="h6"
            bgcolor="#f2f2f2"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
          >
            {IVRPdfTitle.hcpcs}
          </Typography>
          <Typography
            variant="body1"
            px={2}
            py={1}
            border="1px solid #c8c8c8"
            borderTop={0}
          >
            {pdfData?.hcpcs}
          </Typography>
        </Grid>
      </Grid>
      {/* <Button variant="contained" onClick={handleDownload} sx={{ mt: 3 }}>
        Download PDF
      </Button> */}
      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </Box>
  );
}
