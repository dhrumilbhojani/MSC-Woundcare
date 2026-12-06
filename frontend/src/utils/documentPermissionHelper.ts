import dataConstant from "../constants/dataConstants";

export function canDeleteDocument(
  currentUserRole: string,
  uploaderRole: string
): boolean {  
  if (
    currentUserRole === dataConstant.roles.admin ||
    currentUserRole === dataConstant.roles.orderAdmin
  ) {
    return true;
  }
  if (
    currentUserRole === dataConstant.roles.HealthcareProvider ||
    currentUserRole === dataConstant.roles.OfficeManager
  ) {
    return (
      uploaderRole === dataConstant.roles.HealthcareProvider ||
      uploaderRole === dataConstant.roles.OfficeManager
    );
  }

  return false;
}
