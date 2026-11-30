// Site checks: broken internal links, page metadata, Verify positioning, privacy and showcase metrics.
// Usage:
//   node tools/check_site.mjs                       # local checks only
//   node tools/check_site.mjs --manifest <url|file> # also compare quoted figures with the DQ showcase manifest
//   node tools/check_site.mjs --external            # also request every external link (needs network)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://sunithapatna.github.io/";
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

const pages = ["index.html", "404.html", "products/verify/index.html",
  ...fs.readdirSync(path.join(ROOT, "projects")).filter((d) => d !== "_template").map((d) => `projects/${d}/index.html`)];
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

// ---------- internal links and assets
const external = new Set();
function resolveLocal(from, ref) {
  let url = ref.split("#")[0].split("?")[0];
  if (!url) return null;
  if (url.startsWith(SITE)) url = "/" + url.slice(SITE.length);
  if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url)) return null;
  const base = url.startsWith("/") ? ROOT : path.dirname(path.join(ROOT, from));
  let target = path.join(base, url);
  if (url.endsWith("/") || !path.extname(target)) target = path.join(target, "index.html");
  return target;
}
// Paths served by other repositories under the same domain (project sites)
const OTHER_REPOS = ["/automated-data-quality-framework/", "/enterprise-project-portfolio-dashboard/"];
for (const p of pages) {
  // Ignore comments and preconnect/dns-prefetch hints (they name hosts, not pages)
  const html = read(p).replace(/<!--[\s\S]*?-->/g, "").replace(/<link[^>]+rel="(?:preconnect|dns-prefetch)"[^>]*>/g, "");
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const ref = m[1];
    if (ref.startsWith("#")) {
      const id = ref.slice(1);
      if (id && !html.includes(`id="${id}"`)) fail(p, `link to missing anchor ${ref}`);
      continue;
    }
    if (/^https?:/.test(ref) && !ref.startsWith(SITE)) { external.add(ref); continue; }
    if (ref.startsWith(SITE) && OTHER_REPOS.some((r) => ref.slice(SITE.length - 1).startsWith(r))) { external.add(ref); continue; }
    const t = resolveLocal(p, ref);
    if (t && !fs.existsSync(t)) fail(p, `broken link ${ref}`);
  }
  if (/\[\[|lorem ipsum|TODO|TBD|placeholder/i.test(strip(html))) fail(p, "placeholder text");
}

// ---------- metadata on every indexable page
for (const p of pages.filter((x) => x !== "404.html")) {
  const html = read(p);
  for (const [name, re] of [["title", /<title>[^<]{10,}<\/title>/], ["description", /<meta name="description" content="[^"]{50,}"/],
    ["canonical", /<link rel="canonical" href="https:\/\/sunithapatna\.github\.io\//], ["og:title", /<meta property="og:title" content="[^"]+"/],
    ["og:description", /<meta property="og:description" content="[^"]+"/], ["og:image", /<meta property="og:image" content="https:[^"]+"/]]) {
    if (!re.test(html)) fail(p, `missing or short ${name}`);
  }
  if (!/<html lang="en/.test(html)) fail(p, "missing lang attribute");
}
const sitemap = read("sitemap.xml");
for (const p of pages.filter((x) => x !== "404.html")) {
  const url = SITE + p.replace(/index\.html$/, "");
  if (!sitemap.includes(`<loc>${url}</loc>`)) fail("sitemap.xml", `missing ${url}`);
}

// ---------- Verify positioning (approved text; no unconfirmed capability claims)
const APPROVED = "Verify by OnTech Consulting is a proprietary immigration document verification application designed for Regulated Canadian Immigration Consultants (RCICs). It compares completed immigration applications against supporting documents and generates structured comparison reports highlighting discrepancies for consultant review before submission.";
const home = read("index.html"), verify = read("products/verify/index.html");
if (!home.includes(APPROVED)) fail("index.html", "Verify card does not use the approved description");
if (!verify.includes(`<p class="cs-lede">${APPROVED}</p>`)) fail("products/verify/index.html", "lede is not the approved description");
if (!verify.includes(`<meta name="description" content="${APPROVED}"`)) fail("products/verify/index.html", "meta description is not the approved description");
const verifyCard = home.slice(home.indexOf('id="products"'), home.indexOf("<!-- ARCHITECTURE"));
for (const [where, text] of [["Verify card", strip(verifyCard)], ["Verify page", strip(verify)]]) {
  for (const bad of [/\bintelligen/i, /\bAI\b/, /\bOCR\b/i, /\bLLM/i, /machine learning/i, /quality gate/i, /quality score/i, /data migrations?/i, /private pilot/i]) {
    if (bad.test(text)) fail(where, `contains unapproved wording ${bad}`);
  }
}

// ---------- privacy: no email addresses or phone numbers in any page
for (const p of pages) {
  const text = strip(read(p));
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(text)) fail(p, "contains an email address");
  if (/(\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/.test(text)) fail(p, "contains a phone number");
}

// ---------- pre-rendered project cards match data.js and every project has a case study page
const ctx = { window: {} };
vm.runInNewContext(read("assets/js/data.js"), ctx);
for (const pr of ctx.window.SITE_DATA.projects.filter((x) => x.status !== "building")) {
  if (!home.includes(`<h3>${pr.title.replace(/&/g, "&amp;")}</h3>`)) fail("index.html", `project card not pre-rendered: ${pr.title}`);
  if (pr.caseStudy && !fs.existsSync(path.join(ROOT, pr.caseStudy, "index.html"))) fail("data.js", `missing case study ${pr.caseStudy}`);
  if (pr.image && !fs.existsSync(path.join(ROOT, pr.image))) fail("data.js", `missing image ${pr.image}`);
}

// ---------- showcase figures quoted on the site match the published Data Quality Framework manifest
const manifestRef = arg("--manifest");
if (manifestRef) {
  const m = /^https?:/.test(manifestRef) ? await (await fetch(manifestRef)).json() : JSON.parse(fs.readFileSync(manifestRef, "utf8"));
  const cs = strip(read("projects/automated-data-quality-framework/index.html"));
  const data = read("assets/js/data.js");
  const want = [m.baseline.overall_score.toFixed(1), m.metrics.overall_score.toFixed(1), m.metrics.records_loaded.toLocaleString("en-US"),
    `${m.metrics.passed} of ${m.metrics.checks}`];
  for (const w of want) if (!cs.includes(w)) fail("DQ case study", `does not quote showcase figure ${w}`);
  if (!data.includes(`${m.baseline.overall_score.toFixed(1)} → ${m.metrics.overall_score.toFixed(1)}`)) fail("data.js", "DQ card score change differs from the showcase manifest");
}

// ---------- optional: external links respond
if (process.argv.includes("--external")) {
  for (const url of external) {
    try {
      const r = await fetch(url, { method: "GET", redirect: "follow" });
      if (r.status >= 400 && r.status !== 999 && r.status !== 429) fail("external", `${url} returned ${r.status}`);
    } catch (e) { fail("external", `${url} failed: ${e.message}`); }
  }
}

console.log(`Checked ${pages.length} pages, ${external.size} external links listed${process.argv.includes("--external") ? " and requested" : ""}.`);
if (problems.length) { console.log(problems.map((x) => "  - " + x).join("\n")); process.exit(1); }
console.log("No problems found.");
