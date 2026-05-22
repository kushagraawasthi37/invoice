class FirestoreError extends Error {
  constructor(code, userMessage, originalError) {
    super(userMessage);
    this.code = code;
    this.userMessage = userMessage;
    this.originalError = originalError;
    this.name = "FirestoreError";
  }
}
const FIRESTORE_ERRORS = {
  // Authentication Errors
  NOT_AUTHENTICATED: {
    code: "NOT_AUTHENTICATED",
    userMessage: "Please log in to access your templates"
  },
  AUTH_FAILED: {
    code: "AUTH_FAILED",
    userMessage: "Authentication failed. Please try logging in again"
  },
  // Upload Errors
  UPLOAD_FAILED: {
    code: "UPLOAD_FAILED",
    userMessage: "Failed to upload template. Please try again"
  },
  UPLOAD_FILE_TOO_LARGE: {
    code: "UPLOAD_FILE_TOO_LARGE",
    userMessage: "File size exceeds 10MB limit"
  },
  UPLOAD_INVALID_TYPE: {
    code: "UPLOAD_INVALID_TYPE",
    userMessage: "Only PDF files are allowed"
  },
  UPLOAD_NETWORK_ERROR: {
    code: "UPLOAD_NETWORK_ERROR",
    userMessage: "Network error during upload. Please check your connection"
  },
  // Fetch Errors
  FETCH_FAILED: {
    code: "FETCH_FAILED",
    userMessage: "Failed to load templates. Please try again"
  },
  FETCH_NETWORK_ERROR: {
    code: "FETCH_NETWORK_ERROR",
    userMessage: "Network error while loading templates"
  },
  FETCH_PERMISSION_DENIED: {
    code: "FETCH_PERMISSION_DENIED",
    userMessage: "You don't have permission to access these templates"
  },
  // Delete Errors
  DELETE_FAILED: {
    code: "DELETE_FAILED",
    userMessage: "Failed to delete template. Please try again"
  },
  DELETE_NOT_FOUND: {
    code: "DELETE_NOT_FOUND",
    userMessage: "Template not found"
  },
  DELETE_PERMISSION_DENIED: {
    code: "DELETE_PERMISSION_DENIED",
    userMessage: "You don't have permission to delete this template"
  },
  // Migration Errors
  MIGRATION_FAILED: {
    code: "MIGRATION_FAILED",
    userMessage: "Failed to migrate templates. Please try again"
  },
  MIGRATION_PARTIAL: {
    code: "MIGRATION_PARTIAL",
    userMessage: "Some templates failed to migrate. Please check the results"
  },
  // Download Errors
  DOWNLOAD_FAILED: {
    code: "DOWNLOAD_FAILED",
    userMessage: "Failed to download template. Please try again"
  },
  DOWNLOAD_CORRUPT: {
    code: "DOWNLOAD_CORRUPT",
    userMessage: "Template file appears to be corrupted"
  },
  // Generic Errors
  UNKNOWN_ERROR: {
    code: "UNKNOWN_ERROR",
    userMessage: "An unexpected error occurred. Please try again"
  },
  FIRESTORE_UNAVAILABLE: {
    code: "FIRESTORE_UNAVAILABLE",
    userMessage: "Firestore service is temporarily unavailable"
  },
  UPDATE_FAILED: {
    code: "update-failed",
    userMessage: "Failed to update. Please try again."
  }
};
function mapFirebaseError(error) {
  const errorCode = error?.code || error?.message || "unknown";
  if (errorCode.includes("permission-denied")) {
    return new FirestoreError(
      FIRESTORE_ERRORS.FETCH_PERMISSION_DENIED.code,
      FIRESTORE_ERRORS.FETCH_PERMISSION_DENIED.userMessage,
      error
    );
  }
  if (errorCode.includes("not-found")) {
    return new FirestoreError(
      FIRESTORE_ERRORS.DELETE_NOT_FOUND.code,
      FIRESTORE_ERRORS.DELETE_NOT_FOUND.userMessage,
      error
    );
  }
  if (errorCode.includes("unauthenticated")) {
    return new FirestoreError(
      FIRESTORE_ERRORS.NOT_AUTHENTICATED.code,
      FIRESTORE_ERRORS.NOT_AUTHENTICATED.userMessage,
      error
    );
  }
  if (errorCode.includes("unavailable")) {
    return new FirestoreError(
      FIRESTORE_ERRORS.FIRESTORE_UNAVAILABLE.code,
      FIRESTORE_ERRORS.FIRESTORE_UNAVAILABLE.userMessage,
      error
    );
  }
  if (errorCode.includes("network")) {
    return new FirestoreError(
      FIRESTORE_ERRORS.UPLOAD_NETWORK_ERROR.code,
      FIRESTORE_ERRORS.UPLOAD_NETWORK_ERROR.userMessage,
      error
    );
  }
  return new FirestoreError(
    FIRESTORE_ERRORS.UNKNOWN_ERROR.code,
    FIRESTORE_ERRORS.UNKNOWN_ERROR.userMessage,
    error
  );
}
function logFirestoreError(error, context) {
  console.error(`[Firestore Error - ${context}]`, {
    message: error?.message,
    code: error?.code,
    stack: error?.stack,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
}
function validateFile(file) {
  if (file.type !== "application/pdf") {
    return {
      valid: false,
      error: new FirestoreError(
        FIRESTORE_ERRORS.UPLOAD_INVALID_TYPE.code,
        FIRESTORE_ERRORS.UPLOAD_INVALID_TYPE.userMessage
      )
    };
  }
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: new FirestoreError(
        FIRESTORE_ERRORS.UPLOAD_FILE_TOO_LARGE.code,
        FIRESTORE_ERRORS.UPLOAD_FILE_TOO_LARGE.userMessage
      )
    };
  }
  return { valid: true };
}
async function retryOperation(operation, maxRetries = 3, delayMs = 1e3) {
  let lastError = null;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (i + 1)));
      }
    }
  }
  throw lastError || new Error("Operation failed after retries");
}
export {
  FIRESTORE_ERRORS,
  FirestoreError,
  logFirestoreError,
  mapFirebaseError,
  retryOperation,
  validateFile
};
