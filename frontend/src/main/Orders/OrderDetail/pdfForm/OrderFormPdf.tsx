import { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
} from "@mui/material";
import { pdf } from "@react-pdf/renderer";
import type { OrderFormPdfData, SasResponse } from "../../types/orderTypes";
import { useFormContext } from "react-hook-form";
import moment from "moment-timezone";
import dataConstant from "../../../../constants/dataConstants";
import { OrderFormPdfTitle } from "../../../../validation/OrderFormPdfTitle";
import OrderFormPdfDocument from "./OrderFormPdfDocument";
import {
  formatUSCurrency,
  getCurrentDateTimeInCST,
} from "../../../../utils/formatters";
import { useSelector } from "react-redux";
import { selectUserDetail } from "../../../../redux/slice/UserSlice";
import axiosClient from "../../../../lib/api";
import urlConstant from "../../../../constants/urlConstants";
import CommonSnackBar from "../../../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../../../shared-components/snackbar/SnackState";
interface OrderFormPdfProps {
  pdfData: OrderFormPdfData;
}
export default function OrderFormPdf({ pdfData }: OrderFormPdfProps) {
  const { setValue, control } = useFormContext();
  const userDetails = useSelector(selectUserDetail);
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const hasGeneratedRef = useRef(false);
  useEffect(() => {
    const getLogourl = async () => {
      const sasResponse = await axiosClient.get<SasResponse>(
        `${urlConstant.blob.getSas}?blobPath=${userDetails?.whiteLabelGuid}/LOGO/Logo.png`
      );
      if (sasResponse?.sasUrl) {
        setLogoUrl(sasResponse.sasUrl);
      }
    };
    getLogourl();
  }, []);

  const generateAndStorePDF = async () => {
    if (!pdfData || hasGeneratedRef.current) return;

    hasGeneratedRef.current = true;

    try {
      const res = await axiosClient(
        `${urlConstant.blob.getBase64Url}?sasurl=${userDetails?.whiteLabelGuid}/LOGO/Logo.png`
      );
      const blob = await pdf(
        <OrderFormPdfDocument pdfData={pdfData} logoUrl={res.bytes?.result} />
      ).toBlob();

      const file = new File([blob], `order_form_${Date.now()}.pdf`, {
        type: "application/pdf",
      });

      const documentItem = {
        file,
        name: file.name,
        uploadedOn: getCurrentDateTimeInCST(),
        type: file.type,
        documentType: dataConstant.documentUpload.ProviderOrderFormPDFDocType,
      };
      setValue("orderFormPdf", [documentItem], {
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
    generateAndStorePDF();
  }, []);
  return (
    <>
      <Box
        p={2}
        mt={2}
        boxShadow="0 0 20px rgba(204,204,204,0.25)"
        borderRadius={4}
      >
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
          sx={{ fontFamily: "Oswald" }}
        >
          ORDER FORM
        </Typography>
        <Stack direction={"row-reverse"} alignItems={"flex-end"} gap={1}>
          <Typography variant="subtitle2" sx={{ textDecoration: "underline" }}>
            {moment().format(dataConstant.dateFormat.dateFormatUSFormat)}
          </Typography>
          <Typography variant="subtitle2">Date:</Typography>
        </Stack>
        <Typography variant="h4" mt={3}>
          Order Info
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
              {OrderFormPdfTitle.patientId}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.patientId}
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
              {OrderFormPdfTitle.orderEmail}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.orderEmail}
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
              {OrderFormPdfTitle.companyFacility}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.companyFacility}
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
              {OrderFormPdfTitle.salesRep}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.saleRep}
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
              {OrderFormPdfTitle.address}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.address}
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
              {OrderFormPdfTitle?.shippingSpeed}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.shippingSpeed}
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
              {OrderFormPdfTitle.contactName}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.facilityContactName}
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
              {OrderFormPdfTitle.contactPhone}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.facilityContactPhoneNo}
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
              {OrderFormPdfTitle.note}
            </Typography>
            <Typography
              variant="body1"
              px={2}
              py={1}
              border="1px solid #c8c8c8"
            >
              {pdfData?.notes}
            </Typography>
          </Grid>
        </Grid>

        <Typography variant="h4" mt={3}>
          Order Details
        </Typography>
        <TableContainer sx={{ mt: 1.5 }}>
          <Table sx={{ border: "1px solid #c8c8c8" }}>
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#f2f2f2",
                    borderColor: "#c8c8c8",
                  }}
                >
                  {OrderFormPdfTitle.description}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#f2f2f2",
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                  {OrderFormPdfTitle.size}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#f2f2f2",
                    borderColor: "#c8c8c8",
                    textAlign: "center",
                  }}
                >
                  {OrderFormPdfTitle.qty}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#f2f2f2",
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                  {OrderFormPdfTitle.unitPrice}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#f2f2f2",
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                  {OrderFormPdfTitle.amount}
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {pdfData?.productItem?.map((doc, index) => (
                <TableRow key={index}>
                  {/* Show product name only on first row */}
                  <TableCell sx={{ borderColor: "#c8c8c8" }}>
                    {index === 0 ? pdfData?.productName : ""}
                  </TableCell>

                  {/* Size */}
                  <TableCell
                    sx={{ borderColor: "#c8c8c8", textAlign: "right" }}
                  >
                    {doc.sizeDesc}
                  </TableCell>

                  {/* Qty */}
                  <TableCell
                    sx={{ borderColor: "#c8c8c8", textAlign: "center" }}
                  >
                    {formatUSCurrency(doc.quantity, false)}
                  </TableCell>

                  {/* Unit Price (national ASP) */}
                  <TableCell
                    sx={{ borderColor: "#c8c8c8", textAlign: "right" }}
                  >
                    {formatUSCurrency(doc.price)}
                  </TableCell>

                  {/* Amount (grossAmt) */}
                  <TableCell
                    sx={{ borderColor: "#c8c8c8", textAlign: "right" }}
                  >
                    {formatUSCurrency(doc.grossAmt)}
                  </TableCell>
                </TableRow>
              ))}

              {/* Totals Row */}
              <TableRow>
                <TableCell
                  sx={{ fontSize: 18, fontWeight: 600, borderColor: "#c8c8c8" }}
                >
                  Total:
                </TableCell>

                {/* Total Coverage (area sum) */}
                <TableCell
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                  {formatUSCurrency(
                    pdfData.productItem.reduce(
                      (sum, i) => sum + Number(i.area * i.quantity || 0),
                      0
                    ),
                    false
                  )}{" "}
                  cm²
                </TableCell>

                {/* Total Qty */}
                <TableCell
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    borderColor: "#c8c8c8",
                    textAlign: "center",
                  }}
                >
                  {formatUSCurrency(
                    pdfData.productItem.reduce(
                      (sum, i) => sum + Number(i.quantity || 0),
                      0
                    ),
                    false
                  )}
                </TableCell>

                {/* Total Unit Price (sum of nationalASP per row) */}
                <TableCell
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                 
                </TableCell>

                {/* Total Amount (sum of grossAmt) */}
                <TableCell
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    borderColor: "#c8c8c8",
                    textAlign: "right",
                  }}
                >
                  {formatUSCurrency(
                    pdfData.productItem.reduce(
                      (sum, i) => sum + Number(i.grossAmt || 0),
                      0
                    )
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
        <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      </Box>
    </>
  );
}
