const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const targets = [
  ".section-heading", ".map-tile", ".content-card", ".project-card", ".closing",
  ".metric-grid > div", ".gallery > figure", ".timeline > li", ".footer-inner",
].join(", ");

if (motion.matches && "IntersectionObserver" in window) {
  // Wait until the leading edge is inside the viewport, even on a slow scroll.
  const inset = Math.min(80, Math.round(innerHeight * 0.09));
  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting && boundingClientRect.bottom > 0) continue;
      observer.unobserve(target);
      target.removeAttribute("data-pending");
      // Skip items passed by a fast scroll or a jump to an anchor.
      if (boundingClientRect.top < 0 || target.matches(":focus-within")) continue;
      const delay = Math.min(order++, 3) * 115;
      (target as HTMLElement).style.setProperty("--enter-delay", delay + "ms");
      target.setAttribute("data-enter", "");
    }
  }, { rootMargin: `0px 0px -${inset}px 0px` });

  document.querySelectorAll<HTMLElement>(targets).forEach((item) => {
    item.setAttribute("data-pending", "");
    observer.observe(item);
    item.addEventListener("focusin", () => {
      observer.unobserve(item);
      item.removeAttribute("data-pending");
      item.removeAttribute("data-enter");
    }, { once: true });
  });

  motion.addEventListener("change", () => {
    observer.disconnect();
    document.querySelectorAll("[data-pending], [data-enter]").forEach((item) => {
      item.removeAttribute("data-pending");
      item.removeAttribute("data-enter");
    });
  }, { once: true });
}
