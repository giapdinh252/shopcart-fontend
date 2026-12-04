"use client";

export function flyToCart(
  source: HTMLElement | null,
  image?: string | null,
  targetSelector = "#cart-icon",
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === "undefined" || !source) return resolve();
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return resolve();
    }
    const target = document.querySelector<HTMLElement>(targetSelector);
    if (!target) return resolve();

    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!from.width || !from.height) return resolve();

    const node = document.createElement("div");
    node.setAttribute("aria-hidden", "true");
    node.style.cssText = [
      "position:fixed",
      `left:${from.left}px`,
      `top:${from.top}px`,
      `width:${from.width}px`,
      `height:${from.height}px`,
      "border-radius:12px",
      "z-index:60",
      "pointer-events:none",
      "background:#f7f7f7 center/cover no-repeat",
      "transition:transform 600ms cubic-bezier(.2,.8,.2,1), opacity 600ms ease",
      "box-shadow:0 8px 24px rgba(0,0,0,.18)",
    ].join(";");
    if (image) node.style.backgroundImage = `url("${image}")`;
    document.body.appendChild(node);

    const deltaX = to.left + to.width / 2 - (from.left + from.width / 2);
    const deltaY = to.top + to.height / 2 - (from.top + from.height / 2);

    requestAnimationFrame(() => {
      node.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(.2)`;
      node.style.opacity = "0.5";
    });
    window.setTimeout(() => {
      node.remove();
      resolve();
    }, 650);
  });
}
