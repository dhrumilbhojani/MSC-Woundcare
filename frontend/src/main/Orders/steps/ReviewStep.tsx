import { useBlocker, useNavigate } from "react-router-dom";
import { Stack, Typography, Button, Box } from "@mui/material";
import TabsContainer from "../OrderDetail/components/TabsContainer";
import { useFormContext } from "react-hook-form";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";

import type {
  BodyRegion,
  ClinicalField,
  Facility,
  ICD10Code,
  Insurance,
  Provider,
  WoundType,
} from "../../../api/Orders/orderType";

import {
  ORDER_FORM_MESSAGES,
  ORDER_WOUND_TYPE_CONDITIONAL_FIELDS,
  RE_ORDER,
} from "../../../constants/orderConstants";
import type {
  DocumentItem,
  OrderData,
  OrderFormPdfData,
  roleRightsPermissions,
  UserDetail,
} from "../types/orderTypes";

import { CreateOrder } from "../../../api/Orders/orderService";
import {
  getCurrentDateTimeInCST,
  getErrorMessage,
} from "../../../utils/formatters";
import { clearIndexedDB } from "../../../utils/authProvider";
import dataConstant from "../../../constants/dataConstants";
import { trackPromise } from "react-promise-tracker";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import OrderFormPdf from "../OrderDetail/pdfForm/OrderFormPdf";
import axiosClient from "../../../lib/api";
import urlConstant from "../../../constants/urlConstants";
import OrderFormPdfDocument from "../OrderDetail/pdfForm/OrderFormPdfDocument";
import { pdf } from "@react-pdf/renderer";
import ConfirmActionDialog from "../../../shared-components/ConfirmActionDialog";
import { buildOrderDisplayTexts } from "../../../utils/order/buildWoundDisplayTexts";
import { buildOrderFormPdfData } from "../../../utils/order/buildOrderFormPdfData";
import { buildOrderItemBase } from "../../../utils/order/buildOrderItemBase";
import { buildOrderPayload } from "../../../utils/order/buildOrderPayload";

/* ============================================================
      UTILS MOVED OUTSIDE (prevents recreate on each render)
=============================================================== */
export const buildOrderItems = (cart: OrderData["cart"]) => {
  if (!Array.isArray(cart) || cart.length === 0) return [];

  return cart.map((item) =>
    buildOrderItemBase({
      nationalASP: Number(item?.nationalASP),
      quantity: Number(item?.quantity),
      itemTotal: Number(item?.itemTotal),
      discountPer: Number(item?.discountRate),
      productId: Number(item?.productId),
      sizeUnit: item?.size?.sizeUnit,
      sizeDesc: item?.size?.label,
      area: Number(item?.size?.area),
      productSizeMappingId: Number(item?.size?.id),
    })
  );
};

const objectToFormData = (
  obj: any,
  formData = new FormData(),
  parentKey = ""
): FormData => {
  if (obj instanceof File) {
    formData.append(parentKey, obj);
    return formData;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      objectToFormData(item, formData, `${parentKey}[${index}]`);
    });
    return formData;
  }

  if (obj && typeof obj === "object") {
    Object.entries(obj).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        objectToFormData(
          value,
          formData,
          parentKey ? `${parentKey}.${key}` : key
        );
      }
    });
    return formData;
  }

  formData.append(parentKey, obj);
  return formData;
};

/* ============================================================
                          COMPONENT
=============================================================== */

interface ReviewStepProps {
  userDetails: UserDetail;
  providers: Provider[];
  facilities: Facility[];
  insurance: Insurance[];
  woundTypes: WoundType[];
  bodyRegions: BodyRegion[];
  lateralityList: ClinicalField[];
  stageList: ClinicalField[];
  encounterTypeList: ClinicalField[];
  conditionalFieldList: ClinicalField[];
  icd10PrimaryList: ICD10Code[];
  icd10SecondaryList: ICD10Code[];
  matchedRule?: (typeof ORDER_WOUND_TYPE_CONDITIONAL_FIELDS)[number];
  roleRightsPermissions: roleRightsPermissions;
  orderMode?: string;
  orderGuid?: string;
  disableBlocker?: () => void;
  blocker?: ReturnType<typeof useBlocker>;
}

const ReviewStep: React.FC<ReviewStepProps> = (props) => {
  const navigate = useNavigate();
  const { getValues, setValue, reset } = useFormContext<OrderData>();
  const hasGeneratedRef = useRef(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [comment, setComment] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const formData = getValues();
  const getAllOrderDocuments = () => {
    const clinical = formData.ivr.clinicalDocs || [];
    const demo = formData.ivr.demographicDocs || [];
    const insurance = formData.patient?.insuranceDoc || [];
    const ivrFormPdf = formData.ivr?.ivrFormPdf || [];
    const orderFormPdf = formData.ivr?.orderFormPdf || [];

    return [
      ...clinical.map((x) => ({ ...x, category: "Clinical" })),
      ...demo.map((x) => ({ ...x, category: "Demographics" })),
      ...insurance.map((x) => ({ ...x, category: "Insurance" })),
      ...ivrFormPdf.map((x) => ({ ...x, category: "ivrFormPdf" })),
      ...orderFormPdf.map((x) => ({ ...x, category: "orderFormPdf" })),
    ];
  };

  const deleteClinicalDocument = (documents: DocumentItem[]) => {
    const existingClinicalDocs = formData.ivr.clinicalDocs || [];
    const existingDemographicDocs = formData.ivr.demographicDocs || [];
    const clinicalDocs = documents?.filter((doc) => doc.type === "Clinical");
    const demographicDocs = documents?.filter(
      (doc) => doc.type === "Demographics / Support"
    );

    const demographicDocsToAdd = existingDemographicDocs?.filter((doc) =>
      demographicDocs?.some((d) => d.id === doc.id || d.name === doc.name)
    );
    const clinicalDocsToAdd = existingClinicalDocs?.filter((doc) =>
      clinicalDocs?.some((d) => d.id === doc.id || d.name === doc.name)
    );

    setValue("ivr.clinicalDocs", clinicalDocsToAdd);
    setValue("ivr.demographicDocs", demographicDocsToAdd);
  };

  /* ---------------- Memoized Payload ---------------- */
  const pdfData: OrderFormPdfData = useMemo(() => {
    const productItem = buildOrderItems(formData?.cart);
    const facilityName =
      props.facilities.find(
        (i: Facility) =>
          i.unqGUID === formData?.patient?.providerInfo?.facilityId
      )?.name ?? "";
    return buildOrderFormPdfData({
      productItem,
      firstName: formData?.patient?.patient?.firstName,
      lastName: formData?.patient?.patient?.lastName,
      providerInfo: formData?.patient?.providerInfo,
      salesRep: formData?.patient?.providerInfo?.salesRep,
      shippingSpeedValue: formData?.patient?.serviceInfo?.shippingSpeed,
      productName: formData?.cart[0]?.productName,
      deliveryDate: formData?.patient?.serviceInfo?.deliveryDate,
      notes: "-",
      facilityName: facilityName,
    });
  }, [formData]);

  const generateAndStorePDF = async () => {
    if (!pdfData || hasGeneratedRef.current) return;

    hasGeneratedRef.current = true;

    try {
      const res = await axiosClient(
        `${urlConstant.blob.getBase64Url}?sasurl=${props.userDetails?.whiteLabelGuid}/LOGO/Logo.png`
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
        uploadedBy: `${props.userDetails.firstName} ${props.userDetails.lastName}`,
      };
      setValue("ivr.orderFormPdf", [documentItem]);
    } catch (error) {
      showSnackbar(
        "Unable to download Order Form PDF. Please try again.",
        "error"
      );
    }
  };
  useEffect(() => {
    if (props.orderMode !== RE_ORDER) return;

    generateAndStorePDF();
  }, [pdfData, props.orderMode]);

  const wound = formData?.wound;
  const woundText = useMemo(
    () => buildOrderDisplayTexts({ wound, props, formData }),
    [wound, props, formData]
  );

  const payload = useMemo(
    () =>
      buildOrderPayload({
        formData,
        props,
        comment,
        buildOrderItems,
        dataConstant,
        woundText,
      }),
    [formData, comment, woundText]
  );
  /* ---------------- Confirm Submit Handler ---------------- */
  const handleConfirmSubmit = useCallback(async () => {
    try {
      await trackPromise(
        (async () => {
          const formDataPayload = objectToFormData(payload);

          const allDocs = getAllOrderDocuments();
          allDocs.forEach((doc, index) => {
            if (doc.file instanceof File) {
              formDataPayload.append(`orderDocuments[${index}].file`, doc.file);
            }

            formDataPayload.append(
              `orderDocuments[${index}].documentType`,
              doc.documentType || doc.category
            );

            formDataPayload.append(
              `orderDocuments[${index}].uploadedOn`,
              doc.uploadedOn || ""
            );
          });

          const res = await CreateOrder(formDataPayload);

          if (res?.status === dataConstant.APIStatus.Success) {
            props.disableBlocker?.();
            reset();
            if (props.blocker?.proceed) {
              props.blocker.proceed();
            }
            await clearIndexedDB();
            navigate("/orders/success", {
              state: { orderId: res?.title ?? "" },
            });
          } else {
            showSnackbar(
              getErrorMessage(res) || "Order submission failed",
              "error"
            );
          }
        })()
      );
    } catch (error: any) {
      const message = getErrorMessage(error);
      showSnackbar(message, "error");
    }
  }, [payload, navigate]);

  return (
    <>
      {/* HEADER */}
      <Stack
        direction="row"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
        p={2}
        mb={2}
        borderRadius={2}
        bgcolor="primary.lightest2"
        border="1px solid"
        borderColor="primary.lightest2"
      >
        <Typography variant="h5" fontWeight={600} color="primary" flex="1 1 0">
          Review & Confirm Order
          <Typography variant="body2" color="default" display="block">
            Please review all information before submitting your order
          </Typography>
        </Typography>

        <Button variant="contained" onClick={() => setOpenConfirm(true)}>
          Submit Order
        </Button>
      </Stack>
      {/* ORDER DETAILS */}
      {props.orderMode === RE_ORDER ? (
        <Box flex="1 1 0" overflow="auto">
          <OrderFormPdf pdfData={pdfData} />
        </Box>
      ) : (
        <TabsContainer
          {...props}
          orderDetails={formData}
          deleteClinicalDocument={deleteClinicalDocument}
        />
      )}

      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      {/* CONFIRM DIALOG */}

      <ConfirmActionDialog
        open={openConfirm}
        title={ORDER_FORM_MESSAGES.CONFIRM_SUBMISSION.TITLE}
        description={
          <>
            {ORDER_FORM_MESSAGES.CONFIRM_SUBMISSION.DESCRIPTION.LINE_1}
            <br />
            {ORDER_FORM_MESSAGES.CONFIRM_SUBMISSION.DESCRIPTION.LINE_2}
          </>
        }
        comment={comment}
        setComment={setComment}
        isChecked={isChecked}
        setIsChecked={setIsChecked}
        loading={loading}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmSubmit}
      />
    </>
  );
};

export default ReviewStep;
