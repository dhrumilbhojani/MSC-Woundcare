import type { OrderData } from "../types/orderTypes";

export const formDefaultValues: OrderData = {
  patient: {
    providerInfo: {
      providerId: "",
      facilityId: "",
    },
    patient: {
      firstName: "",
      lastName: "",
      dob: "",
      gender: "",
      address: "",
      phone: "",
      email: "",
    },

    insuranceDoc: [],
    serviceInfo: {
      expectedServiceDate: "",
      shippingSpeed: "",
      deliveryDate: "",
    },

    primaryInsurance: {
      subscriber: true,
      insuranceId: null,
      memberId: "",
      payerPhone: "",
      subscriberName: "",
      relationshipToPatient: "",
      subscriberPhone: "",
      planType: "",
      physicianStatus: "",
      hasSecondaryInsurance: false,
    },

    secondaryInsurance: {
      subscriber: true, // Default YES
      insuranceId: null,
      memberId: "",
      payerPhone: "",
      subscriberName: "",
      relationshipToPatient: "",
      subscriberPhone: "",
      planType: "", // Default empty
      physicianStatus: "", // Default empty
    },
  },

  ivr: {
    clinicalDocs: [],
    demographicDocs: [],
    ivrFormPdf: [],
    orderFormPdf: [],
  },

  wound: {
    wound: {
      type: null,
      bodyRegion: null,
      regionGroup: "",
      laterality: null,
      stage: null,
      encounterType: null,
      mechanism: null,
      complicationType: null,
      venous: null,
      diabetesType: null,

      length: null,
      width: null,
      depth: null,
      area: null,

      cptCodes: {
        cpt_1: false,
        cpt_2: false,
        cpt_3: false,
        cpt_4: false,
        cpt_5: false,
        cpt_6: false,
        cpt_7: false,
        cpt_8: false,
        additional: "",
      },

      icd10Primary: null,
      icd10Secondary: null,
      dateOfDiagnosis: "",
    },

    therapy: {
      startDate: "",
      endDate: "",
      confirmConservativeTherapy: false,
      confirmNpwtTherapy: false,
      confirmAdjunctiveTherapy: false,
    },

    applicationHistory: {
      firstApplicationDate: "",
      applicationNumber: null,
    },

    facility: {
      placeOfService: "11",
      medicarePartBAuthorized: false,
      medicareDaysInFacility: null,
      hospicePatientInHospice: false,
      hospiceFamilyConsent: false,
      hospiceClinicallyNecessary: false,
      medicarePartAStay: false,
      postOpGlobalPeriod: false,
      previousSurgeryCpt: "",
      previousSurgeryDate: "",
    },
  },

  cart: [],
};
