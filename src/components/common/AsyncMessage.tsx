import type { ReactNode } from "react";

export function RetryMessage({ message, retrying, onRetry }: {
  message: string;
  retrying: boolean;
  onRetry: () => Promise<unknown>;
}) {
  return (
    <div className="space-y-1">
      <AsyncMessage state={retrying ? "loading" : "error"}>{retrying ? "Đang thử lại..." : message}</AsyncMessage>
      <button type="button" className="underline" disabled={retrying}
        onClick={() => void onRetry().catch(() => undefined)}>Thử lại</button>
    </div>
  );
}

export function AsyncMessage({ state, children }: {
  state: "loading" | "refreshing" | "error" | "empty";
  children: ReactNode;
}) {
  const error = state === "error";
  return <p role={error ? "alert" : "status"} className={error ? "text-sm text-danger" : "text-sm text-ink-muted"}>{children}</p>;
}
