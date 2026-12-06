import dayjs from "dayjs";
import { findWoundTextById, formatUSCurrency } from "../formatters";
import dataConstant from "../../constants/dataConstants";
import { APPLICATION_CPT_CODES, IVR_NURSING_HOME_DEFAULT_VALUES, ORDER_PLACE_OF_SERVICE } from "../../constants/orderConstants";

export const buildIVRFormPdfData = ({
  formValues,
  props,
  displayValue,
}: any) => {
  const totalCoverage = (formValues?.cart || []).reduce(
    (sum: number, item: any) => {
      const area = Number(item?.size?.area ?? 0);
      const qty = Number(item?.quantity ?? 0);
      return sum + area * qty;
    },
    0
  );

  const patient = formValues?.patient?.patient || {};
  const wound = formValues?.wound?.wound || {};

  const primaryICD = props.icd10PrimaryList?.find(
    (i: any) => i.id === Number(wound?.icd10Primary)
  );

  const secondaryICD = wound?.icd10Secondary
    ? props.icd10SecondaryList?.find(
        (i: any) => i.id === Number(wound?.icd10Secondary)
      )
    : null;

  const provider = props.providers?.find(
    (i: any) => i.unqGUID === formValues?.patient?.providerInfo?.providerId
  );

  const facility = props.facilities?.find(
    (i: any) => i.unqGUID === formValues?.patient?.providerInfo?.facilityId
  );

  const icd10Text = secondaryICD
    ? `${primaryICD?.name ?? ""} - ${primaryICD?.label ?? ""}, ${
        secondaryICD?.name ?? ""
      } - ${secondaryICD?.label ?? ""}`
    : primaryICD
    ? `${primaryICD.name} - ${primaryICD.label}`
    : "-";

    const bodyRegionText = findWoundTextById(
    props.bodyRegions,
    Number(wound?.bodyRegion),
    "region"
  );

  const lateralityText = findWoundTextById(
    props.lateralityList,
    Number(wound?.laterality),
    "valueDesc"
  );

  const woundLocation = [lateralityText, bodyRegionText]
    .filter((v) => v && v !== "-")
    .join(" ");

  return {
    representativeName: displayValue(provider?.salesRep),
    physicianName: displayValue(provider?.name),
    practiceName: displayValue(facility?.name),
    physicianPTAN: displayValue(provider?.physicanPTAN),
    practicePTAN: displayValue(provider?.ptan),
    physicianNPI: displayValue(provider?.physicianNPI),
    practiceNPI: displayValue(provider?.npiNumber),
    taxId: displayValue(provider?.taxID),
    ofcContactName: displayValue(facility?.facilityContactName),
    ofcContactEmail: displayValue(facility?.facilityContactEmail),

    patientName: patient?.firstName
      ? `${patient.firstName} ${patient?.lastName ?? ""}`.trim()
      : "-",
    patientDOB: patient?.dob
      ? dayjs(patient.dob).format(dataConstant.dateFormat.dateFormatUSFormat)
      : "-",

    primaryInsurance:
      formValues?.patient?.primaryInsurance?.subscriber === true ? "Yes" : "No",

    primaryMemberId: formValues?.patient?.primaryInsurance?.memberId ?? "-",

    secondaryInsurance:
      formValues?.patient?.primaryInsurance?.hasSecondaryInsurance === true
        ? "Yes"
        : "No",

    secondaryMemberId: displayValue(
      formValues?.patient?.secondaryInsurance?.memberId
    ),

    copyAttached: formValues?.patient?.insuranceDoc?.length > 0 ? "Yes" : "No",

    placeOfService: displayValue(
      ORDER_PLACE_OF_SERVICE?.find(
        (option) => option.value === formValues?.wound?.facility?.placeOfService
      )?.label
    ),

    nursingHome:
      formValues?.wound?.facility?.placeOfService ===
      IVR_NURSING_HOME_DEFAULT_VALUES
        ? "Yes"
        : "No",
    facilityNumber: displayValue(
      formValues?.wound?.facility?.medicareDaysInFacility
    ),

    postPeriod:
      formValues?.wound?.facility?.postOpGlobalPeriod === "true" ||
      formValues?.wound?.facility?.postOpGlobalPeriod === true
        ? "Yes"
        : "No",

    listCPT: displayValue(formValues?.wound?.facility?.previousSurgeryCpt),

    surgeryDate: formValues?.wound?.facility?.previousSurgeryDate
      ? dayjs(formValues?.wound?.facility?.previousSurgeryDate)?.format(
          dataConstant.dateFormat.dateFormatUSFormat
        )
      : "-",

    procedureDate: formValues?.patient?.serviceInfo?.expectedServiceDate
      ? dayjs(formValues?.patient?.serviceInfo?.expectedServiceDate).format(
          dataConstant.dateFormat.dateFormatUSFormat
        )
      : "-",

    graftRequested: `${formatUSCurrency(totalCoverage.toFixed(2), false)} cm²`,
    woundLocation: displayValue(woundLocation),
    length: displayValue(wound?.length),
    width: displayValue(wound?.width),
    total: displayValue(wound?.area),
    ICD10: displayValue(icd10Text),
    CPT: (() => {
      const cpt = wound?.cptCodes;
      if (!cpt) return "-";

      const selected = APPLICATION_CPT_CODES.filter(
        ({ key }) => cpt[key] === true || String(cpt[key]) === "true"
      ).map(({ code }) => code);

      return selected.length ? selected.join(", ") : "-";
    })(),
    hcpcs: formValues?.cart.length > 0 ? formValues?.cart[0].qCode : "-",
  };
};
