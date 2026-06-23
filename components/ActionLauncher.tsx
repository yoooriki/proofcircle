"use client";

import { useCallback, useEffect } from "react";

type Action =
  | "circle"
  | "member"
  | "fund"
  | "withdraw"
  | "task"
  | "claim"
  | "submit"
  | "verify"
  | "cancel";

export function ActionLauncher({
  action,
  circleId,
  taskId,
  automatic = false,
  children,
  className,
}: {
  action: Action;
  circleId?: string;
  taskId?: string;
  automatic?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  const open = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("proofcircle:action", {
        detail: { action, circleId, taskId },
      }),
    );
    document
      .getElementById("onchain-actions")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [action, circleId, taskId]);

  useEffect(() => {
    if (automatic) {
      const timer = window.setTimeout(open, 100);
      return () => window.clearTimeout(timer);
    }
  }, [automatic, open]);

  if (!children) return null;
  return (
    <button className={className} onClick={open}>
      {children}
    </button>
  );
}
