// documents.utils.ts

import { useSelector } from "react-redux";
import { selectUserDetail } from "../../redux/slice/UserSlice";

export interface DocumentRow {
  name: string;
  type: string;
  uploadedOn: string;
  uploadedBy: string;
  file?: File; // local uploaded file
  url?: string; // API document link
  raw?: any; // original input
  documentType?: string;
}

// Convert any input into DocumentRow[]
export const normalizeDocuments = (docs: any): DocumentRow[] => {
  if (!docs) return [];
  const userDetail = useSelector(selectUserDetail);
  // -----------------------------
  // CASE 1: FileList or object {0:File,1:File,...}
  // -----------------------------
  if (typeof docs === "object" && !Array.isArray(docs)) {
    const values = Object.values(docs);

    // If it looks like File objects
    if (values?.length && (values[0] instanceof File || (values[0] as any)?.name)) {
      return values.map((file: any) => ({
        name: file.name,
        type: file.type || "application/octet-stream",
        uploadedBy: userDetail?.firstName,
        uploadedOn: new Date().toISOString(),
        file,
        raw: file,
        documentType: file.documentType,
      }));
    }
  }

  // -----------------------------
  // CASE 2: Already an array (API or local objects)
  // -----------------------------
  if (Array.isArray(docs)) {
    return docs.map((doc: any) => ({
      name: doc.name,
      type: doc.type || doc.fileType || "unknown",
      uploadedBy: doc.uploadedBy || "System",
      uploadedOn: doc.uploadedOn || new Date().toISOString(),
      url: doc.url,
      file: doc.file || doc.fileRef,
      raw: doc,
      documentType: doc.documentType,
    }));
  }

  return [];
};
