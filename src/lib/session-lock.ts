export const SESSION_LOCK = "my-ecommerce:session";

export class SessionLockUnavailableError extends Error {
  constructor() {
    super("Trình duyệt không cho phép phối hợp phiên giữa các tab");
  }
}

export function hasSessionLock(): boolean {
  return typeof navigator !== "undefined" && !!navigator.locks?.request;
}

// All persisted session writes and refresh rotation use the same origin-wide lock.
export async function withSessionLock<T>(
  operation: () => T | Promise<T>,
  required = false,
): Promise<T> {
  if (!hasSessionLock()) {
    if (required) throw new SessionLockUnavailableError();
    return operation();
  }
  let entered = false;
  try {
    return await navigator.locks.request(SESSION_LOCK, () => {
      entered = true;
      return operation();
    });
  } catch (error: unknown) {
    // Never run an operation twice if its own code failed after taking the lock.
    if (
      !entered &&
      error instanceof DOMException &&
      ["SecurityError", "NotSupportedError"].includes(error.name)
    ) {
      if (required) throw new SessionLockUnavailableError();
      return operation();
    }
    throw error;
  }
}
