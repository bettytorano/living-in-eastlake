// Builds eastlake-market-report.html from tools/market-data.json and the life-in-eastlake.html shell.
// Each month: update tools/market-data.json with Betty's MLS numbers, then run:
//   node tools/build-market-report.js
// Empty (null) numbers show as "—". Do not publish a month with empty numbers.
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "market-data.json"), "utf8"));
const src = fs.readFileSync(path.join(ROOT, "life-in-eastlake.html"), "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const has = (v) => v !== null && v !== undefined && v !== "";
const money = (v) => (has(v) ? "$" + Math.round(v).toLocaleString("en-US") : "—");
const num = (v) => (has(v) ? Number(v).toLocaleString("en-US") : "—");
const pct = (v) => (has(v) ? Number(v).toFixed(1).replace(/\.0$/, "") + "%" : "—");
const change = (v, unit = "%") => {
  if (!has(v)) return "";
  const n = Number(v);
  const dir = n > 0 ? "up" : n < 0 ? "down" : "flat";
  const arrow = n > 0 ? "▲" : n < 0 ? "▼" : "■";
  return `<span class="mk-chg mk-${dir}">${arrow} ${Math.abs(n).toFixed(1).replace(/\.0$/, "")}${unit} vs. a year ago</span>`;
};

const O = D.overall;
const missing = [O.median_price, O.homes_sold, O.avg_dom].some((v) => !has(v));
if (missing) console.warn("WARNING: overall numbers are empty. Preview only, do not publish.");

const TITLE = `Eastlake Real Estate Market Report: ${D.month}`;
const DESC = `${D.month} Eastlake, Chula Vista home sales: median sale price, homes sold, days on market, and single-family vs. condo prices, for all of Eastlake and each neighborhood.`;
const URL = "https://sellingeastlake.com/eastlake-market-report";

const tiles = [
  ["Median sale price", money(O.median_price), change(O.median_price_yoy)],
  ["Homes sold", num(O.homes_sold), change(O.homes_sold_yoy)],
  ["Average days on market", has(O.avg_dom) ? num(O.avg_dom) + " days" : "—", has(O.avg_dom_lastyear) ? `<span class="mk-chg mk-flat">${num(O.avg_dom_lastyear)} days a year ago</span>` : ""],
  ["Sale price vs. list price", pct(O.sale_to_list_pct), `<span class="mk-chg mk-flat">Sale price as a share of the final list price</span>`],
  ["Single-family homes", money(O.sfr_median), has(O.sfr_sold) ? `<span class="mk-chg mk-flat">Median of ${num(O.sfr_sold)} sold</span>` : ""],
  ["Condos &amp; townhomes", money(O.condo_median), has(O.condo_sold) ? `<span class="mk-chg mk-flat">Median of ${num(O.condo_sold)} sold</span>` : ""],
];
const tileHTML = tiles.map(([k, v, c]) => `<div class="mk-tile"><span class="mk-k">${k}</span><strong>${v}</strong>${c}</div>`).join("\n      ");

const short = (v) => (v >= 1e6 ? "$" + (v / 1e6).toFixed(2).replace(/0$/, "") + "M" : "$" + Math.round(v / 1000) + "K");
const range = (n) => (has(n.low) && has(n.high) ? (n.low === n.high ? short(n.low) : `${short(n.low)} – ${short(n.high)}`) : "—");
const rows = D.neighborhoods.map((n) => `<tr><th scope="row">${esc(n.name)}</th><td>${money(n.median_price)}</td><td>${num(n.sold)}</td><td>${has(n.dom) ? num(n.dom) : "—"}</td><td>${range(n)}</td></tr>`).join("\n          ");

const priceAns = has(O.median_price)
  ? `In ${D.month}, the median sale price in Eastlake, Chula Vista was ${money(O.median_price)}${has(O.homes_sold) ? `, across ${num(O.homes_sold)} homes sold` : ""}. ${has(O.sfr_median) && has(O.condo_median) ? `Single-family homes had a median of ${money(O.sfr_median)}, and condos and townhomes a median of ${money(O.condo_median)}. ` : ""}Prices vary a lot by neighborhood, size and lot. See the neighborhood table on this page, or request a free home value for a specific home.`
  : `Prices vary a lot by neighborhood, home size, lot and views, from condos and townhomes to large single-family homes. This report shows the latest monthly median sale price for Eastlake and each neighborhood.`;
const speedAns = has(O.avg_dom)
  ? `In ${D.month}, Eastlake homes that sold spent an average of ${num(O.avg_dom)} days on the market${has(O.sale_to_list_pct) ? `, and sold for about ${pct(O.sale_to_list_pct)} of their list price` : ""}. Pricing, condition and presentation make a big difference for any one home.`
  : `This report tracks the average days on market each month for Eastlake homes that sold. Pricing, condition and presentation make a big difference for any one home.`;
const FAQ = [
  ["How much do homes cost in Eastlake, Chula Vista?", priceAns],
  ["How fast are homes selling in Eastlake?", speedAns],
  ["Is now a good time to sell my Eastlake home?", "It depends on your plans, your home and what's selling near you right now. The numbers in this report show the overall market, but the best answer for your home comes from recent sales on your street and in your neighborhood. Betty Torano prepares a free, no-obligation home value report for any Eastlake home."],
  ["Where do these Eastlake market numbers come from?", `${D.source} Numbers are reviewed by Betty Torano, an Eastlake REALTOR® and resident since 1987, and updated monthly. Figures for small neighborhoods can swing a lot from month to month when only a few homes sell.`],
];

const pastHTML = D.past.length
  ? `<ul class="mk-past">${D.past.map((p) => `<li><a href="${esc(p.url)}">${esc(p.month)}</a></li>`).join("")}</ul>`
  : `<p class="shop-note">This is the first monthly report. Past months will be listed here.</p>`;

// ---------- assemble ----------
const head = src.slice(0, src.indexOf("<!-- schema:start -->"))
  .replace(/<title>.*?<\/title>/, `<title>${esc(TITLE)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(DESC)}`)
  .replace(/(<link rel="canonical" href=")[^"]*/, `$1${URL}`)
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(TITLE)}`)
  .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(DESC)}`)
  .replace(/(<meta property="og:url" content=")[^"]*/, `$1${URL}`);
const i0 = src.indexOf('<script type="application/ld+json">') + 35;
const g = JSON.parse(src.slice(i0, src.indexOf("</script>", i0)));
const keep = g["@graph"].filter((n) => ["RealEstateAgent", "Person", "WebSite"].includes(n["@type"]));
keep.push({ "@type": "WebPage", "@id": URL + "#webpage", url: URL, name: TITLE, description: DESC, isPartOf: { "@id": "https://sellingeastlake.com/#website" }, about: { "@type": "Place", name: "Eastlake, Chula Vista, CA" }, author: { "@id": "https://sellingeastlake.com/#betty" }, dateModified: D.reviewed, inLanguage: "en-US", breadcrumb: { "@id": URL + "#breadcrumb" } });
keep.push({ "@type": "BreadcrumbList", "@id": URL + "#breadcrumb", itemListElement: [{ "@type": "ListItem", position: 1, name: "Living in Eastlake", item: "https://sellingeastlake.com/" }, { "@type": "ListItem", position: 2, name: "Eastlake Market Report", item: URL }] });
keep.push({ "@type": "FAQPage", "@id": URL + "#faq", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const schema = `<!-- schema:start -->\n  <script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@graph": keep }, null, 2)}\n  </script>\n<!-- schema:end -->\n`;
const header = src.slice(src.indexOf("</head>"), src.indexOf("<main>") + 6);
const tail = src.slice(src.indexOf('<section class="plan-band">')).replace(/plan-life-/g, "plan-mkt-");

const main = `
<section class="faq-hero mk-hero">
  <img class="faq-hero-img" src="/assets/img/eastlake-greens-golf.jpg" alt="Eastlake Greens homes along the golf course on a sunny day" width="1200" height="799" fetchpriority="high">
  <div class="wrap faq-hero-inner">
    <span class="eyebrow">Eastlake market report</span>
    <h1>Eastlake Home Sales: ${esc(D.month)}</h1>
    <p class="lead">What homes sold for in Eastlake, Chula Vista last month, how fast they sold, and how each neighborhood compares. Updated every month.</p>
    <p class="reviewed">By Betty Torano, REALTOR® · Eastlake resident since 1987 · Last reviewed ${esc(D.reviewedLabel)}</p>
  </div>
</section>

<section class="section" id="snapshot">
  <div class="wrap">
    <span class="eyebrow">${esc(D.month)} at a glance</span>
    <h2>All of Eastlake</h2>
    <div class="mk-tiles">
      ${tileHTML}
    </div>${has(O.active_listings) ? `
    <p class="mk-active"><strong>${num(O.active_listings)}</strong> Eastlake homes are for sale right now. <a href="https://bettytorano.com/neighborhood/158384753/eastlake" rel="noopener" target="_blank">See them →</a></p>` : ""}
  </div>
</section>
${has(D.note) ? `
<section class="section alt" id="bettys-take">
  <div class="wrap mk-take">
    <picture class="mk-take-photo"><source srcset="/assets/img/betty-torano-about-2.webp" type="image/webp"><img src="/assets/img/betty-torano-about-2.png" alt="Betty Torano" width="600" height="652" loading="lazy"></picture>
    <div>
      <span class="eyebrow">Betty's take</span>
      <h2>What This Means Right Now</h2>
      <blockquote class="mk-quote">${D.note.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join("")}<cite>Betty Torano</cite></blockquote>
    </div>
  </div>
</section>` : ""}

<section class="section${has(D.note) ? "" : " alt"}" id="neighborhoods">
  <div class="wrap">
    <span class="eyebrow">Neighborhood by neighborhood</span>
    <h2>${esc(D.month)} Sales by Eastlake Neighborhood</h2>
    <div class="mk-table-wrap">
      <table class="mk-table">
        <thead><tr><th scope="col">Neighborhood</th><th scope="col">Median sale price</th><th scope="col">Homes sold</th><th scope="col">Average days on market</th><th scope="col">Price range</th></tr></thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
    <p class="shop-note">When only a few homes sell in a neighborhood, its numbers can swing a lot from month to month. "—" means no sales that month. <a href="/neighborhoods">Learn about each neighborhood →</a></p>
  </div>
</section>

<section class="section alt" id="what-it-means">
  <div class="wrap">
    <span class="eyebrow">Using this report</span>
    <h2>What the Numbers Mean for You</h2>
    <div class="grid grid-2">
      <div class="card"><span class="tag">Selling</span><h3>Thinking of selling?</h3><p>The median tells you about the whole market, not your home. Your upgrades, lot, view and street matter. I'll prepare a free, private home value using recent sales near you.</p><p><a class="btn btn-square" href="/home-value">Get my home value <span aria-hidden="true">→</span></a></p></div>
      <div class="card"><span class="tag">Buying</span><h3>Thinking of buying?</h3><p>Days on market and sale-to-list price show how much room there is to negotiate. Remember to compare HOA dues and Mello-Roos too, since they change the monthly cost of each home.</p><p><a class="btn secondary" href="/buyers-guide">Read the buyer's guide</a></p></div>
    </div>
  </div>
</section>

<!-- faq:start -->
<section class="section" id="faq">
  <div class="wrap faq">
    <span class="eyebrow">Questions, answered</span>
    <h2>Eastlake Market Questions</h2>
${FAQ.map(([q, a]) => `    <details>\n      <summary>${esc(q)}</summary>\n      <p>${esc(a)}</p>\n    </details>`).join("\n")}
    <p class="faq-more"><a href="/eastlake-faq">See all Eastlake questions, answered →</a></p>
  </div>
</section>
<!-- faq:end -->

<section class="section alt" id="about-report">
  <div class="wrap split">
    <div>
      <span class="eyebrow">About this report</span>
      <h2>Where the Numbers Come From</h2>
      <p>${esc(D.source)} I review the numbers myself each month. Median means half of the homes sold for more and half for less, so one very large or very small sale doesn't throw it off. Days on market is the average for all homes sold that month.</p>
    </div>
    <div>
      <h3>Past reports</h3>
      ${pastHTML}
    </div>
  </div>
</section>
`;

const out = head + schema + header + main + tail;
fs.writeFileSync(path.join(ROOT, "eastlake-market-report.html"), out);
// ---------- home page banner (index.html, between market-band markers) ----------
const band = `<!-- market-band:start -->
<section class="mkt-band" aria-label="Eastlake market this month">
  <div class="wrap mkt-band-inner">
    <div class="mkt-band-head">
      <span class="eyebrow">Eastlake market · ${esc(D.month)}</span>
      <h2>What Eastlake Homes Sold For Last Month</h2>
    </div>
    <dl class="mkt-band-stats">
      <div><dt>Median sale price</dt><dd>${money(O.median_price)}</dd></div>
      <div><dt>Homes sold</dt><dd>${num(O.homes_sold)}</dd></div>
      <div><dt>Average days on market</dt><dd>${has(O.avg_dom) ? num(O.avg_dom) : "—"}</dd></div>
    </dl>
    <a class="btn btn-square" href="/eastlake-market-report">See the full report <span aria-hidden="true">→</span></a>
  </div>
</section>
<!-- market-band:end -->`;
const idxPath = path.join(ROOT, "index.html");
let idx = fs.readFileSync(idxPath, "utf8");
const bandRe = /<!-- market-band:start -->[\s\S]*?<!-- market-band:end -->/;
if (bandRe.test(idx)) {
  if (!missing) idx = idx.replace(bandRe, band);
  else idx = idx.replace(bandRe, "<!-- market-band:start -->\n<!-- market-band:end -->");
  fs.writeFileSync(idxPath, idx);
} else console.warn("WARNING: market-band markers not found in index.html");

console.log("ok", D.month, missing ? "(EMPTY NUMBERS - preview only)" : "");
