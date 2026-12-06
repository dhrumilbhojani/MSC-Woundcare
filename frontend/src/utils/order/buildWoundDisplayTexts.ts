import type { Insurance } from "../../api/Orders/orderType";
import type { WoundInfo } from "../../main/Orders/types/orderTypes";
import { findWoundTextById } from "../formatters";

export const buildOrderDisplayTexts = ({
  wound,
  props,
  formData,
}: {
  wound: any;
  props: any;
  formData: any;
}) => {
  const w = wound?.wound;

  const woundTypeText = findWoundTextById(
    props.woundTypes,
    Number(w?.type),
    "name"
  );

  const bodyRegionText = findWoundTextById(
    props.bodyRegions,
    Number(w?.bodyRegion),
    "region"
  );

  const lateralityText = findWoundTextById(
    props.lateralityList,
    Number(w?.laterality),
    "valueDesc"
  );

  const stageText = findWoundTextById(
    props.stageList,
    Number(w?.stage),
    "valueDesc"
  );

  const encounterTypeText = findWoundTextById(
    props.encounterTypeList,
    Number(w?.encounterType),
    "valueDesc"
  );

  const conditionalText = props.matchedRule
    ? w?.[`${props.matchedRule.name}Text` as keyof WoundInfo] ??
      findWoundTextById(
        props.conditionalFieldList,
        Number(w?.[props.matchedRule.name]),
        "valueDesc"
      )
    : "";

  const getIcdText = (id: any, list: any[]) => {
    const num = Number(id);
    if (!Number.isFinite(num) || num <= 0) return "-";
    const match = list?.find((i) => i.id === num);
    return match ? `${match.name} - ${match.label}` : "-";
  };

  const icd10PrimaryText = getIcdText(w?.icd10Primary, props.icd10PrimaryList);

  const icd10SecondaryText = getIcdText(
    w?.icd10Secondary,
    props.icd10SecondaryList
  );

  const primaryInsuranceName =
    props.insurance.find(
      (i: Insurance) =>
        i.id === Number(formData?.patient?.primaryInsurance?.insuranceId)
    )?.name ?? "";

  const secondaryInsuranceName =
    props.insurance.find(
      (i: Insurance) =>
        i.id === Number(formData?.patient?.secondaryInsurance?.insuranceId)
    )?.name ?? "";

  return {
    woundTypeText,
    bodyRegionText,
    lateralityText,
    stageText,
    encounterTypeText,
    conditionalText,
    icd10PrimaryText,
    icd10SecondaryText,
    primaryInsuranceName,
    secondaryInsuranceName,
  };
};
