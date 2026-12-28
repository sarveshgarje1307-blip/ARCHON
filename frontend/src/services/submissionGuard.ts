export interface SubmissionGate {
  isInFlight: () => boolean;
  run: <T>(task: () => Promise<T>) => Promise<{ executed: boolean; result?: T }>;
}

/**
 * Synchronous in-flight gate preventing duplicate concurrent submissions
 * before React state updates flush across render frames.
 */
export function createSubmissionGate(): SubmissionGate {
  let inFlight = false;

  return {
    isInFlight: () => inFlight,
    run: async <T,>(task: () => Promise<T>) => {
      if (inFlight) {
        return { executed: false };
      }
      inFlight = true;
      try {
        const result = await task();
        return { executed: true, result };
      } finally {
        inFlight = false;
      }
    },
  };
}
