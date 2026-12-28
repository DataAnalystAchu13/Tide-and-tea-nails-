// Page templates for the static site. Every value from Firestore goes through esc() or md().
import { esc, md, plain } from "./md.mjs";
import { displayPrice, saleActive } from "../../supabase/functions/_shared/pricing.mjs";
import { ARTIST_QUOTES, priceListHtml, setPrice, showsPrices } from "../public/defaults.js";

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="sparkle" viewBox="0 0 24 24"><path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0z"/></symbol>
<symbol id="bunny" viewBox="0 0 120 130"><g class="ears"><g class="ear-l"><ellipse cx="42" cy="34" rx="13" ry="32" fill="#fffaff" stroke="#3a1d5c" stroke-width="3"/><ellipse cx="42" cy="36" rx="6" ry="22" fill="#f4b3cb"/></g><g class="ear-r"><ellipse cx="78" cy="34" rx="13" ry="32" fill="#fffaff" stroke="#3a1d5c" stroke-width="3"/><ellipse cx="78" cy="36" rx="6" ry="22" fill="#f4b3cb"/></g></g><ellipse cx="60" cy="90" rx="40" ry="34" fill="#fffaff" stroke="#3a1d5c" stroke-width="3"/><circle cx="45" cy="86" r="4.5" fill="#2a1442"/><circle cx="75" cy="86" r="4.5" fill="#2a1442"/><circle cx="46.6" cy="84.4" r="1.5" fill="#fff"/><circle cx="76.6" cy="84.4" r="1.5" fill="#fff"/><ellipse cx="35" cy="98" rx="7" ry="4.5" fill="#f4b3cb" opacity=".85"/><ellipse cx="85" cy="98" rx="7" ry="4.5" fill="#f4b3cb" opacity=".85"/><path d="M57 94.5h6l-3 3.2z" fill="#e58aab"/><path d="M60 97.7c0 3-2.4 4.6-5 3.6M60 97.7c0 3 2.4 4.6 5 3.6" fill="none" stroke="#3a1d5c" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-ig" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M4 20l1.2-4A8 8 0 1 1 8 18.8L4 20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2L9 9z" fill="currentColor"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .7-5.3 4.8 1.6 7L12 17.5 5.7 21l1.6-7L2 9.3l7-.7z"/></symbol>
</defs></svg>`;

const NAV = [
  ["/book/#book", "Book"],
  ["/services/", "Services"],
  ["/shop/", "Shop"],
  ["/sets/", "Fresh sets"],
  ["/reviews/", "Reviews"],
  ["/blog/", "Blog"],
  ["/about/", "About"],
  ["/contact/", "Contact"],
];

/* ---------- helpers ---------- */
export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>"); // *word* → italic accent in titles
const unstar = (s) => String(s ?? "").replace(/\*/g, "");
export function igHandle(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const m = s.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  return (m ? m[1] : s.replace(/^@/, "")).replace(/[^A-Za-z0-9._]/g, "");
}
const digits = (s) => String(s || "").replace(/\D/g, "");
const intlPhone = (s) => { const d = digits(s); return d.length === 10 ? "91" + d : d; };
const absUrl = (c, path) => c.site.seo.siteUrl.replace(/\/$/, "") + path;
const img = (src, alt, cls = "", eager = false) =>
  `<img src="${esc(src)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function contactLinks(c) {
  const k = c.site.contact;
  const ig = igHandle(k.instagram);
  return {
    ig, igUrl: ig ? `https://instagram.com/${ig}` : "",
    tel: digits(k.phone) ? `tel:+${intlPhone(k.phone)}` : "",
    wa: digits(k.whatsapp || k.phone) ? `https://wa.me/${intlPhone(k.whatsapp || k.phone)}` : "",
    mail: k.email ? `mailto:${k.email}` : "",
  };
}

/** Where home visits go, e.g. "Chennai and Chengalpattu". */
const serviceArea = (c) => c.site.contact.serviceArea || c.site.contact.city || "Chennai";
/** Owner-editable wording (site.texts), with {area} filled in. Blank fields already fall back to defaults. */
const tx = (c, path) => String(path.split(".").reduce((o, k) => (o == null ? o : o[k]), c.site.texts || {}) ?? "").replaceAll("{area}", serviceArea(c));
const shows = (c, key) => ((c.site.texts || {}).show || {})[key] !== false;
/** Owner-chosen colours, accepted only as plain hex so nothing else can reach the stylesheet. */
export function themeCss(c) {
  const t = c.site.theme || {};
  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || "").trim()) ? String(v).trim() : "");
  const vars = [];
  if (hex(t.primary)) vars.push(`--royal:${hex(t.primary)}`, `--royal-2:color-mix(in srgb, ${hex(t.primary)} 82%, white)`, `--plum:color-mix(in srgb, ${hex(t.primary)} 70%, black)`, `--pink-deep:${hex(t.primary)}`);
  if (hex(t.accent)) vars.push(`--pink:${hex(t.accent)}`);
  if (hex(t.background)) vars.push(`--mist:${hex(t.background)}`);
  return vars.length ? `<style>:root{${vars.join(";")}}</style>` : "";
}

/* Opening screen: the four booking steps play once per visit, then fade into the page.
   Pure CSS timing, so it always ends even if a script fails. Skipped for reduced motion. */
function splash(c) {
  const offer = promoOf(c);
  if (offer) return `<div class="splash psplash" role="dialog" aria-label="${esc(offer.badge || "Offer")}">
  <a class="psplash-poster" href="${esc(promoHref(offer))}"><img src="/img/manicure-day-poster-720.webp" srcset="/img/manicure-day-poster-720.webp 720w, /img/manicure-day-poster.webp 1086w" sizes="(max-width: 600px) 100vw, 560px" alt="Manicure Day: New Year offer, 20% off with code ${esc(offer.code)}, till ${esc(promoEnds(offer))}" width="1086" height="1448" fetchpriority="high"></a>
  <button type="button" class="splash-skip" onclick="document.documentElement.classList.remove('splash-on')">Skip</button>
</div>`;
  if (!shows(c, "steps")) return "";
  const steps = (c.site.texts.steps || []).filter((x) => x && x.title).slice(0, 4);
  if (!steps.length) return "";
  const ab = c.site.about || {};
  const photo = ab.photo || "";
  const sig = String(ab.signature || "").trim();
  const sparkle = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/></svg>`;
  const ribbon = (cls) => `<svg class="spl-ribbon ${cls}" viewBox="0 0 200 200" aria-hidden="true"><path d="M-20 170 C 40 120, 70 150, 110 90 S 170 20, 230 -10" /><path d="M-20 190 C 50 140, 80 165, 120 105 S 180 40, 230 10" /></svg>`;
  return `<div class="splash" role="dialog" aria-label="How booking works" style="--n:${steps.length}">
  ${ribbon("tl")}${ribbon("br")}
  <div class="spl-stage">
    <div class="spl-phase spl-logo"><img src="/logo.webp" alt="${esc(c.site.brand.name)}" width="132" height="132"></div>
    <div class="spl-phase spl-load">
      <p class="spl-title">${sparkle}<span>Bling away in ${steps.length} steps</span>${sparkle}</p>
      <ol class="spl-steps">${steps.map((x, i) => `<li style="--i:${i}"><span class="spl-num">${i + 1}</span><b>${esc(x.title)}</b><span class="spl-text">${esc(x.text || "")}</span></li>`).join("")}</ol>
      <div class="spl-progress" aria-hidden="true"><i></i></div>
      <p class="spl-loading">Loading…</p>
    </div>
    ${photo ? `<div class="spl-phase spl-thanks">
      <img src="${esc(photo)}" alt="" width="132" height="132">
      <p class="spl-title"><span>Thank you for visiting</span></p>
      <p class="spl-text">So grateful you're here. Let's make your nails pretty 🤍</p>
      ${sig ? `<p class="spl-sig">${esc(sig)}</p>` : ""}
    </div>` : ""}
  </div>
  <button type="button" class="splash-skip" onclick="document.documentElement.classList.remove('splash-on')">Skip</button>
</div>`;
}

function addressLine(c) {
  const k = c.site.contact;
  if (!k.address && !k.area) return "";
  return [k.address, k.area, k.city, k.pincode].filter(Boolean).join(", ");
}

/* ---------- structured data ---------- */
function salonLd(c) {
  const k = c.site.contact;
  const L = contactLinks(c);
  const url = c.site.seo.siteUrl;
  const o = {
    "@context": "https://schema.org",
    "@type": "NailSalon",
    "@id": url + "/#salon",
    name: c.site.brand.name,
    description: c.site.seo.description,
    url,
    logo: url + "/logo.png",
    image: [c.site.home.heroImage || url + "/logo.png"],
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "UPI, Cash, Card",
    address: {
      "@type": "PostalAddress",
      ...(k.address && !k.homeVisitsOnly ? { streetAddress: k.address } : {}),
      addressLocality: k.area ? `${k.area}, ${k.city || "Chennai"}` : k.city || "Chennai",
      addressRegion: "Tamil Nadu",
      ...(k.pincode ? { postalCode: k.pincode } : {}),
      addressCountry: "IN",
    },
    areaServed: c.areas.length ? c.areas.map((a) => ({ "@type": "City", name: a.name })) : [{ "@type": "City", name: "Chennai" }],
    sameAs: [L.igUrl, k.googleProfileUrl].filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Nail extensions",
      itemListElement: c.config.extensionTypes.map((t) => ({
        "@type": "Offer",
        ...(Number(t.price) > 0 && showsPrices(c.config) ? { price: t.price, priceCurrency: "INR" } : {}),
        itemOffered: { "@type": "Service", name: t.name, description: t.description || "" },
      })),
    },
  };
  if (k.phone) o.telephone = "+" + intlPhone(k.phone);
  if (k.email) o.email = k.email;
  if (!k.homeVisitsOnly && k.address && c.config.studio && c.config.studio.lat) {
    o.geo = { "@type": "GeoCoordinates", latitude: c.config.studio.lat, longitude: c.config.studio.lng };
  }
  return o;
}

const crumbs = (c, items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absUrl(c, path) })),
});

/* ---------- New Year offer (or any promo the owner sets in the app) ---------- */
/** The promo when it's switched on and not past its end date at build time; site.js re-checks the date. */
function promoOf(c, now = Date.now()) {
  const p = c.site.promo || {};
  if (!p.enabled || !p.code) return null;
  const end = p.endsAt ? Date.parse(`${String(p.endsAt).slice(0, 10)}T23:59:59+05:30`) : null;
  return end && now > end ? null : p;
}
const promoEnds = (p) => (p.endsAt ? new Date(`${String(p.endsAt).slice(0, 10)}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "");
const promoHref = (p) => `/book/?code=${encodeURIComponent(p.code)}#book`;

/** The poster as a band: gold badge, script title, the code on a ticket. compact = booking page. */
function promoBand(c, compact = false) {
  const p = promoOf(c);
  if (!p) return "";
  const ends = promoEnds(p);
  const [big, small] = String(p.percent || "20% off").split(/\s+(?=off$)/i);
  return `<section class="promo-sec${compact ? " compact" : ""}" data-promo data-ends="${esc(p.endsAt || "")}"><div class="wrap">
  <div class="promo-band">
    <span class="blob b1" aria-hidden="true"></span><span class="blob b2" aria-hidden="true"></span><span class="blob b3" aria-hidden="true"></span>
    <svg class="sp sp1" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp2" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp3" aria-hidden="true"><use href="#sparkle"/></svg>
    <div class="promo-badge" aria-hidden="true"><span class="bow"></span><small>${esc(p.badge || "Offer")}</small><b>${esc(big)}</b><small>${esc(small || "")}</small></div>
    <div class="promo-copy">
      ${ends ? `<p class="promo-till">Till ${esc(ends)}</p>` : ""}
      <h2 class="promo-title">${rich(p.title || "Manicure *Day*")}</h2>
      <p class="promo-text">${esc(p.text || "")}</p>
      ${compact ? "" : `<a class="btn btn-pink" href="${esc(promoHref(p))}">${esc(p.button || "Book before it's gone")}</a>`}
    </div>
    <div class="promo-ticket">
      <img src="/logo.webp" alt="" width="44" height="44">
      <span class="t-label">Use promo code</span>
      <button type="button" class="t-code" data-copy-code="${esc(p.code)}" aria-label="Copy promo code ${esc(p.code)}">${esc(p.code)}</button>
      <span class="t-note">${esc(p.note || "Limited slots only")}</span>
      <span class="t-bars" aria-hidden="true"></span>
    </div>
  </div>
</div></section>`;
}

/* ---------- Fresh sets: the owner's work, as a page and a moving banner on the home page ---------- */
/** Photos for the sets page: photos added in the app first, then the sets shipped with the site
 *  (website/public/work). Review and product photos stand in only if both are empty. */
export function setPhotos(c) {
  const g = c.site.gallery || {};
  const seen = new Set();
  const uniq = (list) => list.filter((u) => u && !seen.has(u) && seen.add(u));
  const own = uniq([...(g.images || []), ...(g.starter || [])]);
  if (own.length) return own;
  return uniq([...c.reviews.flatMap((r) => r.images || []), ...c.products.flatMap((p) => (p.images || []).slice(0, 1))]);
}

function setsBanner(c) {
  const g = c.site.gallery || {};
  const pics = setPhotos(c);
  if (g.showOnHome === false || pics.length < 3) return "";
  const row = pics.slice(0, 12);
  const tiles = (hidden) => row.map((u, i) => `<a class="set-tile" href="/sets/#set-${i + 1}"${hidden ? ' aria-hidden="true" tabindex="-1"' : ""}>${img(u, hidden ? "" : `Nail set ${i + 1} by ${c.site.brand.name}`)}</a>`).join("");
  return `<section class="sets-banner">
  <div class="wrap sec-head"><h2>${rich(g.title || "Fresh *sets*")}</h2><a class="more" href="/sets/">${esc(g.link || "See every set")}</a></div>
  <div class="sets-reel"><div class="sets-track">${tiles(false)}${tiles(true)}</div></div>
</section>`;
}

export function sets(c) {
  const g = c.site.gallery || {};
  const pics = setPhotos(c);
  const body = `${pageHead(g.eyebrow || "Our work", g.pageTitle || "Fresh *sets*", g.text || "Real sets we've done for clients across Chennai and Chengalpattu. Tap one to see it big, then book yours.", `<div class="hero-cta"><a class="btn btn-pink" href="/book/#book">Book a set like these</a></div>`)}
<section class="section"><div class="wrap">
  ${pics.length ? `<div class="sets-grid">${pics.map((u, i) => `<button type="button" class="set-pic" id="set-${i + 1}" data-full="${esc(u)}" aria-label="Open set ${i + 1}">${img(u, `Nail set ${i + 1} by ${c.site.brand.name}`)}</button>`).join("")}</div>`
    : `<div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><p>New sets are on their way.</p></div>`}
  <p class="center sets-cta"><a class="btn btn-primary" href="/book/#book">Book your set</a></p>
</div></section>
<dialog class="set-view" aria-label="Nail set"><img alt=""><button type="button" class="icon-x" data-close aria-label="Close">×</button></dialog>
${followBand(c)}`;
  return {
    path: "/sets/",
    html: layout(c, { path: "/sets/", title: `Nail Sets by ${c.site.brand.name}, Chennai`, description: `Nail extension and nail art sets done by ${c.site.brand.name} at home across ${serviceArea(c)}.`, ogImage: pics[0] && !pics[0].startsWith("data:") ? pics[0] : "", body, jsonld: [crumbs(c, [["Home", "/"], ["Fresh sets", "/sets/"]])] }),
  };
}

/* ---------- Moving ticker under the home hero ---------- */
function ticker(c) {
  const words = (c.site.ticker && c.site.ticker.length ? c.site.ticker : ["Nail art", "Extensions", "Care", "Custom press-ons", "Home service", "Chennai", "Chengalpattu"]).filter(Boolean);
  const row = (hidden) => `<span class="tick-row"${hidden ? ' aria-hidden="true"' : ""}>${words.map((w) => `<span>${esc(w)}</span><svg aria-hidden="true"><use href="#sparkle"/></svg>`).join("")}</span>`;
  return `<div class="ticker" role="marquee" aria-label="${esc(words.join(", "))}"><div class="tick-track">${row(false)}${row(true)}</div></div>`;
}

/* ---------- WhatsApp review screenshots, shown as they are ---------- */
const VIEWER = `<dialog class="set-view" aria-label="Photo"><img alt=""><button type="button" class="icon-x" data-close aria-label="Close">×</button></dialog>`;
function waShots(c, title = true) {
  const shots = (c.site.reviewShots || []).filter(Boolean);
  if (!shots.length) return "";
  return `<div class="wa-block">
  ${title ? `<p class="wa-title"><svg aria-hidden="true"><use href="#sparkle"/></svg> Straight from our WhatsApp</p>` : ""}
  <div class="wa-shots">${shots.map((u, i) => `<button type="button" class="wa-shot" data-full="${esc(u)}" aria-label="Open WhatsApp review ${i + 1}">${img(u, `WhatsApp message from a ${c.site.brand.name} client`)}</button>`).join("")}</div>
</div>`;
}

/* ---------- layout ---------- */
function offerStrip(c) {
  const p = promoOf(c);
  if (p) {
    const ends = promoEnds(p);
    return `<div class="offer offer-promo" data-sale data-starts="" data-ends="${esc(p.endsAt || "")}">
  <svg aria-hidden="true"><use href="#sparkle"/></svg><a href="${esc(promoHref(p))}">${esc(p.strip || `${p.badge || "Offer"}: ${p.percent || ""} with code ${p.code}`)}${ends ? ` · till ${esc(ends)}` : ""}</a><svg aria-hidden="true"><use href="#sparkle"/></svg></div>`;
  }
  const s = c.site.sale;
  const text = s.enabled ? `${s.label ? s.label + ": " : ""}${s.percent}% off every press-on set` : c.site.home.offerText;
  if (!text) return "";
  return `<div class="offer" data-starts="${esc(s.enabled ? s.startsAt || "" : "")}" data-ends="${esc(s.enabled ? s.endsAt || "" : "")}" ${s.enabled ? "data-sale" : ""}>
  <svg aria-hidden="true"><use href="#sparkle"/></svg><a href="/shop/">${esc(text)}</a><svg aria-hidden="true"><use href="#sparkle"/></svg></div>`;
}

function header(c, path) {
  const link = ([href, label]) => `<a href="${href}"${path.startsWith(href.split("#")[0]) ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<header class="site-head">
  <div class="wrap head-inner">
    <a class="brand" href="/"><img src="/logo.webp" alt="" width="40" height="40"><span>${esc(c.site.brand.name)}</span></a>
    <nav class="mainnav" aria-label="Main">${NAV.filter(([h]) => !h.startsWith("/book/")).map(link).join("")}</nav>
    <div class="head-actions">
      <a class="cart-link" href="/cart/" aria-label="Cart"><svg aria-hidden="true"><use href="#i-bag"/></svg><span class="cart-count" data-cart-count hidden>0</span></a>
      <a class="btn btn-pink btn-sm" href="/book/#book">Book</a>
      <details class="menu">
        <summary aria-label="Menu"><span></span><span></span><span></span></summary>
        <nav class="menu-panel" aria-label="Mobile">${NAV.map(link).join("")}<a href="/orders/">My orders</a></nav>
      </details>
    </div>
  </div>
</header>`;
}

function footer(c) {
  const k = c.site.contact;
  const L = contactLinks(c);
  const hours = (k.hours || []).filter((h) => h && h.days).map((h) => `<li><span>${esc(h.days)}</span><span>${esc(h.time)}</span></li>`).join("");
  return `<footer class="site-foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <img src="/logo.webp" alt="${esc(c.site.brand.name)}" width="72" height="72" loading="lazy">
      <p class="foot-name">${esc(c.site.brand.name)}</p>
      <p class="foot-tag">${esc(c.site.brand.tagline)}</p>
      <div class="social">${L.igUrl ? `<a href="${esc(L.igUrl)}" rel="noopener" target="_blank" aria-label="Instagram"><svg><use href="#i-ig"/></svg></a>` : ""}${L.wa ? `<a href="${esc(L.wa)}" rel="noopener" target="_blank" aria-label="WhatsApp"><svg><use href="#i-wa"/></svg></a>` : ""}</div>
    </div>
    <div>
      <h2 class="foot-h">Visit or call</h2>
      <address>
        ${k.homeVisitsOnly ? `Home visits across ${esc(serviceArea(c))}<br>` : ""}${addressLine(c) ? esc(addressLine(c)) + "<br>" : ""}
        ${L.tel ? `<a href="${L.tel}">${esc(k.phone)}</a><br>` : ""}${k.email ? `<a href="${esc(L.mail)}">${esc(k.email)}</a>` : ""}
      </address>
      ${hours ? `<ul class="hours">${hours}</ul>` : ""}
    </div>
    <div>
      <h2 class="foot-h">Explore</h2>
      <ul class="foot-links">${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}<li><a href="/orders/">My orders</a></li><li><a href="/policies/">Policies</a></li></ul>
    </div>
    <div>
      <h2 class="foot-h">Areas we serve</h2>
      <ul class="foot-links">${c.areas.map((a) => `<li><a href="/nail-extensions-in-${a.slug}/">${esc(a.name)}</a></li>`).join("")}</ul>
    </div>
  </div>
  <p class="wrap copy">© ${new Date().getFullYear()} ${esc(c.site.brand.name)}, ${esc(k.city || "Chennai")}</p>
</footer>`;
}

export function layout(c, { path, title, description, body, jsonld = [], noindex = false, scripts = "", ogImage = "", bodyClass = "", head = "" }) {
  const url = absUrl(c, path);
  const fullTitle = title.includes(c.site.brand.name) ? title : `${title} | ${c.site.brand.name}`;
  const image = ogImage || absUrl(c, "/logo.png");
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${esc(url)}">`}
<meta name="theme-color" content="#3E0A22">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(c.site.brand.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="IN-TN">
<meta name="geo.placename" content="Chennai">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Tide &amp; Tea">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,500;6..96,600&family=Great+Vibes&family=Poppins:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/styles.css">
${themeCss(c)}
${splash(c) ? `<script>try{if(!sessionStorage.getItem("tt.splash")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("splash-on");sessionStorage.setItem("tt.splash","1")}}catch(e){}</script>` : ""}
${head}
${jsonld.map(ld).join("\n")}
</head>
<body class="${bodyClass}">
${SPRITE}
${splash(c)}
<a class="skip" href="#main">Skip to content</a>
<div id="previewBanner" class="preview-banner"${c.demo ? "" : " hidden"}>Preview with sample content. Connect Firebase in <code>config.js</code> to go live.</div>
${offerStrip(c)}
${header(c, path)}
<main id="main">
${body}
</main>
${footer(c)}
<div id="toast" class="toast" role="status" hidden></div>
<script src="/config.js"></script>
<script type="module" src="/site.js"></script>
${scripts}
</body>
</html>`;
}

/* ---------- shared blocks ---------- */
function pageHead(eyebrow, title, text = "", extra = "") {
  return `<section class="pagehead"><div class="wrap">
  ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}<h1>${rich(title)}</h1>${text ? `<p class="lede">${esc(text)}</p>` : ""}${extra}
  <svg class="sp sp1" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp3" aria-hidden="true"><use href="#sparkle"/></svg>
</div></section>`;
}

/** First card in the shop: custom press-ons are ordered over WhatsApp (they are not a home-visit booking). */
function customPressonCard(c) {
  const t = c.config.extensionTypes.find((x) => x.id === "pressons");
  if (!t) return "";
  const L = contactLinks(c);
  const ask = L.wa ? `${L.wa}?text=${encodeURIComponent("Hi! I'd like custom press-on nails made for me.")}` : "/contact/";
  return `<a class="pcard pcard-custom" href="${esc(ask)}"${L.wa ? ' rel="noopener" target="_blank"' : ""}>
  <div class="pimg"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg>
    <svg class="sp sp1" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp2" aria-hidden="true"><use href="#sparkle"/></svg>
    <span class="badge sale">Made for you</span>
    <span class="pcard-custom-cta">Design yours</span>
  </div>
  <h3>${esc(t.name)}</h3>
  <p class="pprice"><b>${setPrice(t, c.config, "From ")}</b> <small class="muted">Ask on WhatsApp</small></p>
</a>`;
}

/** A set with no price (0): the artist quotes it directly, so it can't go in the bag. */
const askPrice = (p) => !(Number(p.price) > 0);

function productCard(c, p, now) {
  const { price, unit, percentOff } = displayPrice(p, c.site, now);
  const sold = !p.madeToOrder && !(Number(p.stock) > 0);
  const image = (p.images || [])[0];
  return `<a class="pcard" href="/shop/${p.slug}/" data-pid="${esc(p.id)}" data-shape="${esc(p.shape || "")}" data-length="${esc(p.length || "")}" data-tags="${esc((p.tags || []).join("|"))}">
  <div class="pimg">${image ? img(image, p.name) : `<svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg>`}
    <span class="badge sale" data-badge ${percentOff ? "" : "hidden"}>${percentOff}% off</span>
    <span class="badge soldout" data-soldout ${sold ? "" : "hidden"}>Sold out</span>
  </div>
  <h3>${esc(p.name)}</h3>
  ${askPrice(p) ? `<p class="pprice ask"><b data-unit>${ARTIST_QUOTES}</b></p>` : `<p class="pprice"><b data-unit>${money(unit)}</b> <s data-was ${percentOff ? "" : "hidden"}>${money(price)}</s>${p.madeToOrder ? ' <small class="muted">Made to order</small>' : ""}</p>`}
</a>`;
}

function stars(n) {
  const k = Math.max(0, Math.min(5, Math.round(Number(n) || 5)));
  return `<span class="stars" aria-label="${k} out of 5">${'<svg aria-hidden="true"><use href="#i-star"/></svg>'.repeat(k)}</span>`;
}

// WhatsApp reviews (rating 0) are translated and carry changed names, so the site says so.
const reviewNote = (list) => list.some((r) => !(Number(r.rating) > 0))
  ? `<p class="rev-note">Real WhatsApp reviews, translated to English. Names changed for privacy.</p>` : "";

function reviewCard(r) {
  return `<figure class="review card">
  ${Number(r.rating) > 0 ? stars(r.rating) : `<span class="wa-tag">From WhatsApp</span>`}
  <blockquote>${esc(r.text)}</blockquote>
  ${(r.images || []).length ? `<div class="review-pics">${r.images.slice(0, 3).map((u) => img(u, `Nails done for ${r.name}`)).join("")}</div>` : ""}
  <figcaption><b>${esc(r.name)}</b>${r.area ? ` · ${esc(r.area)}` : ""}</figcaption>
</figure>`;
}

function postCard(p) {
  return `<a class="postcard card" href="/blog/${p.slug}/">
  ${p.cover ? `<div class="post-cover">${img(p.cover, p.title)}</div>` : ""}
  <div class="post-body"><time datetime="${esc(String(p.publishedAt || "").slice(0, 10))}">${esc(prettyDate(p.publishedAt))}</time><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || plain(p.body, 140))}</p></div>
</a>`;
}

function prettyDate(d) {
  const ms = Date.parse(d || "");
  if (!ms) return "";
  return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** What comes in every press-on order. */
function kitList(c, cls = "") {
  const k = c.site.kit || {};
  const items = (k.items || []).filter(Boolean);
  if (!items.length) return "";
  return `<div class="kit ${cls}"><h3>${esc(k.title || "In every press-on order")}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`;
}

/** Sizing guide and how-to-apply pictures, with the written guide and an order button. */
function sizingSection(c) {
  const captions = ["Nail sizing guide", "How to apply press-on nails"];
  const pics = (c.site.sizingImages || []).map((x, i) => (typeof x === "string" ? { src: x, caption: captions[i] || "" } : x)).filter((x) => x && x.src);
  return `<section class="section sizing-sec" id="sizing"><div class="wrap">
  <div class="sec-head"><h2>Sizing and how to apply</h2><a class="more" href="/shop/#pgrid">Order press-ons</a></div>
  ${pics.length ? `<div class="guide-grid">${pics.map((p) => `<figure class="guide card"><a href="${esc(p.src)}" target="_blank" rel="noopener">${img(p.src, p.alt || p.caption || "Guide")}</a>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}
  <div class="guide-foot">
    <div class="card guide-text"><h3>Find your size</h3><div class="prose">${md(c.site.sizing)}</div><a class="btn btn-primary" href="/shop/#pgrid">Order press-ons</a></div>
    ${kitList(c, "card")}
  </div>
</div></section>`;
}

function priceGrid(c) {
  return priceListHtml(c.config);
}

function faqBlock(c) {
  const f = (c.site.faq || []).filter((x) => x && x.q && x.a);
  if (!f.length) return "";
  return `<section class="section"><div class="wrap">
  <h2>${rich(tx(c, "home.faqTitle"))}</h2>
  <div class="faq">${f.map((x) => `<details><summary>${esc(x.q)}</summary><div>${md(x.a)}</div></details>`).join("")}</div>
</div></section>`;
}
const faqLd = (c) => {
  const f = (c.site.faq || []).filter((x) => x && x.q && x.a);
  return f.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: f.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: plain(x.a, 1000) } })) }] : [];
};

function followBand(c) {
  const L = contactLinks(c);
  if (!L.ig || !shows(c, "follow")) return "";
  return `<section class="section"><div class="wrap"><div class="igband">
  <svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg>
  <div><h2>${rich(tx(c, "home.followTitle"))}</h2><p>Follow <b>@${esc(L.ig)}</b> ${esc(tx(c, "home.followText"))}</p></div>
  <a class="btn btn-pink" href="${esc(L.igUrl)}" rel="noopener" target="_blank"><svg class="ico" aria-hidden="true"><use href="#i-ig"/></svg>${esc(tx(c, "home.followButton"))}</a>
</div></div></section>`;
}

const scriptsFor = (...names) => names.map((n) => `<script type="module" src="/${n}"></script>`).join("\n");

/* ================= PAGES ================= */

export function home(c, now) {
  const h = c.site.home;
  // Featured sets first, topped up with the rest, in an even count so rows never end half empty.
  const ordered = [...c.products.filter((p) => p.featured), ...c.products.filter((p) => !p.featured)].slice(0, 4);
  const shopPicks = ordered.length > 1 ? ordered.slice(0, ordered.length - (ordered.length % 2)) : ordered;
  const reviews = c.reviews.filter((r) => r.featured).slice(0, 3);
  const showReviews = reviews.length ? reviews : c.reviews.slice(0, 3);
  const homeSets = c.config.extensionTypes.filter((t) => t.id !== "pressons" && Number(t.price) > 0);
  const from = Math.min(...(homeSets.length ? homeSets : c.config.extensionTypes).map((t) => t.price));
  const k = c.site.contact;
  const offer = promoOf(c);
  const svcPhotos = ["/work/set-04.webp", "/work/set-10.webp", "/work/set-14.webp", "/work/set-09.webp", "/work/set-15.webp", "/work/set-13.webp"];
  const svcCards = c.config.extensionTypes.filter((t) => !(t.id === "pressons" || /press[\s-]?on/i.test(t.name || ""))).slice(0, 4);
  const heart = `<svg class="bt-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.4-4.5-9.4-9C1.1 8.1 3.1 4.5 6.7 4.5c2.2 0 3.6 1.2 5.3 3.2 1.7-2 3.1-3.2 5.3-3.2 3.6 0 5.6 3.6 4.1 7-2 4.5-9.4 9-9.4 9z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  const ico = {
    gem: `<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18 3-18"/>`,
    heart: `<path d="M12 20s-7-4.3-9-8.6C1.6 8.2 3.6 5 7 5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.4 0 5.4 3.2 4 6.4-2 4.3-9 8.6-9 8.6z"/>`,
    home: `<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>`,
    truck: `<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>`,
    clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
    spark: `<path d="M12 3c.5 4.6 4.4 8.5 9 9-4.6.5-8.5 4.4-9 9-.5-4.6-4.4-8.5-9-9 4.6-.5 8.5-4.4 9-9z"/>`,
  };
  const icon = (n) => `<svg class="bt-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ico[n]}</svg>`;
  const area = serviceArea(c);
  const ab = c.site.about || {};
  const body = `
<section class="ed-hero bt-hero" aria-labelledby="edTitle">
  <div class="ed-copy">
    <p class="ed-eyebrow">Nails · Self care · Good vibes ${heart}</p>
    <h1 id="edTitle" class="ed-h1">Nails that Turn Heads<span>with the Tide ${heart}</span></h1>
    <p class="ed-body">Luxury nail services at your home across ${esc(area)}, plus reusable custom press-ons shipped anywhere in India.</p>
    <div class="ed-cta">
      <a class="ed-btn" href="/book/#book">Book your appointment <span aria-hidden="true">→</span></a>
      <a class="ed-link" href="/shop/">Shop press-ons</a>
    </div>
    <p class="ed-note">${showsPrices(c.config) && from > 0 && isFinite(from) ? `Sets from ${money(from)} · ` : ""}open Monday to Sunday</p>
  </div>
  <figure class="ed-photo">${img(h.heroImage || "/work/set-14.webp", h.heroImage ? "A Tide & Tea nail set" : "A client's hand with nude almond nails, gold lines, pearls and white 3D flowers", "", true)}${offer ? `<a class="bt-badge" href="${esc(promoHref(offer))}"><b>${esc(String(offer.percent || "20% off").replace(/\s*off$/i, ""))}</b><span>OFF</span><small>${esc(offer.code)}</small></a>` : ""}</figure>
</section>
${shows(c, "services") && svcCards.length ? `<section class="bt-services"><div class="wrap bt-svc-wrap">
  <div class="bt-svc-intro">
    <p class="bt-kicker">Our services</p>
    <h2>Pamper <em>Yourself</em> ${heart}</h2>
    <p>From classy gels to dreamy press-ons, we've got your nail mood covered.</p>
    <a class="more" href="/services/">Explore all services →</a>
  </div>
  <div class="bt-svc-cards">${svcCards.map((t, i) => `<a class="bt-svc" href="/book/#book">${img(svcPhotos[i % svcPhotos.length], `${t.name} nails by ${c.site.brand.name}`)}<span class="bt-svc-txt"><b>${esc(t.name)}</b><small>${esc(t.description || "")}</small><small class="bt-svc-price">${setPrice(t, c.config, "from ")}</small></span><i aria-hidden="true">→</i></a>`).join("")}</div>
</div></section>` : ""}
<section class="bt-about"><div class="wrap bt-about-wrap">
  <figure class="bt-about-pic">${img(ab.photo || "/akshaya.webp", ab.caption || "The artist behind Tide & Tea Nails")}</figure>
  <div class="bt-about-copy">
    <p class="bt-kicker">About Tide &amp; Tea Nails</p>
    <h2>Beauty, Comfort and a Little <em>Tea</em> ${heart}</h2>
    <p>We bring the nail studio to you: careful prep, pretty designs and good products, all from the comfort of your home.</p>
    <a class="btn btn-primary" href="/about/">Know more <span aria-hidden="true">→</span></a>
  </div>
  <ul class="bt-feats">
    <li>${icon("gem")}<span>Quality products</span></li>
    <li>${icon("heart")}<span>Personalised designs</span></li>
    <li>${icon("home")}<span>Home service across ${esc(area)}</span></li>
    <li>${icon("truck")}<span>Press-ons shipped across India</span></li>
  </ul>
</div></section>
${setsBanner(c)}
<section class="bt-why"><div class="wrap bt-why-wrap">
  <h2>Why choose <span>Tide &amp; Tea?</span></h2>
  <ul>
    <li>${icon("clock")}<span>Convenient home visits</span></li>
    <li>${icon("gem")}<span>Quality you can feel</span></li>
    <li>${icon("heart")}<span>Trendy &amp; custom designs</span></li>
    <li>${icon("spark")}<span>Hygienic &amp; safe</span></li>
  </ul>
</div></section>

${(showReviews.length || (c.site.reviewShots || []).length) && shows(c, "reviews") ? `<section class="section bt-reviews"><div class="wrap">
  <div class="sec-head"><h2>Happy <em>Clients</em> ${heart}</h2><a class="more" href="/reviews/">${esc(tx(c, "home.reviewsLink"))}</a></div>
  <div class="review-grid">${showReviews.map(reviewCard).join("")}</div>
  ${reviewNote(showReviews)}
  ${waShots(c)}
  ${k.googleReviewUrl ? `<p class="center"><a class="btn btn-quiet" href="${esc(k.googleReviewUrl)}" rel="noopener" target="_blank">Read our Google reviews</a></p>` : ""}
</div></section>` : ""}

${shopPicks.length && shows(c, "shop") ? `<section class="section"><div class="wrap">
  <div class="sec-head"><h2>${rich(tx(c, "home.shopTitle"))}</h2><a class="more" href="/shop/">${esc(tx(c, "home.shopLink"))}</a></div>
  <div class="pgrid">${shopPicks.map((p) => productCard(c, p, now)).join("")}</div>
</div></section>` : ""}

${offer ? `<section class="bt-offer" data-promo data-ends="${esc(offer.endsAt || "")}"><div class="wrap"><div class="bt-offer-band">
  <div class="bt-offer-copy"><p class="bt-offer-title">${rich(offer.title || "Manicure *Day*")} ${heart}</p><p>${esc(offer.text || "")}${offer.endsAt ? ` Till ${esc(promoEnds(offer))}.` : ""}</p></div>
  <button type="button" class="bt-code" data-copy="${esc(offer.code)}" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.dataset.copy);this.querySelector('small').textContent='Copied!'"><small>Use code</small><b>${esc(offer.code)}</b></button>
  <a class="bt-offer-btn" href="${esc(promoHref(offer))}">Book now <span aria-hidden="true">→</span></a>
</div></div></section>` : ""}

${c.posts.length && shows(c, "blog") ? `<section class="section"><div class="wrap">
  <div class="sec-head"><h2>${rich(tx(c, "home.blogTitle"))}</h2><a class="more" href="/blog/">${esc(tx(c, "home.blogLink"))}</a></div>
  <div class="post-grid">${c.posts.slice(0, 3).map(postCard).join("")}</div>
</div></section>` : ""}

${shows(c, "faq") ? faqBlock(c) : ""}
${followBand(c)}
${VIEWER}
${c.areas.length && shows(c, "areas") ? `<section class="section areas-sec"><div class="wrap">
  <h2>${rich(tx(c, "home.areasTitle"))}</h2>
  <div class="area-chips">${c.areas.map((a) => `<a class="area-chip" href="/nail-extensions-in-${a.slug}/">${esc(a.name)}</a>`).join("")}</div>
</div></section>` : ""}`;

  return {
    path: "/",
    html: layout(c, {
      path: "/",
      title: c.site.seo.title,
      description: c.site.seo.description,
      ogImage: h.heroImage,
      bodyClass: "is-home",
      body,
      jsonld: [salonLd(c), { "@context": "https://schema.org", "@type": "WebSite", name: c.site.brand.name, url: c.site.seo.siteUrl }, ...faqLd(c)],
    }),
  };
}

export function services(c) {
  const body = `${pageHead(tx(c, "pages.services.eyebrow"), tx(c, "pages.services.title"), tx(c, "pages.services.text"), `<div class="hero-cta"><a class="btn btn-pink" href="/book/#book">${esc(tx(c, "pages.services.button"))}</a></div>`)}
<section class="section"><div class="wrap">${priceGrid(c)}</div></section>
${faqBlock(c)}`;
  return {
    path: "/services/",
    html: layout(c, {
      path: "/services/",
      title: `Nail Extension Prices in ${c.site.contact.city || "Chennai"}`,
      description: `Prices for ${c.config.extensionTypes.map((t) => t.name).slice(0, 4).join(", ")} nail extensions at home in Chennai, with add-ons and travel charges.`,
      body,
      jsonld: [salonLd(c), crumbs(c, [["Home", "/"], ["Services", "/services/"]])],
    }),
  };
}

export function shop(c, now) {
  const shapes = [...new Set(c.products.map((p) => p.shape).filter((s) => s && s !== "Any"))];
  const lengths = [...new Set(c.products.map((p) => p.length).filter((s) => s && s !== "Any"))];
  const chip = (group, v) => `<label class="chip"><input type="radio" name="${group}" value="${esc(v)}"${v === "" ? " checked" : ""}><span>${esc(v || "All")}</span></label>`;
  const ship = c.site.shipping;
  const body = `${pageHead(tx(c, "pages.shop.eyebrow"), tx(c, "pages.shop.title"), `${tx(c, "pages.shop.text")}${ship.freeAbove ? ` Free shipping over ${money(ship.freeAbove)}.` : ""}`)}
<section class="section"><div class="wrap">
  ${c.products.length ? `<div class="filters" id="filters">
    ${shapes.length > 1 ? `<div class="chips" role="radiogroup" aria-label="Shape">${chip("shape", "")}${shapes.map((s) => chip("shape", s)).join("")}</div>` : ""}
    ${lengths.length > 1 ? `<div class="chips" role="radiogroup" aria-label="Length">${chip("length", "")}${lengths.map((s) => chip("length", s)).join("")}</div>` : ""}
  </div>
  <div class="pgrid" id="pgrid">${customPressonCard(c)}${c.products.map((p) => productCard(c, p, now)).join("")}</div>
  <p class="muted center" id="noMatch" hidden>No sets match those filters.</p>` : `<div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><h2>New sets dropping soon</h2><p>Follow us on Instagram to hear first.</p></div>`}
</div></section>
${sizingSection(c)}`;
  return {
    path: "/shop/",
    html: layout(c, {
      path: "/shop/",
      title: "Press On Nails Online in India",
      description: `Shop reusable press-on nail sets by ${c.site.brand.name}, Chennai. Almond, coffin, stiletto and custom sizes, shipped across India.`,
      body,
      scripts: scriptsFor("shop.js"),
      jsonld: [crumbs(c, [["Home", "/"], ["Shop", "/shop/"]]), {
        "@context": "https://schema.org", "@type": "ItemList",
        itemListElement: c.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(c, `/shop/${p.slug}/`), name: p.name })),
      }],
    }),
  };
}

export function product(c, p, now) {
  const { price, unit, percentOff } = displayPrice(p, c.site, now);
  const images = (p.images || []).filter(Boolean);
  const sold = !p.madeToOrder && !(Number(p.stock) > 0);
  const path = `/shop/${p.slug}/`;
  const ask = askPrice(p);
  const wa = contactLinks(c).wa;
  const askLink = wa ? `${wa}?text=${encodeURIComponent(`Hi! What is the price of the ${p.name} press-on set? ${absUrl(c, path)}`)}` : "/contact/";
  const ship = c.site.shipping;
  const saleEnds = saleActive(c.site, now) && c.site.sale.endsAt ? String(c.site.sale.endsAt).slice(0, 10) : "";
  const avail = p.madeToOrder ? "https://schema.org/MadeToOrder" : sold ? "https://schema.org/OutOfStock" : "https://schema.org/InStock";
  const body = `<section class="section"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/shop/">Shop</a> / <span>${esc(p.name)}</span></nav>
  <div class="product" data-pid="${esc(p.id)}">
    <div class="gallery">
      <div class="gal-main">${images.length ? img(images[0], p.name, "", true) : `<svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg>`}
        <span class="badge sale" data-badge ${percentOff ? "" : "hidden"}>${percentOff}% off</span></div>
      ${images.length > 1 ? `<div class="gal-thumbs">${images.map((u, i) => `<button type="button" data-img="${esc(u)}" aria-label="Photo ${i + 1}"${i === 0 ? ' aria-current="true"' : ""}>${img(u, "")}</button>`).join("")}</div>` : ""}
    </div>
    <div class="pinfo">
      <h1>${esc(p.name)}</h1>
      ${ask ? `<p class="pprice big ask"><b data-unit>${ARTIST_QUOTES}</b></p>` : `<p class="pprice big"><b data-unit>${money(unit)}</b> <s data-was ${percentOff ? "" : "hidden"}>${money(price)}</s></p>`}
      <p class="stock" data-stock>${p.madeToOrder ? "Made to order, ships in 5 to 7 working days" : sold ? "Sold out" : Number(p.stock) <= 3 ? `Only ${Number(p.stock)} left` : "In stock"}</p>
      <div class="prose">${md(p.description)}</div>
      ${(p.shape && p.shape !== "Any") || (p.length && p.length !== "Any") ? `<dl class="specs">${p.shape && p.shape !== "Any" ? `<div><dt>Shape</dt><dd>${esc(p.shape)}</dd></div>` : ""}${p.length && p.length !== "Any" ? `<div><dt>Length</dt><dd>${esc(p.length)}</dd></div>` : ""}</dl>` : ""}
      <form class="buy" id="buyForm" data-product='${esc(JSON.stringify({ id: p.id, slug: p.slug, name: p.name, image: images[0] || "", price: p.price, salePrice: p.salePrice || 0, stock: p.stock || 0, madeToOrder: !!p.madeToOrder, sizes: p.sizes || [] }))}'>
        ${(p.sizes || []).length ? `<fieldset class="group"><legend class="label">Size</legend><div class="chips">${p.sizes.map((s, i) => `<label class="chip"><input type="radio" name="size" value="${esc(s)}"${i === 0 ? " required" : ""}><span>${esc(s)}</span></label>`).join("")}</div>
          <details class="sizing-mini"><summary>Which size am I?</summary><div class="prose">${md(c.site.sizing)}</div><a href="/shop/#sizing">See the picture guide</a></details></fieldset>` : ""}
        ${ask ? `<div class="buy-row"><a class="btn btn-primary grow" data-ask href="${esc(askLink)}" target="_blank" rel="noopener">Ask the price on WhatsApp</a></div>` : `<div class="buy-row">
          <label class="qty"><span class="sr">Quantity</span><button type="button" data-step="-1" aria-label="One less">−</button><input name="qty" type="number" min="1" max="10" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="One more">+</button></label>
          <button class="btn btn-primary grow" type="submit" ${sold ? "disabled" : ""} data-add>${sold ? "Sold out" : "Add to bag"}</button>
        </div>`}
        <p class="form-error" id="buyError" role="alert" hidden></p>
      </form>
      <ul class="perks">
        <li>${ship.freeAbove ? `Free shipping over ${money(ship.freeAbove)}, otherwise ${money(ship.flat)}` : `Shipping ${money(ship.flat)}`}</li>
        <li>${esc(ship.days)}</li>
        <li>Free kit in every order: ${esc(((c.site.kit || {}).items || []).join(", ").toLowerCase().replace(/, ([^,]*)$/, " and $1"))}</li>
        <li><a href="/shop/#sizing">Sizing guide and how to apply</a></li>
      </ul>
    </div>
  </div>
</div></section>`;
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.id,
    description: plain(p.description, 5000),
    image: images.length ? images.map((u) => (u.startsWith("/") ? absUrl(c, u) : u)) : [absUrl(c, "/logo.png")],
    brand: { "@type": "Brand", name: c.site.brand.name },
    category: "Press-on nails",
    offers: {
      "@type": "Offer",
      url: absUrl(c, path),
      priceCurrency: "INR",
      ...(ask ? {} : { price: unit }),
      ...(saleEnds ? { priceValidUntil: saleEnds } : {}),
      availability: avail,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: c.site.brand.name },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: ship.freeAbove && unit >= ship.freeAbove ? 0 : Number(ship.flat) || 0, currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: p.madeToOrder ? 5 : 2, maxValue: p.madeToOrder ? 7 : 4, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 6, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
    },
  };
  return {
    path,
    html: layout(c, {
      path,
      title: `${p.name}, Press On Nails`,
      description: plain(`${p.name}. ${p.description}`, 155),
      ogImage: images[0],
      body,
      scripts: scriptsFor("shop.js"),
      jsonld: [productLd, crumbs(c, [["Home", "/"], ["Shop", "/shop/"], [p.name, path]])],
    }),
  };
}

export function cart(c) {
  const body = `${pageHead("", "Your *bag*")}
<section class="section"><div class="wrap">
  <div id="cartApp" class="cart-app"><p class="muted">Loading your bag…</p></div>
</div></section>`;
  return {
    path: "/cart/",
    html: layout(c, {
      path: "/cart/", title: "Your bag", description: "Review your press-on order and check out.", noindex: true, body,
      scripts: scriptsFor("shop.js"),
    }),
  };
}

export function orders(c) {
  const body = `${pageHead("", "My *orders*", "Orders placed on this phone or computer.")}
<section class="section"><div class="wrap narrow">
  <div id="ordersApp" class="my-list"><p class="muted">Loading…</p></div>
</div></section>`;
  return {
    path: "/orders/",
    html: layout(c, {
      path: "/orders/", title: "My orders", description: "Track your press-on orders.", noindex: true, body,
      scripts: `<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" defer></script>\n` + scriptsFor("shop.js"),
    }),
  };
}

export function about(c) {
  const a = c.site.about;
  const photo = a.photo || "";
  const extra = (a.images || []).filter(Boolean);
  const body = `${pageHead("About me", a.title)}
<section class="section"><div class="wrap aboutme">
  <figure class="polaroid">
    <span class="tape" aria-hidden="true"></span>
    ${photo ? img(photo, `The founder of ${c.site.brand.name}`, "", true) : `<img class="logo-badge" src="/logo.webp" alt="${esc(c.site.brand.name)} logo" width="320" height="320">`}
    ${a.caption ? `<figcaption>${esc(a.caption)}</figcaption>` : ""}
    <svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg>
    <svg class="sp sp1" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp2" aria-hidden="true"><use href="#sparkle"/></svg>
  </figure>
  <article class="letter card">
    <div class="prose">${md(a.body)}</div>
    ${a.signoff || a.signature ? `<p class="signoff">${esc(a.signoff || "")}<span>${esc(a.signature || "")}</span></p>` : ""}
    <div class="hero-cta"><a class="btn btn-primary" href="/book/#book">Book your set with me</a><a class="btn btn-quiet" href="/shop/">Shop press-ons</a></div>
  </article>
</div>
${extra.length ? `<div class="wrap"><div class="about-pics strip">${extra.slice(0, 4).map((u) => img(u, c.site.brand.name)).join("")}</div></div>` : ""}
</section>
${followBand(c)}`;
  return {
    path: "/about/",
    html: layout(c, { path: "/about/", title: "About me", description: plain(a.body, 155), ogImage: photo ? (photo.startsWith("/") ? absUrl(c, photo) : photo) : "", body, jsonld: [salonLd(c), crumbs(c, [["Home", "/"], ["About", "/about/"]])] }),
  };
}

export function reviews(c) {
  const k = c.site.contact;
  const body = `${pageHead(tx(c, "pages.reviews.eyebrow"), tx(c, "pages.reviews.title"), tx(c, "pages.reviews.text"), k.googleReviewUrl ? `<div class="hero-cta"><a class="btn btn-pink" href="${esc(k.googleReviewUrl)}" rel="noopener" target="_blank">Review us on Google</a></div>` : "")}
<section class="section"><div class="wrap">
  ${c.reviews.length ? `<div class="review-grid">${c.reviews.map(reviewCard).join("")}</div>${reviewNote(c.reviews)}` : (c.site.reviewShots || []).length ? "" : `<div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><p>Reviews are on their way.</p></div>`}
  ${waShots(c)}
</div></section>
${VIEWER}`;
  return {
    path: "/reviews/",
    html: layout(c, { path: "/reviews/", title: `Reviews of ${c.site.brand.name}, Chennai`, description: `Client reviews and photos of nail extensions and press-ons by ${c.site.brand.name} in Chennai.`, body, jsonld: [crumbs(c, [["Home", "/"], ["Reviews", "/reviews/"]])] }),
  };
}

export function blog(c) {
  const body = `${pageHead(tx(c, "pages.blog.eyebrow"), tx(c, "pages.blog.title"), tx(c, "pages.blog.text"))}
<section class="section"><div class="wrap">
  ${c.posts.length ? `<div class="post-grid">${c.posts.map(postCard).join("")}</div>` : `<div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><p>First post coming soon.</p></div>`}
</div></section>`;
  return {
    path: "/blog/",
    html: layout(c, { path: "/blog/", title: "Nail Care Tips and Trends", description: `Nail care, extension aftercare and press-on tips from ${c.site.brand.name}, Chennai.`, body, jsonld: [crumbs(c, [["Home", "/"], ["Blog", "/blog/"]])] }),
  };
}

export function post(c, p) {
  const path = `/blog/${p.slug}/`;
  const date = String(p.publishedAt || "").slice(0, 10);
  const body = `<article class="section"><div class="wrap narrow">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/blog/">Blog</a> / <span>${esc(p.title)}</span></nav>
  <header class="post-head"><time datetime="${esc(date)}">${esc(prettyDate(p.publishedAt))}</time><h1>${esc(p.title)}</h1></header>
  ${p.cover ? `<div class="post-hero">${img(p.cover, p.title, "", true)}</div>` : ""}
  <div class="prose">${md(p.body)}</div>
  <div class="post-cta card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><div><h2>Ready for a new set?</h2><p>Book a home visit or browse press-ons.</p></div><div class="hero-cta"><a class="btn btn-primary" href="/book/#book">Book</a><a class="btn btn-quiet" href="/shop/">Shop</a></div></div>
</div></article>`;
  return {
    path,
    html: layout(c, {
      path, title: p.title, description: p.excerpt || plain(p.body, 155), ogImage: p.cover, body,
      jsonld: [{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, ...(date ? { datePublished: date } : {}),
        ...(p.updatedAt ? { dateModified: String(p.updatedAt).slice(0, 10) } : {}),
        image: p.cover ? [p.cover] : [absUrl(c, "/logo.png")], mainEntityOfPage: absUrl(c, path),
        author: { "@type": "Organization", name: c.site.brand.name, url: c.site.seo.siteUrl },
        publisher: { "@type": "Organization", name: c.site.brand.name, logo: { "@type": "ImageObject", url: absUrl(c, "/logo.png") } },
      }, crumbs(c, [["Home", "/"], ["Blog", "/blog/"], [p.title, path]])],
    }),
  };
}

export function contact(c) {
  const k = c.site.contact;
  const L = contactLinks(c);
  const addr = addressLine(c);
  const mapQ = encodeURIComponent(addr || `${c.site.brand.name}, ${k.city || "Chennai"}`);
  const rows = [
    L.tel && `<a class="crow card" href="${L.tel}"><b>Call</b><span>${esc(k.phone)}</span></a>`,
    L.wa && `<a class="crow card" href="${esc(L.wa)}" rel="noopener" target="_blank"><b>WhatsApp</b><span>Message us</span></a>`,
    k.email && `<a class="crow card" href="${esc(L.mail)}"><b>Email</b><span>${esc(k.email)}</span></a>`,
    L.igUrl && `<a class="crow card" href="${esc(L.igUrl)}" rel="noopener" target="_blank"><b>Instagram</b><span>@${esc(L.ig)}</span></a>`,
  ].filter(Boolean).join("");
  const hours = (k.hours || []).filter((h) => h && h.days).map((h) => `<li><span>${esc(h.days)}</span><span>${esc(h.time)}</span></li>`).join("");
  const body = `${pageHead(tx(c, "pages.contact.eyebrow"), tx(c, "pages.contact.title"), tx(c, "pages.contact.text"))}
<section class="section"><div class="wrap contact">
  <div class="contact-list">${rows || `<p class="muted">Contact details coming soon.</p>`}
    ${hours ? `<div class="card hours-card"><h3>Hours</h3><ul class="hours">${hours}</ul></div>` : ""}
    ${addr ? `<div class="card hours-card"><h3>${k.homeVisitsOnly ? "Based in" : "Studio"}</h3><p>${esc(addr)}</p>${k.googleProfileUrl ? `<a class="linkbtn" href="${esc(k.googleProfileUrl)}" rel="noopener" target="_blank">Open in Google Maps</a>` : ""}</div>` : ""}
  </div>
  <div class="mapframe card"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQ}&output=embed"></iframe></div>
</div></section>`;
  return {
    path: "/contact/",
    html: layout(c, { path: "/contact/", title: `Contact ${c.site.brand.name}, Chennai`, description: `Call, WhatsApp or message ${c.site.brand.name} for nail extensions at home in Chennai and press-on orders.`, body, jsonld: [salonLd(c), crumbs(c, [["Home", "/"], ["Contact", "/contact/"]])] }),
  };
}

export function area(c, a, now) {
  const path = `/nail-extensions-in-${a.slug}/`;
  const others = c.areas.filter((x) => x.slug !== a.slug);
  const picks = c.products.filter((p) => p.featured).slice(0, 4);
  const body = `${pageHead(`Home visits · ${a.name}`, `Nail extensions in *${a.name}*`, "", `<div class="hero-cta"><a class="btn btn-pink" href="/book/#book">Book a home visit</a><a class="btn btn-ghost" href="/services/">See prices</a></div>`)}
<section class="section"><div class="wrap narrow">
  <div class="prose">${md(a.text)}
  <p>${esc(c.config.travel.slabs?.length ? `The travel charge to ${a.name} is worked out from your exact location when you book, and you see it before you send your request.` : c.config.travel.note)}</p></div>
</div></section>
<section class="section"><div class="wrap">${priceGrid(c)}</div></section>
${picks.length ? `<section class="section"><div class="wrap"><div class="sec-head"><h2>Prefer press-ons?</h2><a class="more" href="/shop/">Shop all</a></div><div class="pgrid">${picks.map((p) => productCard(c, p, now)).join("")}</div></div></section>` : ""}
${others.length ? `<section class="section areas-sec"><div class="wrap"><h2>We also visit</h2><div class="area-chips">${others.map((x) => `<a class="area-chip" href="/nail-extensions-in-${x.slug}/">${esc(x.name)}</a>`).join("")}</div></div></section>` : ""}`;
  const ldSalon = salonLd(c);
  return {
    path,
    html: layout(c, {
      path,
      title: `Nail Extensions at Home in ${a.name} | Home Visits`,
      description: plain(`Nail extensions at home in ${a.name}. ${a.text}`, 155),
      body,
      jsonld: [ldSalon, crumbs(c, [["Home", "/"], [`Nail extensions in ${a.name}`, path]])],
    }),
  };
}

export function policies(c) {
  const p = c.site.policies;
  const sections = [["shipping", "Shipping"], ["returns", "Returns and damaged orders"], ["cancellation", "Cancellations and refunds"], ["privacy", "Privacy"], ["terms", "Terms"]];
  const k = c.site.contact;
  const body = `${pageHead(tx(c, "pages.policies.eyebrow"), tx(c, "pages.policies.title"), tx(c, "pages.policies.text"))}
<section class="section"><div class="wrap narrow">
  <nav class="toc">${sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</nav>
  ${sections.map(([id, t]) => `<section id="${id}" class="policy"><h2>${t}</h2><div class="prose">${md(p[id] || "")}</div></section>`).join("")}
  <p class="muted">Questions? ${k.email ? `Email <a href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : `<a href="/contact/">Contact us</a>`}. Business: ${esc(c.site.brand.name)}, ${esc(addressLine(c) || k.city || "Chennai")}.</p>
</div></section>`;
  return { path: "/policies/", html: layout(c, { path: "/policies/", title: "Shipping, returns and privacy", description: `Shipping, returns, cancellation, privacy and terms for ${c.site.brand.name}.`, body }) };
}

export function book(c, partial) {
  const body = `${pageHead(tx(c, "pages.book.eyebrow"), tx(c, "pages.book.title"), tx(c, "pages.book.text"), `<div class="hero-cta"><a class="btn btn-ghost btn-sm" href="#mine" id="navMine" hidden>My bookings</a><a class="btn btn-ghost btn-sm" href="#prices">Price list</a></div>`)}
${promoBand(c, true)}
${partial.replace('id="book"', `id="book" data-area="${esc(serviceArea(c))}" data-wa="${esc(c.site.contact.whatsapp || c.site.contact.phone || "")}"`)}`;
  return {
    path: "/book/",
    html: layout(c, {
      path: "/book/",
      title: `Book Nail Extensions at Home in ${serviceArea(c)}`,
      description: `Book soft gel, acrylic, PolyGel or gel overlay nail extensions at home in ${serviceArea(c)}. Share your inspo, pick a slot and see the price before you send.`,
      bodyClass: "is-book",
      body,
      scripts: `<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" defer></script>\n<script type="module" src="/app.js"></script>`,
      jsonld: [salonLd(c), crumbs(c, [["Home", "/"], ["Book", "/book/"]])],
    }),
  };
}

/** The shareable link-in-bio card: tideandteanails.in/hi */
export function hi(c) {
  const L = contactLinks(c);
  const f = c.site.follow;
  if (!L.ig || f.enabled === false) {
    return { path: "/hi/", html: `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/"><title>${esc(c.site.brand.name)}</title><a href="/">Continue</a>` };
  }
  const seconds = Math.max(2, Math.min(10, Number(f.seconds) || 3));
  const body = `<section class="hi-wrap">
  <div class="hi-card">
    <img class="hi-logo" src="/logo.webp" alt="${esc(c.site.brand.name)}" width="120" height="120">
    <svg class="bunny hi-bunny" aria-hidden="true"><use href="#bunny"/></svg>
    <svg class="sp sp1" aria-hidden="true"><use href="#sparkle"/></svg><svg class="sp sp3" aria-hidden="true"><use href="#sparkle"/></svg>
    <h1>${esc(f.message)}</h1>
    <p class="hi-handle">@${esc(L.ig)}</p>
    ${f.coupon ? `<p class="hi-coupon">Use <b>${esc(f.coupon)}</b> ${esc(f.couponNote || "on your first press-on order")}</p>` : ""}
    <a class="btn btn-pink hi-follow" id="hiFollow" href="${esc(L.igUrl)}" rel="noopener" target="_blank"><svg class="ico" aria-hidden="true"><use href="#i-ig"/></svg>Follow on Instagram</a>
    <a class="hi-skip" id="hiSkip" href="/">Continue to the site</a>
    <div class="bar hi-bar" aria-hidden="true"><span id="hiBar"></span></div>
    <p class="hi-note" id="hiNote" aria-live="polite">Taking you to the site in ${seconds}…</p>
  </div>
</section>`;
  const html = `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(c.site.brand.name)}: follow us</title>
<meta name="robots" content="noindex, follow">
<meta name="description" content="${esc(f.message)}">
<meta property="og:title" content="${esc(c.site.brand.name)}">
<meta property="og:description" content="${esc(c.site.brand.tagline)}">
<meta property="og:image" content="${esc(absUrl(c, "/logo.png"))}">
<meta property="og:url" content="${esc(absUrl(c, "/hi/"))}">
<meta name="theme-color" content="#3E0A22">
<link rel="icon" type="image/png" href="/favicon.png">
<script>/* Seen the card before? Go straight on. */try{var t=new URLSearchParams(location.search).get("to")||"/";if(!/^\\/(?!\\/)/.test(t))t="/";window.__hiTo=t;if(localStorage.getItem("tt.hi.seen"))location.replace(t)}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,500;6..96,600&family=Great+Vibes&family=Poppins:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/styles.css">
${themeCss(c)}
</head><body class="is-hi">${SPRITE}${body}
<script type="module" src="/hi.js" data-seconds="${seconds}"></script>
</body></html>`;
  return { path: "/hi/", html };
}

export function notFound(c) {
  const body = `<section class="section"><div class="wrap narrow"><div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><h1>This page hopped away</h1><p>Try the home page, the shop or book a set.</p><div class="hero-cta center"><a class="btn btn-primary" href="/">Home</a><a class="btn btn-quiet" href="/shop/">Shop</a><a class="btn btn-quiet" href="/book/#book">Book</a></div></div></div></section>`;
  return { path: "/404.html", html: layout(c, { path: "/404.html", title: "Page not found", description: "Page not found.", noindex: true, body }) };
}

export function offline(c) {
  const body = `<section class="section"><div class="wrap narrow"><div class="empty card"><svg class="bunny" aria-hidden="true"><use href="#bunny"/></svg><h1>You're offline</h1><p>Check your connection and try again. Your bag is saved on this phone.</p><a class="btn btn-primary" href="/">Try again</a></div></div></section>`;
  return { path: "/offline/", html: layout(c, { path: "/offline/", title: "Offline", description: "You're offline.", noindex: true, body }) };
}

export function sitemap(c, pages) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.filter((p) => !p.noindex).map((p) => `<url><loc>${esc(absUrl(c, p.path))}</loc><lastmod>${p.lastmod || today}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function robots(c) {
  return `User-agent: *\nAllow: /\nDisallow: /cart/\nDisallow: /orders/\nDisallow: /hi/\n\nSitemap: ${absUrl(c, "/sitemap.xml")}\n`;
}
