// Runs on every page: bag count, offer strip dates, mobile menu.
import { cart, $, $$ } from "/lib.js";

function paintCount() {
  const n = cart.count();
  $$("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = n === 0; });
}
paintCount();
window.addEventListener("cart", paintCount);
window.addEventListener("storage", (e) => { if (e.key === "tt.cart") paintCount(); });

// A sale can start or end between site rebuilds, so check its dates here too (India time).
const day = (s, end) => (s ? Date.parse(`${s.slice(0, 10)}T00:00:00+05:30`) + (end ? 86400000 - 1 : 0) : null);
$$(".offer[data-sale], [data-promo]").forEach((el) => {
  const start = day(el.dataset.starts), end = day(el.dataset.ends, true), now = Date.now();
  if ((start && now < start) || (end && now > end)) el.hidden = true;
});

// Promo ticket: tap the code to copy it, and on the booking page put it in the promo box.
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy-code]");
  if (!b) return;
  const code = b.dataset.copyCode;
  try { await navigator.clipboard.writeText(code); } catch {}
  // The booking page applies the code itself (app.js) and says so.
  if (document.getElementById("book")) return;
  const t = document.getElementById("toast");
  if (t) { t.textContent = `${code} copied`; t.hidden = false; setTimeout(() => (t.hidden = true), 2400); }
});

// Fresh sets page: tap a photo to see it big.
const viewer = $(".set-view");
if (viewer && viewer.showModal) {
  const pic = viewer.querySelector("img");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-full]");
    if (b) { pic.src = b.dataset.full; pic.alt = b.querySelector("img")?.alt || ""; viewer.showModal(); return; }
    if (e.target === viewer || e.target.closest("[data-close]")) viewer.close();
  });
}

const menu = $(".menu");
if (menu) {
  document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.open = false; });
}

// Installable app: register the service worker (skipped in local previews without HTTPS).
if ("serviceWorker" in navigator && !window.__ROOT && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
