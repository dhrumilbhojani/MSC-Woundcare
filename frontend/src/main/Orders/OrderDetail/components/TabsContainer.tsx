import { useState } from "react";
import { Box, Tabs, Tab, Badge, Typography } from "@mui/material";

import PatientDetails from "../PatientDetails";
import ClinicalInformation from "../ClinicalDetails";
import ProductDetails from "../ProductDetails";
import IVrManagement from "../IVrManagement";
import ProviderDetails from "../ProviderDetails";
import OrderHistory from "../OrderHistory";
import OrderFormManagement from "../OrderFormManagement";

import type {
  BodyRegion,
  ClinicalField,
  Facility,
  ICD10Code,
  Insurance,
  Provider,
  WoundType,
} from "../../../../api/Orders/orderType";

import {
  PLACE_OF_SERVICE_MAP,
  type ORDER_WOUND_TYPE_CONDITIONAL_FIELDS,
} from "../../../../constants/orderConstants";
import type {
  DocumentItem,
  OrderData,
  ProviderInfo,
  roleRightsPermissions,
  ServiceInfo,
  UserDetail,
  WoundDetails,
} from "../../types/orderTypes";
import dataConstant from "../../../../constants/dataConstants";
import { IconRosetteFilled } from "@tabler/icons-react";
import {
  checkMueLimitExceeded,
  getConservativeDaysInfo,
  getPlaceOfService,
  getWoundDurationInfo,
} from "../../../../utils/formatters";

interface TabsContainerProps {
  userDetails?: UserDetail;
  providers?: Provider[];
  facilities?: Facility[];
  insurance?: Insurance[];
  woundTypes?: WoundType[];
  bodyRegions?: BodyRegion[];
  lateralityList?: ClinicalField[];
  stageList?: ClinicalField[];
  encounterTypeList?: ClinicalField[];
  conditionalFieldList?: ClinicalField[];
  icd10PrimaryList?: ICD10Code[];
  icd10SecondaryList?: ICD10Code[];
  deleteClinicalDocument?: (documents: DocumentItem[]) => void;
  matchedRule?: (typeof ORDER_WOUND_TYPE_CONDITIONAL_FIELDS)[number];

  /** Single dynamic data source */
  orderDetails?: OrderData | null;
  orderGuid?: string;
  roleRightsPermissions?: roleRightsPermissions;
  onIVRStatusChange?: Function;
  onOrderStatusChange?: Function;
  refreshOrder?: () => void;
}

const TabsContainer: React.FC<TabsContainerProps> = ({
  userDetails = {} as UserDetail,
  providers = [],
  facilities = [],
  insurance = [],
  woundTypes = [],
  bodyRegions = [],
  lateralityList = [],
  stageList = [],
  encounterTypeList = [],
  conditionalFieldList = [],
  icd10PrimaryList = [],
  icd10SecondaryList = [],
  matchedRule,
  orderDetails = null,
  orderGuid = "",
  roleRightsPermissions = {} as roleRightsPermissions,
  onIVRStatusChange,
  onOrderStatusChange,
  deleteClinicalDocument,
  refreshOrder,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  /** Roles */
  const isAdmin =
    userDetails?.roleName === dataConstant.roles.admin ||
    userDetails?.roleName === dataConstant.roles.orderAdmin;
  const isNewOrder = !orderGuid; // new order create time

  const placeOfService = getPlaceOfService(
    orderDetails?.wound?.facility
      ?.placeOfService as keyof typeof PLACE_OF_SERVICE_MAP
  );
  const { isBelowThreshold } = getConservativeDaysInfo(
    orderDetails?.wound?.therapy?.startDate,
    orderDetails?.wound?.therapy?.endDate
  );
  const { isAcuteWound } = getWoundDurationInfo(
    orderDetails?.wound?.wound?.dateOfDiagnosis
  );

  const clinicalStepWarningCount = [
    isAcuteWound,
    isBelowThreshold,
    placeOfService !== undefined,
  ].filter(Boolean).length;

  const { checkMueLimit } =
  checkMueLimitExceeded(orderDetails?.cart);
  /** Build visible tabs dynamically */
  const tabs = [
    { label: "Patient & Insurance Information", show: true },
    {
      label: "Clinical Information",
      show: true,
      count: clinicalStepWarningCount,
      icon: <IconRosetteFilled fontSize="small" />,
    },
    {
      label: "Product Information",
      show: true,
      count: checkMueLimit ? 1 : 0,
      icon: <IconRosetteFilled fontSize="small" />,
    },
    { label: "IVR Management", show: true },
    { label: "Order Form Management", show: true },

    // Provider information → only for Admin & Order Admin, and only when order exists
    {
      label: "Provider Information",
      show: isAdmin && !isNewOrder,
    },

    // Order History → only after order exists
    {
      label: "Order History",
      show: !isNewOrder,
    },
  ].filter((t) => t.show);

  const handleTabChange = (_e: any, newValue: number) => {
    setActiveTab(newValue);
  };

  const ivrDocuments: DocumentItem[] =
    orderDetails?.orderImages
      ?.filter((img) => img.documentType === "IVR")
      .map((img) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath ?? "",
      })) ?? [];

  const ivrFormPdfDocuments: DocumentItem[] =
    orderDetails?.orderImages
      ?.filter((img) => img.documentType === "IVRFormPdf")
      .map((img) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath ?? "",
      })) ?? [];

  const orderFormPdfDocuments: DocumentItem[] =
    orderDetails?.orderImages
      ?.filter((img) => img.documentType === "OrderFormPdf")
      .map((img) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath ?? "",
      })) ?? [];
  const orderDocuments: DocumentItem[] =
    orderDetails?.orderImages
      ?.filter((img) => img.documentType === "Order")
      .map((img) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath ?? "",
      })) ?? [];

  const InsuranceCardDocuments: DocumentItem[] =
    orderDetails?.orderImages
      ?.filter((img) => img.documentType === "InsuranceCard")
      .map((img) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath ?? "",
      })) ?? [];

  const clinicalDocuments: DocumentItem[] = (() => {
    // Case 1: Order already exists → pull docs from API
    if (orderDetails?.orderId) {
      return (
        orderDetails?.orderImages
          ?.filter(
            (img) =>
              img.documentType === "Clinical" ||
              img.documentType === "Demographics"
          )
          .map((img) => ({
            file: null as unknown as File,
            id: img.unqGUID,
            name: img.documentName,
            uploadedBy: img.createdBy || "Unknown",
            uploadedOn: img.createdOn
              ? new Date(img.createdOn).toLocaleDateString()
              : "N/A",
            type:
              img.documentType === "Demographics"
                ? "Demographics / Support"
                : img.documentType,
            roleName: img.roleName,
            documentPath: img.documentPath ?? "",
          })) ?? []
      );
    }

    // Case 2: New Order — use IndexedDB/local state docs
    const clinical = orderDetails?.ivr?.clinicalDocs ?? [];
    const demographic = orderDetails?.ivr?.demographicDocs ?? [];
    return [...clinical, ...demographic].map((doc) => ({
      file: doc.file,
      id: doc.id || doc.name,
      name: doc.name,
      uploadedBy: doc.uploadedBy || "Unknown",
      uploadedOn: doc.uploadedOn || new Date().toLocaleDateString(),
      type:
        doc.documentType === "Demographics"
          ? "Demographics / Support"
          : doc.documentType || "Clinical",
      roleName: doc.roleName,
      documentPath: doc.documentPath ?? "",
    }));
  })();

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      overflow="auto"
      flex="1 1 0"
    >
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
      >
        {tabs.map((t, idx) => (
          <Tab
            key={idx}
            label={
              <Box display="flex" alignItems="center" gap={0.75}>
                <Typography variant="body2" fontWeight={500}>
                  {t.label}
                </Typography>

                {isAdmin &&
                  t.icon &&
                  typeof t.count === "number" &&
                  t.count > 0 && (
                    <Badge
                      badgeContent={t.count}
                      overlap="circular"
                      anchorOrigin={{
                        vertical: "top",
                        horizontal: "right",
                      }}
                      sx={{
                        "& .MuiBadge-badge": {
                          color: "var(--common-white)",
                          fontSize: 10,
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          color: "warning.main",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {t.icon}
                      </Box>
                    </Badge>
                  )}
              </Box>
            }
          />
        ))}
      </Tabs>

      {/* TAB PANELS */}
      {tabs[activeTab]?.label === "Patient & Insurance Information" && (
        <PatientDetails
          orderId={orderDetails?.orderId}
          patientDetails={orderDetails?.patient}
          insurance={insurance}
          InsuranceCardDocuments={InsuranceCardDocuments}
        />
      )}

      {tabs[activeTab]?.label === "Clinical Information" && (
        <ClinicalInformation
          orderId={orderDetails?.orderId}
          wounds={orderDetails?.wound ?? ({} as WoundDetails)}
          woundType={woundTypes}
          bodyRegions={bodyRegions}
          lateralityList={lateralityList}
          stageList={stageList}
          encounterTypeList={encounterTypeList}
          conditionalFieldList={conditionalFieldList}
          icd10PrimaryList={icd10PrimaryList}
          icd10SecondaryList={icd10SecondaryList}
          matchedRule={matchedRule}
          clinicalDocuments={clinicalDocuments}
          deleteClinicalDocument={deleteClinicalDocument}
          refreshOrder={refreshOrder}
          isAdmin={isAdmin}
        />
      )}

      {tabs[activeTab]?.label === "Product Information" && (
        <ProductDetails
          userDetails={userDetails}
          productDetails={orderDetails?.cart ?? []}
          roleRightsPermissions={roleRightsPermissions}
          providerInfo={orderDetails?.patient?.providerInfo as ProviderInfo}
          orderGuid={orderGuid ?? ""}
          isAdmin={isAdmin}
        />
      )}

      {tabs[activeTab]?.label === "IVR Management" && (
        <IVrManagement
          roleRightsPermissions={roleRightsPermissions}
          ivrStatus={orderDetails?.ivrStatus ?? ""}
          orderId={orderDetails?.orderId}
          orderGuid={orderGuid}
          ivrDocuments={ivrDocuments}
          ivrFormPdfDocuments={ivrFormPdfDocuments}
          refreshOrder={refreshOrder}
          onStatusChange={onIVRStatusChange}
        />
      )}

      {tabs[activeTab]?.label === "Order Form Management" && (
        <OrderFormManagement
          roleRightsPermissions={roleRightsPermissions}
          orderStatus={orderDetails?.orderStatus ?? ""}
          ivrStatus={orderDetails?.ivrStatus ?? ""}
          orderId={orderDetails?.orderId ?? ""}
          orderGuid={orderGuid ?? ""}
          onStatusChange={onOrderStatusChange}
          serviceInfo={orderDetails?.patient?.serviceInfo as ServiceInfo}
          facilityAddress={orderDetails?.patient?.providerInfo as ProviderInfo}
          orderDocuments={orderDocuments}
          refreshOrder={refreshOrder}
          orderDetails={orderDetails as OrderData}
          orderFormPdfDocuments={orderFormPdfDocuments}
        />
      )}

      {tabs[activeTab]?.label === "Provider Information" && (
        <ProviderDetails
          userDetails={userDetails}
          providers={providers}
          facilities={facilities}
          providerInfo={
            orderDetails?.patient?.providerInfo ?? ({} as ProviderInfo)
          }
        />
      )}

      {tabs[activeTab]?.label === "Order History" && <OrderHistory />}
    </Box>
  );
};

export default TabsContainer;
