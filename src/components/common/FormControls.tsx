import { useId, type ComponentProps } from "react";
import { cn } from "@/utils/cn";

export function Button({ busy, disabled, type = "button", className, ...props }:
  ComponentProps<"button"> & { busy?: boolean }) {
  return <button {...props} type={type} disabled={disabled || busy} aria-busy={busy || undefined}
    className={cn("rounded-pill bg-primary px-6 py-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50", className)} />;
}

export function TextField({ id, label, error, className, ...props }:
  ComponentProps<"input"> & { label: string; error?: string }) {
  const generated = useId();
  const fieldId = id ?? generated;
  const description = [props["aria-describedby"], error && `${fieldId}-error`].filter(Boolean).join(" ");
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={fieldId} className="block text-xs font-bold">{label}</label>
      <input {...props} id={fieldId} aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={description || undefined}
        className="w-full rounded-control border border-line-control bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-focus sm:text-sm" />
      {error && <p id={`${fieldId}-error`} className="text-xs text-danger">{error}</p>}
    </div>
  );
}
