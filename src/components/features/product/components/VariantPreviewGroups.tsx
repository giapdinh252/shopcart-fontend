import { getColorClass } from "@/utils/colorHelper";
import type { CardPreviewGroup } from "@/app/models/ProductModel";

export function VariantPreviewGroups({
  groups,
  appearance = "light",
}: {
  groups: CardPreviewGroup[];
  appearance?: "light" | "flash";
}) {
  if (groups.length === 0) return null;
  const muted = appearance === "flash" ? "text-white/70" : "text-gray-600";
  const chipBorder =
    appearance === "flash" ? "border-white/25" : "border-gray-300";
  const textMuted = appearance === "flash" ? "text-white/60" : "text-gray-500";
  // Size/storage chips come first; colour swatches sit underneath.
  const ordered = [...groups].sort(
    (a, b) =>
      Number(a.displayType === "swatch") - Number(b.displayType === "swatch"),
  );

  return (
    <div className="min-h-14 space-y-2">
      {ordered.map((group) => {
        const overflow = group.totalValues - group.values.length;
        return (
          <div
            key={group.key}
            className="flex min-h-6 items-center overflow-hidden"
          >
            <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
              {group.values.map((value) =>
                group.displayType === "swatch" ? (
                  <span
                    key={value}
                    title={value}
                    aria-label={value}
                    className={`h-5 w-5 shrink-0 rounded-full border border-black/10 ${getColorClass(value)}`}
                  />
                ) : (
                  <span
                    key={value}
                    title={value}
                    className={`shrink-0 rounded-lg border px-1.5 py-0.5 text-[10px] font-semibold leading-4 ${chipBorder} ${muted}`}
                  >
                    {value}
                  </span>
                ),
              )}
              {group.displayType === "swatch" ? (
                <span className={`shrink-0 text-[10px] ${textMuted}`}>
                  {group.totalValues} màu
                </span>
              ) : overflow > 0 ? (
                <span className={`shrink-0 text-[10px] ${textMuted}`}>
                  +{overflow}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
