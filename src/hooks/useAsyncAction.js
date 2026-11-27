import { useState, useCallback } from "react";

export function useAsyncAction(actionFn) {
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setIsExecuting(true);
      setError(null);
      try {
        const result = await actionFn(...args);
        return result;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setIsExecuting(false);
      }
    },
    [actionFn]
  );

  return [execute, isExecuting, error];
}
