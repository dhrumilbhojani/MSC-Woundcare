import CryptoJS from "crypto-js";

const KEY = import.meta.env.VITE_ENCRYPTION_KEY || "";

const encryptValue = (value: any) =>
  CryptoJS.AES.encrypt(String(value), KEY).toString();

const decryptValue = (value: string) => {
  try {
    const bytes = CryptoJS.AES.decrypt(value, KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) return value;
    const lower = decrypted.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;

    return decrypted;
  } catch {
    return value;
  }
};

/* ========================================================
   ENCRYPT (Supports: objects + arrays + primitives)
   ======================================================== */
export const encryptFields = <T>(obj: T): T => {
  if (obj === null || obj === undefined) return obj;

  // 🔹 If ARRAY → encrypt each item
  if (Array.isArray(obj)) {
    return obj.map((item) => encryptFields(item)) as any;
  }

  // 🔹 If OBJECT → encrypt fields
  if (typeof obj === "object") {
    const encrypted: any = {};
    Object.keys(obj as any).forEach((key) => {
      const val = (obj as any)[key];
      encrypted[key] =
        val && typeof val === "object"
          ? encryptFields(val)
          : encryptValue(val ?? "");
    });
    return encrypted as T;
  }

  // 🔹 Primitive → encrypt
  return encryptValue(obj) as any;
};

/* ========================================================
   DECRYPT (Supports: objects + arrays + primitives)
   ======================================================== */
export const decryptFields = <T>(obj: T): T => {
  if (obj === null || obj === undefined) return obj;

  // 🔹 If ARRAY → decrypt each item
  if (Array.isArray(obj)) {
    return obj.map((item) => decryptFields(item)) as any;
  }

  // 🔹 If OBJECT → decrypt values
  if (typeof obj === "object") {
    const decrypted: any = {};
    for (const key in obj as any) {
      const val = (obj as any)[key];
      decrypted[key] =
        val && typeof val === "object" ? decryptFields(val) : decryptValue(val);
    }
    return decrypted as T;
  }

  // 🔹 Primitive → decrypt
  return decryptValue(obj as any) as any;
};
