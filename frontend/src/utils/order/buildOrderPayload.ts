import {
  CONDITIONAL_WOUND_FIELDS,
  RE_ORDER,
} from "../../constants/orderConstants";
import { formatToDateOnly, getWoundDuration, isTrue } from "../formatters";

export const buildOrderPayload = ({
  formData,
  props,
  comment,
  buildOrderItems,
  dataConstant,
  woundText,
}: any) => {
  const patient = formData?.patient?.patient ?? {};
  const serviceInfo = formData?.patient?.serviceInfo;
  const wound = formData?.wound?.wound;
  const therapy = formData?.wound?.therapy;
  const facility = formData?.wound?.facility;
  const applicationHistory = formData?.wound?.applicationHistory;
  const icd10Primary = wound?.icd10Primary ?? "";
  const icd10Secondary = wound?.icd10Secondary ?? "";
  return {
    ...(props.orderMode === RE_ORDER && {
      episodeId: formData?.episodeId,
      UnqGUID: props.orderGuid,
    }),

    providerId: formData?.patient?.providerInfo?.providerId,
    facilityId: formData?.patient?.providerInfo?.facilityId,
    whiteLabelId: props.userDetails?.whiteLabelGuid,

    patientFirstName: patient.firstName ?? "",
    patientLastName: patient.lastName ?? "",
    patientGender: patient.gender ?? "",
    patientAddress: patient.address ?? "",
    patientPhone: patient.phone ?? "",
    patientEmail: patient.email ?? "",
    patientDOB: formatToDateOnly(patient.dob) ?? "",

    DeliveryDate:
      serviceInfo?.shippingSpeed === dataConstant.deliveryDateValue
        ? serviceInfo?.deliveryDate?.trim()
          ? formatToDateOnly(serviceInfo.deliveryDate)
          : null
        : serviceInfo?.expectedDeliveryDate?.trim()
        ? formatToDateOnly(serviceInfo.expectedDeliveryDate)
        : null,

    serviceDate: formatToDateOnly(serviceInfo?.expectedServiceDate),
    shippingSpeed: serviceInfo?.shippingSpeed,

    loggedInUserGuid: props.userDetails?.inviteUserGuid,
    orderProductItems: buildOrderItems(formData?.cart),
    EmailComments: comment,
    file: formData?.patient?.insuranceDoc ?? [],

    therapy: {
      confirmConservativeTherapy: String(therapy?.confirmConservativeTherapy),
      confirmNpwtTherapy: String(therapy?.confirmNpwtTherapy),
      confirmAdjunctiveTherapy: String(therapy?.confirmAdjunctiveTherapy),
      startDate: formatToDateOnly(therapy?.startDate) ?? "",
      endDate: formatToDateOnly(therapy?.endDate) ?? "",
    },

    FacilityInfo: {
      placeOfService: facility?.placeOfService,
      medicarePartBAuthorized: String(facility?.medicarePartBAuthorized),
      hospiceFamilyConsent: String(facility?.hospiceFamilyConsent),
      hospicePatientInHospice: String(facility?.hospicePatientInHospice),
      hospiceClinicallyNecessary: String(facility?.hospiceClinicallyNecessary),
      medicarePartAStay: String(facility?.medicarePartAStay),
      postOpGlobalPeriod: String(facility?.postOpGlobalPeriod),
      previousSurgeryCpt: facility?.previousSurgeryCpt ?? "",
      previousSurgeryDate:
        formatToDateOnly(facility?.previousSurgeryDate) ?? "",
      medicareDaysInFacility: facility?.medicareDaysInFacility ?? "",
    },

    wound: {
      type: wound?.type,
      woundTypeText: woundText.woundTypeText,
      regionGroup: wound?.regionGroup,
      bodyRegion: wound?.bodyRegion,
      bodyRegionText: woundText.bodyRegionText,
      laterality: wound?.laterality,
      lateralityText: woundText.lateralityText,
      encounterType: wound?.encounterType,
      encounterTypeText: woundText.encounterTypeText,
      woundDuration: getWoundDuration(wound?.dateOfDiagnosis),
      length: wound?.length,
      width: wound?.width,
      depth: wound?.depth,
      area: wound?.area,
      dateOfDiagnosis: formatToDateOnly(wound?.dateOfDiagnosis) ?? "",
      stage: wound?.stage,
      stageText: woundText.stageText,

      icd10Primary,
      icd10Secondary,
      icd10PrimaryText: woundText.icd10PrimaryText,
      icd10SecondaryText: woundText.icd10SecondaryText,

      venous: wound?.venous ?? "",
      diabetesType: wound?.diabetesType ?? "",
      complicationType: wound?.complicationType ?? "",
      mechanism: wound?.mechanism ?? "",

      venousText:
        props.matchedRule?.name === CONDITIONAL_WOUND_FIELDS[2]
          ? woundText.conditionalText
          : "",
      diabetesTypeText:
        props.matchedRule?.name === CONDITIONAL_WOUND_FIELDS[3]
          ? woundText.conditionalText
          : "",
      complicationTypeText:
        props.matchedRule?.name === CONDITIONAL_WOUND_FIELDS[1]
          ? woundText.conditionalText
          : "",
      mechanismText:
        props.matchedRule?.name === CONDITIONAL_WOUND_FIELDS[0]
          ? woundText.conditionalText
          : "",

      cptCodes: {
        cpt_1: String(wound?.cptCodes?.cpt_1),
        cpt_2: String(wound?.cptCodes?.cpt_2),
        cpt_3: String(wound?.cptCodes?.cpt_3),
        cpt_4: String(wound?.cptCodes?.cpt_4),
        cpt_5: String(wound?.cptCodes?.cpt_5),
        cpt_6: String(wound?.cptCodes?.cpt_6),
        cpt_7: String(wound?.cptCodes?.cpt_7),
        cpt_8: String(wound?.cptCodes?.cpt_8),
        additional: wound?.cptCodes?.additional,
      },
    },

    applicationHistory: {
      firstApplicationDate:
        formatToDateOnly(applicationHistory?.firstApplicationDate) ?? "",
      applicationNumber: applicationHistory?.applicationNumber,
    },

    primaryInsurance: {
      insuranceId: formData?.patient?.primaryInsurance?.insuranceId ?? "",
      insuranceText: woundText.primaryInsuranceName ?? "",
      subscriber: String(
        formData?.patient?.primaryInsurance?.subscriber ?? false
      ),
      payerPhone: formData?.patient?.primaryInsurance?.payerPhone ?? "",
      planType: formData?.patient?.primaryInsurance?.planType ?? "",
      memberId: formData?.patient?.primaryInsurance?.memberId ?? "",
      physicianStatus:
        formData?.patient?.primaryInsurance?.physicianStatus ?? "",
      hasSecondaryInsurance: String(
        formData?.patient?.primaryInsurance?.hasSecondaryInsurance ?? false
      ),
      ...(!formData?.patient?.primaryInsurance?.subscriber && {
        subscriberName: formData?.patient?.primaryInsurance?.subscriberName ?? "",
        relationshipToPatient:
          formData?.patient?.primaryInsurance?.relationshipToPatient ?? "",
        subscriberPhone: formData?.patient?.primaryInsurance?.subscriberPhone ?? "",
      }),
    },

    ...(isTrue(formData?.patient?.primaryInsurance?.hasSecondaryInsurance) && {
      secondaryInsurance: {
        insuranceId: formData?.patient?.secondaryInsurance?.insuranceId,
        insuranceText: woundText.secondaryInsuranceName,
        subscriber: String(formData?.patient?.secondaryInsurance?.subscriber),
        payerPhone: formData?.patient?.secondaryInsurance?.payerPhone,
        planType: formData?.patient?.secondaryInsurance?.planType,
        memberId: formData?.patient?.secondaryInsurance?.memberId,
        physicianStatus: formData?.patient?.secondaryInsurance?.physicianStatus,
        ...(!formData?.patient?.secondaryInsurance?.subscriber && {
          subscriberName: formData?.patient?.secondaryInsurance?.subscriberName ?? "",
          relationshipToPatient:
            formData?.patient?.secondaryInsurance?.relationshipToPatient ?? "",
        }),
      },
    }),

    ivr: {
      orderFormPdf: formData?.ivr?.orderFormPdf || [],
    },
  };
};
