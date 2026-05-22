import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  Timestamp,
  updateDoc,
  deleteField,
} from "firebase/firestore";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "./firebase.js";
import {
  FirestoreError,
  FIRESTORE_ERRORS,
  mapFirebaseError,
  logFirestoreError,
  retryOperation,
} from "./firestoreErrors.js";

async function uploadTemplateToFirestore(
  name,
  pdfBytes,
  size,
  detectedFields,
  userId,
  onProgress
) {
  if (!userId) {
    logFirestoreError(
      new Error("No userId provided"),
      "uploadTemplateToFirestore"
    );
    throw new FirestoreError(
      FIRESTORE_ERRORS.NOT_AUTHENTICATED.code,
      "Please log in to upload templates"
    );
  }
  try {
    // 1. Upload PDF binary to Firebase Storage with progress tracking.
    //    Storage is designed for binary blobs — orders of magnitude faster than
    //    stuffing base64 into a Firestore document.
    const storageRef = ref(
      storage,
      `templates/${userId}/${Date.now()}_${name}`
    );
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, pdfBytes, {
        contentType: "application/pdf",
      });
      task.on(
        "state_changed",
        snapshot => {
          const pct = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          onProgress?.(pct);
        },
        reject,
        resolve
      );
    });

    // 2. Get a permanent download URL.
    const storageUrl = await getDownloadURL(storageRef);

    // 3. Write only lightweight metadata to Firestore (no binary blob).
    const docRef = await retryOperation(
      () =>
        addDoc(collection(db, "templates"), {
          templateId: `template_${Date.now()}`,
          name,
          storageUrl,
          storagePath: storageRef.fullPath,
          size,
          uploadedAt: Timestamp.now(),
          userId,
          detectedFields: detectedFields || [],
        }),
      3,
      1000
    );

    return {
      id: docRef.id,
      name,
      storageUrl,
      storagePath: storageRef.fullPath,
      base64: null,
      uploadedAt: new Date().toLocaleString(),
      size,
      detectedFields: detectedFields || [],
    };
  } catch (error) {
    logFirestoreError(error, "uploadTemplateToFirestore");
    const firestoreError = mapFirebaseError(error);
    throw new FirestoreError(
      FIRESTORE_ERRORS.UPLOAD_FAILED.code,
      FIRESTORE_ERRORS.UPLOAD_FAILED.userMessage,
      firestoreError
    );
  }
}

async function getUserTemplates(userId) {
  if (!userId) {
    logFirestoreError(new Error("No userId provided"), "getUserTemplates");
    throw new FirestoreError(
      FIRESTORE_ERRORS.NOT_AUTHENTICATED.code,
      "Please log in to access your templates"
    );
  }
  try {
    const q = query(collection(db, "templates"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const templates = [];
    const legacyDocs = [];

    querySnapshot.forEach(docSnapshot => {
      const data = docSnapshot.data();
      const hasStorage = !!data.storageUrl;
      const hasBase64 = !!data.pdfBase64;

      templates.push({
        id: docSnapshot.id,
        name: data.name,
        storageUrl: data.storageUrl || null,
        storagePath: data.storagePath || null,
        // Kept for backward-compat so downloads still work until migration finishes.
        base64: !hasStorage && hasBase64 ? data.pdfBase64 : null,
        uploadedAt: data.uploadedAt.toDate().toLocaleString(),
        size: data.size || (hasBase64 ? Math.round(data.pdfBase64.length * 0.75) : 0),
        detectedFields: data.detectedFields || [],
        fieldMappings: data.fieldMappings || {},
      });

      if (hasBase64 && !hasStorage) {
        legacyDocs.push({ id: docSnapshot.id, data });
      }
    });

    // Silently migrate old pdfBase64 documents to Storage in the background.
    // After migration each doc shrinks from MB to ~200 bytes, so the next load is instant.
    if (legacyDocs.length > 0) {
      _migrateOldTemplatesBackground(legacyDocs, userId).catch(console.error);
    }

    return templates;
  } catch (error) {
    logFirestoreError(error, "getUserTemplates");
    const firestoreError = mapFirebaseError(error);
    throw new FirestoreError(
      FIRESTORE_ERRORS.FETCH_FAILED.code,
      FIRESTORE_ERRORS.FETCH_FAILED.userMessage,
      firestoreError
    );
  }
}

async function _migrateOldTemplatesBackground(legacyDocs, userId) {
  for (const { id, data } of legacyDocs) {
    try {
      const base64Raw = data.pdfBase64.split(",")[1] || data.pdfBase64;
      const binary = atob(base64Raw);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const storageRef = ref(
        storage,
        `templates/${userId}/${Date.now()}_${data.name}`
      );
      await new Promise((resolve, reject) => {
        uploadBytesResumable(storageRef, bytes, {
          contentType: "application/pdf",
        }).on("state_changed", null, reject, resolve);
      });
      const storageUrl = await getDownloadURL(storageRef);

      // Replace pdfBase64 with a Storage URL — doc goes from MB to ~200 bytes.
      await updateDoc(doc(db, "templates", id), {
        storageUrl,
        storagePath: storageRef.fullPath,
        size: bytes.length,
        pdfBase64: deleteField(),
      });

      console.info(`[Templates] Auto-migrated "${data.name}" to Firebase Storage`);
    } catch (e) {
      console.warn(`[Templates] Could not auto-migrate "${data.name}":`, e);
    }
  }
}

async function deleteTemplateFromFirestore(templateId, storagePath) {
  try {
    await retryOperation(
      () => deleteDoc(doc(db, "templates", templateId)),
      3,
      1000
    );
    if (storagePath) {
      try {
        await deleteObject(ref(storage, storagePath));
      } catch (e) {
        // Non-fatal: log but don't block the UI.
        console.warn("Could not delete PDF from Storage:", e);
      }
    }
  } catch (error) {
    logFirestoreError(error, "deleteTemplateFromFirestore");
    const firestoreError = mapFirebaseError(error);
    throw new FirestoreError(
      FIRESTORE_ERRORS.DELETE_FAILED.code,
      FIRESTORE_ERRORS.DELETE_FAILED.userMessage,
      firestoreError
    );
  }
}

async function migrateLocalStorageToFirestore(userId) {
  if (!userId) {
    logFirestoreError(
      new Error("No userId provided"),
      "migrateLocalStorageToFirestore"
    );
    throw new FirestoreError(
      FIRESTORE_ERRORS.NOT_AUTHENTICATED.code,
      "Please log in to migrate templates"
    );
  }
  try {
    const stored = localStorage.getItem("invoice_templates");
    if (!stored) return 0;
    const templates = JSON.parse(stored);
    let migratedCount = 0;
    const failedTemplates = [];
    for (const template of templates) {
      try {
        const base64Data = template.base64.split(",")[1] || template.base64;
        const binary = atob(base64Data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        await uploadTemplateToFirestore(
          template.name,
          bytes,
          template.base64.length,
          template.detectedFields || [],
          userId
        );
        migratedCount++;
      } catch (error) {
        logFirestoreError(
          error,
          `migrateLocalStorageToFirestore - template ${template.id}`
        );
        failedTemplates.push(template.name);
      }
    }
    if (failedTemplates.length > 0) {
      console.warn(
        `Failed to migrate ${failedTemplates.length} templates:`,
        failedTemplates
      );
    }
    if (migratedCount > 0) {
      localStorage.removeItem("invoice_templates");
    }
    return migratedCount;
  } catch (error) {
    logFirestoreError(error, "migrateLocalStorageToFirestore");
    const firestoreError = mapFirebaseError(error);
    throw new FirestoreError(
      FIRESTORE_ERRORS.MIGRATION_FAILED.code,
      FIRESTORE_ERRORS.MIGRATION_FAILED.userMessage,
      firestoreError
    );
  }
}

async function updateTemplateMappings(templateId, fieldMappings) {
  try {
    await retryOperation(
      () =>
        updateDoc(doc(db, "templates", templateId), {
          fieldMappings,
        }),
      3,
      1000
    );
  } catch (error) {
    logFirestoreError(error, "updateTemplateMappings");
    const firestoreError = mapFirebaseError(error);
    throw new FirestoreError(
      FIRESTORE_ERRORS.UPDATE_FAILED?.code || "update-failed",
      "Failed to update template mappings",
      firestoreError
    );
  }
}

export {
  deleteTemplateFromFirestore,
  getUserTemplates,
  migrateLocalStorageToFirestore,
  updateTemplateMappings,
  uploadTemplateToFirestore,
};
