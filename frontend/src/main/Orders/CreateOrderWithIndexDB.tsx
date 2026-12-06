import React, { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { openDB } from "idb";
import { trackPromise } from "react-promise-tracker";
import { useSelector } from "react-redux";
import {
  Stack,
  Button,
  Typography,
  Stepper,
  Step,
  StepLabel,
  stepConnectorClasses,
  StepConnector,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { decryptFields, encryptFields } from "../../utils/order/encryption";
import dataConstant from "../../constants/dataConstants";
import {
  CONDITIONAL_WOUND_FIELDS,
  ORDER_MESSAGES,
  ORDER_WOUND_TYPE_CONDITIONAL_FIELDS,
  RE_ORDER,
} from "../../constants/orderConstants";
import { formDefaultValues } from "./steps/formDefaultValues";
import {
  EDIT_DISABLED_FIELDS,
  type BodyRegion,
  type ClinicalField,
  type Facility,
  type ICD10Code,
  type Insurance,
  type Product,
  type Provider,
  type WoundType,
} from "../../api/Orders/orderType";
import type { OrderData, SelectedOrderProduct } from "./types/orderTypes";
import {
  selectRolePermissionsList,
  selectUserDetail,
} from "../../redux/slice/UserSlice";
import PageHeader from "../../shared-components/PageHeader";
import CommonSnackBar from "../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../shared-components/snackbar/SnackState";
import PatientInsuranceStep from "./steps/PatientInsuranceStep";
import ClinicalValidationStep, {
  type ClinicalValidationStepRef,
} from "./steps/ClinicalValidationStep";
import ProductStep, { type ProductStepRef } from "./steps/ProductStep";
import IVRFormStep from "./steps/IVRFormStep";
import ReviewStep from "./steps/ReviewStep";
import {
  GetBodyRegionByWhiteLabel,
  GetClinicalFieldList,
  getFacilitiesByProvider,
  GetICDPrimaryCodeListByWoundType,
  GetICDSecondaryCodeListByWoundType,
  GetInsuranceList,
  GetOrderDetailByGuid,
  GetProductListByProviderId,
  getProviders,
  GetWoundTypeByWhiteLabel,
  validateReorderByGuid,
} from "../../api/Orders/orderService";
import { IconX } from "@tabler/icons-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { clearIndexedDB } from "../../utils/authProvider";
import { formatMessage, isTrue } from "../../utils/formatters";

const steps = [
  "Patient & Insurance",
  "Clinical Validation",
  "Select Products",
  "Complete IVR Form",
  "Review & Confirm",
];

const CustomConnector = styled(StepConnector)(({ theme }) => ({
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.grey[300],
    borderRadius: 1,
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    backgroundColor: theme.palette.primary.main,
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    backgroundColor: theme.palette.primary.main,
  },
}));

const CreateOrderWithIndexDB: React.FC = () => {
  type StepIndex = 0 | 1 | 2 | 3 | 4;
  const location = useLocation();
  const methods = useForm<OrderData>({
    defaultValues: formDefaultValues,
    mode: "onChange",
  });
  type OrderMode = "CREATE" | "RE-ORDER";

  const { orderGuid } = useParams();
  const orderMode: OrderMode = orderGuid ? RE_ORDER : "CREATE";
  const visibleSteps =
    orderMode === RE_ORDER
      ? steps
          .filter((s) => s !== "Complete IVR Form")
          .map((s) => (s === "Review & Confirm" ? "Order Form Management" : s))
      : steps;
  const openedViaNavigate = location.state?.fromNavigation === true;
  const { getValues, setValue, reset, trigger, watch } = methods;
  const [activeStep, setActiveStep] = useState<StepIndex>(0);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [isDropdownReady, setIsDropdownReady] = useState(false);
  const [isDropDownApiCalled, setIsDropDownApiCalled] = useState(false);
  const [isIndexDbClearPopup, setIsIndexDbClearPopup] = useState(false);
  const navigate = useNavigate();
  const userDetail = useSelector(selectUserDetail);
  const roleRightsPermissions = useSelector(selectRolePermissionsList);
  const role = userDetail?.roleName;
  const whiteLabelGuid = userDetail?.whiteLabelGuid;
  const [selectedProduct, setSelectedProduct] = useState<
    SelectedOrderProduct[] | null
  >(null);
  const productStepRef = useRef<ProductStepRef>(null);
  const clinicalStepRef = useRef<ClinicalValidationStepRef>(null);

  const [providers, setProviders] = useState<Provider[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [woundTypes, setWoundTypes] = useState<WoundType[]>([]);
  const [bodyRegions, setBodyRegions] = useState<BodyRegion[]>([]);
  const [lateralityList, setLateralityList] = useState<ClinicalField[]>([]);
  const [stageList, setStageList] = useState<ClinicalField[]>([]);
  const [encounterTypeList, setEncounterTypeList] = useState<ClinicalField[]>(
    []
  );
  const [conditionalFieldList, setConditionalFieldList] = useState<
    ClinicalField[]
  >([]);
  const [icd10PrimaryList, setIcd10PrimaryList] = useState<ICD10Code[]>([]);
  const [icd10SecondaryList, setIcd10SecondaryList] = useState<ICD10Code[]>([]);
  const [openLimitDialog, setOpenLimitDialog] = useState(false);
  const [snack, closeSnack, showSnackbar] = useSnackState();

  // IndexedDB helper
  const getDB = async () =>
    openDB("OrderDB", 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("orders")) {
          db.createObjectStore("orders", {
            keyPath: "id",
            autoIncrement: true,
          });
        }
      },
    });

  // Remove empty fields recursively
  const removeEmpty = (obj: any): any => {
    if (
      obj === null ||
      obj === undefined ||
      obj === "" ||
      (typeof obj === "number" && isNaN(obj))
    ) {
      return undefined;
    }

    // ARRAY FIXED
    if (Array.isArray(obj)) {
      const cleaned = obj
        .map((item) => {
          const cleanedItem = removeEmpty(item);
          return cleanedItem === undefined ? item : cleanedItem; // keep empty file objects
        })
        .filter((item) => item !== undefined && item !== null);

      return cleaned.length ? cleaned : undefined;
    }

    // OBJECT
    if (typeof obj === "object") {
      const cleanedObj: Record<string, any> = {};
      Object.entries(obj).forEach(([key, value]) => {
        if (/^qty_\d+$/.test(key)) return "";
        if (/^size_\d+$/.test(key)) return "";
        const cleanedValue = removeEmpty(value);
        if (cleanedValue !== undefined) cleanedObj[key] = cleanedValue;
      });

      return Object.keys(cleanedObj).length ? cleanedObj : undefined;
    }

    return obj;
  };

  const saveToIndexedDB = async (data: OrderData) => {
    if (orderMode === RE_ORDER) return;
    const db = await getDB();
    // STEP 2: REMOVE EMPTY FIELDS
    const cleanedData = removeEmpty(data);
    const { insuranceDoc, ...patientWithoutInsurance } = cleanedData.patient;

    // Encrypt patient excluding insuranceDoc
    const encryptedPatient = encryptFields(patientWithoutInsurance);

    // Merge insuranceDoc back without encryption
    const finalPatient = {
      ...encryptedPatient,
      insuranceDoc: data.patient.insuranceDoc, // attach unencrypted insuranceDoc
    };

    const encryptedData = {
      ...cleanedData,
      ivr: data.ivr,
      patient: finalPatient,
      wound: encryptFields(cleanedData.wound),
      cart: encryptFields(cleanedData.cart ?? {}),
    };

    if (savedId) await db.put("orders", { ...encryptedData, id: savedId });
    else {
      const newId = await db.add("orders", encryptedData);
      setSavedId(newId as number);
    }
  };

  const wipeConditionalFieldsInDB = async () => {
    if (!savedId) return;
    const db = await getDB();
    const record = await db.get("orders", savedId);
    if (!record?.wound) return;

    ORDER_WOUND_TYPE_CONDITIONAL_FIELDS.forEach(
      (f) => delete record.wound[f.name]
    );
    await db.put("orders", record);
  };

  useEffect(() => {
    if (openedViaNavigate) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [openedViaNavigate, navigate, location.pathname]);

  const isFieldDisabled = (fieldName: string) => {
    if (orderMode !== RE_ORDER) return false;
    return EDIT_DISABLED_FIELDS.includes(fieldName);
  };
  const loadDataFromIndexedDB = async () => {
    if (orderMode === RE_ORDER) return;
    try {
      const db = await getDB();
      const allOrders = await db.getAll("orders");
      if (allOrders.length) {
        const latest = allOrders[allOrders.length - 1];
        const decrypted: OrderData = {
          ...latest,
          patient: {
            ...decryptFields(latest.patient),
            insuranceDoc: latest.patient.insuranceDoc,
          },
          wound: decryptFields(latest.wound),
          cart: decryptFields(latest.cart),
        };
        reset(decrypted);
        setSavedId(latest.id);
      }
    } catch (error) {
      console.error("Dropdown load error:", error);
    }
  };
  const loadDropdownData = async () => {
    try {
      const [
        providerRes,
        insuranceRes,
        woundTypeRes,
        bodyRegionRes,
        lateralityRes,
        encounterRes,
      ] = await Promise.all([
        getProviders(whiteLabelGuid, userDetail.roleName),
        GetInsuranceList(whiteLabelGuid),
        GetWoundTypeByWhiteLabel(whiteLabelGuid),
        GetBodyRegionByWhiteLabel(whiteLabelGuid),
        GetClinicalFieldList(whiteLabelGuid, "Laterality"),
        GetClinicalFieldList(whiteLabelGuid, "Encounter"),
      ]);

      if (String(providerRes.status) === dataConstant.APIStatus.Success) {
        setProviders(providerRes?.data ?? []);
      } else {
        showSnackbar(
          providerRes?.message || "Failed to load providers",
          "error"
        );
      }
      if (String(insuranceRes.status) === dataConstant.APIStatus.Success) {
        setInsurances(insuranceRes?.data ?? []);
      } else {
        showSnackbar(
          insuranceRes?.message || "Failed to load insurances",
          "error"
        );
      }
      if (String(woundTypeRes.status) === dataConstant.APIStatus.Success) {
        setWoundTypes(woundTypeRes?.data ?? []);
      } else {
        showSnackbar(
          woundTypeRes?.message || "Failed to load wound types",
          "error"
        );
      }
      if (String(bodyRegionRes.status) === dataConstant.APIStatus.Success) {
        setBodyRegions(bodyRegionRes?.data ?? []);
      } else {
        showSnackbar(
          bodyRegionRes?.message || "Failed to load body regions",
          "error"
        );
      }
      if (String(lateralityRes.status) === dataConstant.APIStatus.Success) {
        setLateralityList(lateralityRes?.data ?? []);
      } else {
        showSnackbar(
          lateralityRes?.message || "Failed to load laterality list",
          "error"
        );
      }
      if (String(encounterRes.status) === dataConstant.APIStatus.Success) {
        setEncounterTypeList(encounterRes?.data ?? []);
      } else {
        showSnackbar(
          encounterRes?.message || "Failed to load encounter types",
          "error"
        );
      }

      if (role === dataConstant.roles.HealthcareProvider) {
        setValue(
          "patient.providerInfo.providerId",
          providerRes?.data?.[0]?.unqGUID ?? ""
        );
      }
      setIsDropDownApiCalled(true);
      try {
        if (getValues("patient.providerInfo.providerId")) {
          const productRes = await GetProductListByProviderId(
            getValues("patient.providerInfo.providerId")
          );
          if (String(productRes.status) === dataConstant.APIStatus.Success) {
            setProducts(productRes?.data ?? []);
          } else {
            showSnackbar(
              productRes?.message || "Failed to load product details",
              "error"
            );
          }
        }
      } catch {
        setProducts([]);
      }
      if (openedViaNavigate) {
        const db = await getDB();
        const allOrders = await db.getAll("orders");
        if (allOrders.length) {
          setIsIndexDbClearPopup(true);
        }
      } else {
        await loadDataFromIndexedDB();
      }
    } catch (error) {
      console.error("Dropdown load error:", error);
    } finally {
      setIsDropdownReady(true);
    }
  };
  const loadOrderFromApi = async (guid: string) => {
    try {
      trackPromise(
        GetOrderDetailByGuid(guid)
          .then((res: any) => {
            if (!res?.data) {
              showSnackbar("Order data not found", "error");
            }
            const data = res.data;
            setSelectedProduct(data.selectedProductDetails);
            const normalizedData = {
              ...data,
              ivr: {
                clinicalDocs: [],
                demographicDocs: [],
                ivrFormPdf: [],
              },
              patient: {
                ...data.patient,
                insuranceDoc: [],
                patient: {
                  ...data.patient.patient,
                  gender: data.patient.patient?.gender
                    ? data.patient.patient.gender.toLowerCase()
                    : "",
                },
                primaryInsurance: {
                  ...data.patient.primaryInsurance,
                  subscriber: isTrue(
                    data?.patient?.primaryInsurance?.subscriber
                  ),
                },
                ...(isTrue(
                  data?.patient?.primaryInsurance?.hasSecondaryInsurance
                ) && {
                  secondaryInsurance: {
                    ...data.patient.secondaryInsurance,
                    subscriber: isTrue(
                      data?.patient?.secondaryInsurance?.subscriber
                    ),
                  },
                }),
              },
              wound: {
                ...data.wound,
                wound: {
                  ...data?.wound?.wound,
                  depth:
                    data?.wound?.wound?.depth === 0 ||
                    data?.wound?.wound?.depth === "0" ||
                    data?.wound?.wound?.depth === 0.0 ||
                    data?.wound?.wound?.depth === "0.0"
                      ? ""
                      : data?.wound?.wound?.depth ?? "",
                },
              },
            };

            reset(normalizedData);
            setSavedId(null);
          })
          .catch((error: any) => {
            const status = error?.response?.status ?? error?.status;

            let message = "Failed to fetch order details";

            if (status === 404) {
              message = "Order not found";
            } else if (status === 400) {
              message = "Invalid request. Data not found.";
            } else if (status >= 500) {
              message = "Server error while fetching order";
            }

            showSnackbar(message, "error");

            navigate("/orders", {
              state: {
                error: message,
                status,
              },
            });
          })
      );
    } catch {
      showSnackbar("Failed to load order", "error");
    } finally {
      setIsDropdownReady(true);
    }
  };

  useEffect(() => {
    if (orderMode === RE_ORDER) {
      trackPromise(loadDropdownData());
      trackPromise(
        validateReorderByGuid(orderGuid!).then((res) => {
          if (
            res.status === dataConstant.APIStatus.Success &&
            res.data === true
          ) {
            loadOrderFromApi(orderGuid!);
          } else {
            navigate("/orders", {
              state: {
                error: res.message,
              },
            });
          }
        })
      );
    } else {
      trackPromise(loadDropdownData());
    }
  }, [orderMode]);

  const loadFacilityBasedOnProvider = async (providerId: string) => {
    if (providerId === "") return;
    const prevProviderId = getValues("patient.providerInfo.providerId");
    if (prevProviderId != providerId) {
      setValue("patient.providerInfo.facilityId", "");
    }
    setValue("patient.providerInfo.providerId", providerId ?? "");
    await trackPromise(
      (async () => {
        const facilitiesRes = await getFacilitiesByProvider(providerId);
        if (String(facilitiesRes.status) === dataConstant.APIStatus.Success) {
          setFacilities(facilitiesRes?.data ?? []);
        } else {
          showSnackbar(
            facilitiesRes?.message || "Failed to load facility details",
            "error"
          );
        }

        const productRes = await GetProductListByProviderId(providerId);
        if (String(productRes.status) === dataConstant.APIStatus.Success) {
          setProducts(productRes?.data ?? []);
        } else {
          showSnackbar(
            productRes?.message || "Failed to load product details",
            "error"
          );
        }
      })()
    );
  };

  const loadWoundTypeData = async (typeId: number | null) => {
    const prevTypeId = Number(getValues("wound.wound.type")) || null;
    setValue("wound.wound.type", typeId === 0 ? null : typeId, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

    if (!typeId || !whiteLabelGuid) {
      setConditionalFieldList([]);
      setIcd10PrimaryList([]);
      setIcd10SecondaryList([]);
      return;
    }

    // const prevTypeId = Number(getValues()?.wound?.wound?.type) || null;
    if (prevTypeId !== typeId) {
      CONDITIONAL_WOUND_FIELDS.forEach((field) =>
        setValue(`wound.wound.${field}` as any, null)
      );
      await wipeConditionalFieldsInDB();
    }

    const selectedWound = woundTypes.find((w) => w.id === Number(typeId));
    const matchedRule = ORDER_WOUND_TYPE_CONDITIONAL_FIELDS.find(
      (item) => item.value === selectedWound?.name
    );

    if (!selectedWound) {
      setConditionalFieldList([]);
      setIcd10PrimaryList([]);
      setIcd10SecondaryList([]);
      return;
    }
    await trackPromise(
      (async () => {
        try {
          const [conditionalRes, icdPrimaryRes, icdSecondaryRes, stageRes] =
            await Promise.all([
              matchedRule
                ? GetClinicalFieldList(
                    whiteLabelGuid,
                    matchedRule.name,
                    selectedWound.unqGUID
                  )
                : Promise.resolve({ data: [] }),
              GetICDPrimaryCodeListByWoundType(
                whiteLabelGuid,
                selectedWound.unqGUID
              ),
              GetICDSecondaryCodeListByWoundType(
                whiteLabelGuid,
                selectedWound.unqGUID
              ),
              GetClinicalFieldList(
                whiteLabelGuid,
                "Severity",
                selectedWound.unqGUID
              ),
            ]);

          setConditionalFieldList(conditionalRes?.data ?? []);
          setIcd10PrimaryList(icdPrimaryRes?.data ?? []);
          setIcd10SecondaryList(icdSecondaryRes?.data ?? []);
          setStageList(stageRes?.data ?? []);
        } catch (error) {
          console.error("loadWoundTypeData error:", error);
          setConditionalFieldList([]);
          setIcd10PrimaryList([]);
          setIcd10SecondaryList([]);
        }
      })()
    );
  };
  const woundTypeId = watch("wound.wound.type");
  const providerTypeId = watch("patient.providerInfo.providerId");
  useEffect(() => {
    const type = Number(woundTypeId ?? null);
    if (woundTypes.length) loadWoundTypeData(type);
  }, [getValues()?.wound?.wound?.type, isDropDownApiCalled]);
  useEffect(() => {
    const type = String(providerTypeId ?? null);
    if (providers.length) loadFacilityBasedOnProvider(type);
  }, [getValues()?.patient?.providerInfo?.providerId, isDropDownApiCalled]);

  const formValues = methods.watch();
  const handleNext = async () => {
    if (activeStep === 1) {
      if (clinicalStepRef.current?.checkApplicationLimit()) {
        setOpenLimitDialog(true);
        return; // stop navigation
      }
    }
    if (activeStep === 2) {
      // No products?
      if (
        !formValues.cart ||
        (typeof formValues.cart === "object" &&
          Object.keys(formValues.cart).length === 0)
      ) {
        showSnackbar(
          "Please select at least one product and add it to the cart.",
          "error"
        );
        return;
      }
    }

    const dynamicFields = productStepRef.current?.getDynamicFields?.() ?? [];
    const fieldsToValidate = Object.keys(formValues).filter(
      (f) => !dynamicFields.includes(f)
    );

    // Run validation
    const isValid = await trigger(fieldsToValidate as any);

    if (!isValid) {
      // Auto-scroll to first error
      scrollToFirstError();
      return;
    }

    await saveToIndexedDB(formValues);
    setActiveStep((prev) => (prev < 4 ? ((prev + 1) as StepIndex) : prev));
  };
  const scrollToFirstError = () => {
    setTimeout(() => {
      const errorField = document.querySelector(
        ".Mui-error, [aria-invalid='true']"
      ) as HTMLElement | null;

      if (errorField) {
        errorField.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }, 50);
  };

  const goToStep = async (targetStep: StepIndex) => {
    const formValues = getValues();
    if (targetStep > activeStep) {
      for (let step = activeStep; step < targetStep; step++) {
        setActiveStep(step);
        await new Promise((res) => setTimeout(res, 50));
        // ---------------- Step-based custom validation ----------------
        if (step === 1) {
          if (clinicalStepRef.current?.checkApplicationLimit()) {
            setOpenLimitDialog(true);
            return; // stop here on step 2
          }
        }

        if (step === 2) {
          if (
            !formValues.cart ||
            (typeof formValues.cart === "object" &&
              Object.keys(formValues.cart).length === 0)
          ) {
            showSnackbar(
              "Please select at least one product and add it to the cart.",
              "error"
            );
            return; // stop here on step 3
          }
        }

        // ---------------- Field validation ----------------
        const dynamicFields =
          productStepRef.current?.getDynamicFields?.() ?? [];

        const fieldsToValidate = Object.keys(formValues).filter(
          (f) => !dynamicFields.includes(f)
        );

        const isValid = await trigger(fieldsToValidate as any);

        if (!isValid) {
          scrollToFirstError();
          return; // stop on the invalid step
        }
      }
    }

    // If all validations passed → go to target
    setActiveStep(targetStep);
  };

  const handleBack = () =>
    setActiveStep((prev) => (prev > 0 ? ((prev - 1) as StepIndex) : prev));

  const stepComponents = [
    <PatientInsuranceStep
      key="patient"
      user={userDetail}
      providers={providers}
      facilities={facilities}
      insurances={insurances}
      loadFacilityBasedOnProvider={loadFacilityBasedOnProvider}
      isFieldDisabled={isFieldDisabled}
      orderMode={orderMode}
      orderGuid={orderGuid || ""}
    />,
    <ClinicalValidationStep
      key="clinical"
      ref={clinicalStepRef}
      user={userDetail}
      loadWoundTypeData={loadWoundTypeData}
      formContext={formValues}
      woundTypes={woundTypes}
      bodyRegions={bodyRegions}
      lateralityList={lateralityList}
      stageList={stageList}
      encounterTypeList={encounterTypeList}
      conditionalFieldList={conditionalFieldList}
      icd10PrimaryList={icd10PrimaryList}
      icd10SecondaryList={icd10SecondaryList}
      matchedRule={ORDER_WOUND_TYPE_CONDITIONAL_FIELDS.find(
        (item) =>
          item.value ===
          woundTypes.find(
            (w) => w.id === Number(getValues()?.wound?.wound?.type)
          )?.name
      )}
      isFieldDisabled={isFieldDisabled}
    />,
    <ProductStep
      key="products"
      ref={productStepRef}
      user={userDetail}
      products={
        selectedProduct !== null && products.length > 0
          ? products.filter((x) => x.unqGUID === selectedProduct[0]?.unqGUID)
          : products
      }
      roleRightsPermissions={roleRightsPermissions}
    />,
    ...(orderMode !== RE_ORDER
      ? [
          <IVRFormStep
            key="ivr"
            providers={providers}
            facilities={facilities}
            insurance={insurances}
            woundTypes={woundTypes}
            icd10PrimaryList={icd10PrimaryList}
            icd10SecondaryList={icd10SecondaryList}
            roleRightsPermissions={roleRightsPermissions}
            lateralityList={lateralityList}
            bodyRegions={bodyRegions}
            orderGuid={orderGuid || ""}
          />,
        ]
      : []),
    // <ReviewStep key="review"   ,/>,
    <ReviewStep
      key="review"
      userDetails={userDetail}
      providers={providers}
      facilities={facilities}
      insurance={insurances}
      woundTypes={woundTypes}
      bodyRegions={bodyRegions}
      lateralityList={lateralityList}
      stageList={stageList}
      encounterTypeList={encounterTypeList}
      conditionalFieldList={conditionalFieldList}
      icd10PrimaryList={icd10PrimaryList}
      icd10SecondaryList={icd10SecondaryList}
      matchedRule={ORDER_WOUND_TYPE_CONDITIONAL_FIELDS.find(
        (item) =>
          item.value ===
          woundTypes.find(
            (w) => w.id === Number(getValues()?.wound?.wound?.type)
          )?.name
      )}
      roleRightsPermissions={roleRightsPermissions}
      saveToIndexedDB={saveToIndexedDB}
      orderMode={orderMode}
      orderGuid={orderGuid || ""}
    />,
  ];
  return (
    <>
      <PageHeader
        title="Create New Order"
        subtitle={
          <Typography
            sx={{ opacity: 0.7 }}
            variant="body1"
            color="secondary.main"
          >
            {formatMessage(ORDER_MESSAGES.CREATE_ORDER_SUBTITLE, {
              steps: visibleSteps.length,
            })}
          </Typography>
        }
        backPath="/orders"
      />

      <Stepper
        activeStep={activeStep}
        alternativeLabel
        connector={<CustomConnector />}
        sx={{ px: { xs: 1, lg: 16 }, overflow: "auto" }}
      >
        {visibleSteps.map((label, index) => (
          <Step key={label}>
            <StepLabel
              onClick={() => goToStep(index as StepIndex)}
              sx={{ cursor: "pointer" }}
            >
              <Typography
                variant="caption"
                display="block"
                color="primary"
                textTransform="uppercase"
              >
                Step {index + 1}
              </Typography>

              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      <FormProvider {...methods}>
        <Stack component="form" flex="1 1 0" overflow="auto">
          {isDropdownReady && (
            <>
              {stepComponents[activeStep]}

              <Stack direction="row" justifyContent="space-between" mt={3}>
                <Button
                  disabled={activeStep === 0}
                  variant="outlined"
                  onClick={handleBack}
                >
                  Prev
                </Button>
                {activeStep < visibleSteps.length - 1 && (
                  <Button variant="contained" onClick={handleNext}>
                    Next
                  </Button>
                )}
              </Stack>
            </>
          )}
        </Stack>
        <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      </FormProvider>
      <Dialog
        open={openLimitDialog}
        onClose={(event, reason) => {
          if (reason === "backdropClick") return; // Prevent closing on outside click
          setOpenLimitDialog(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          Application Limit Reached
          <IconButton onClick={() => setOpenLimitDialog(false)}>
            <IconX color="var(--primary-main)" size={24} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <DialogContentText
            sx={{
              textAlign: "center",
              fontSize: "0.95rem",
            }}
          >
            There is a limit of 8 applications within a 12 week period. This
            order requires additional consultation.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center" }}>
          <Button
            variant="contained"
            onClick={() => navigate("/help-support")}
            sx={{ textTransform: "none", borderRadius: 2, px: 3 }}
          >
            Contact Support
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={isIndexDbClearPopup} maxWidth="xs" fullWidth>
        <DialogTitle>Pending Order Found</DialogTitle>

        <DialogContent sx={{ textAlign: "center" }}>
          You have a pending order that was not completed. Would you like to
          continue with it or create a new order?
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center" }}>
          <Button
            onClick={async () => {
              await clearIndexedDB();
              setIsIndexDbClearPopup(false);
            }}
            variant="contained"
            color="primary"
          >
            Create New Order
          </Button>
          <Button
            onClick={() => {
              loadDataFromIndexedDB();
              setIsIndexDbClearPopup(false);
            }}
            color="secondary"
            variant="outlined"
          >
            Continue Order
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CreateOrderWithIndexDB;
