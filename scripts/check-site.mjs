/**
 * check-site.mjs — ビルド結果（dist/）がサイト構成の決まりを守っているかを調べる
 * 使い方: npm run build && npm run check
 * 設計書: docs/superpowers/specs/2026-12-13-site-redesign-design.md
 * Node 標準モジュールだけを使う（パッケージを足さない）
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const FORM_SCRIPT = path.join(ROOT, "scripts", "create-contact-form.gs");

if (!fs.existsSync(DIST)) {
  console.error("dist/ がありません。先に npm run build を実行してください。");
  process.exit(1);
}

/** dist/ 以下の .html を { rel, html } で集める */
function collectHtml(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectHtml(p));
    else if (ent.name.endsWith(".html")) {
      out.push({ rel: path.relative(DIST, p).split(path.sep).join("/"), html: fs.readFileSync(p, "utf8") });
    }
  }
  return out;
}

const pages = collectHtml(DIST);
const byRel = new Map(pages.map((p) => [p.rel, p.html]));
const isRedirect = (html) => /http-equiv="refresh"/i.test(html);
const contentPages = pages.filter((p) => !isRedirect(p.html) && p.rel !== "404.html");
const read = (rel) => byRel.get(rel) ?? "";

const results = [];
function check(name, fn) {
  const problems = [];
  try {
    fn((msg) => problems.push(msg));
  } catch (e) {
    problems.push(`例外: ${e.message}`);
  }
  results.push({ name, problems });
}

function forbid(fail, list, words) {
  for (const { rel, html } of list) {
    for (const w of words) if (html.includes(w)) fail(`${rel} に「${w}」`);
  }
}
function require_(fail, rel, words) {
  const html = read(rel);
  if (!html) return fail(`${rel} がありません`);
  for (const w of words) if (!html.includes(w)) fail(`${rel} に「${w}」がない`);
}

check("no-note", (fail) => forbid(fail, pages, ["note.com", "メンバーシップ"]));

check("no-old-terms", (fail) =>
  forbid(fail, pages, ["AI駆動", "月¥10〜30万", "¥100,000", "¥300,000", "講座"]),
);

// 確かめられない実績を言い切る文言（2026-12 最終レビューで指摘）
check("no-unverified-claims", (fail) =>
  forbid(fail, pages, ["自走した企業", "過去案件", "30〜200名"]),
);

check("pages-exist", (fail) => {
  for (const rel of [
    "index.html",
    "services/ojt/index.html",
    "services/engineer/index.html",
    "consult/index.html",
    "support/index.html",
    "diagnose/index.html",
    "about/index.html",
    "privacy/index.html",
  ]) {
    if (!byRel.has(rel)) fail(`${rel} がありません`);
  }
});

check("pages-gone", (fail) => {
  for (const p of ["slide-preview", "thumbnail-preview", "og-default-preview", "og-default-preview.html"]) {
    if (fs.existsSync(path.join(DIST, p))) fail(`dist/${p} が残っている`);
  }
});

check("redirects", (fail) => {
  const t = read("training/index.html");
  if (!isRedirect(t) || !t.includes("/services/engineer/")) fail("training/ が /services/engineer/ への転送になっていない");
  for (const rel of ["courses/index.html", ...["roadmap", "lv1", "lv2", "lv3", "lv4"].map((s) => `courses/${s}/index.html`)]) {
    const h = read(rel);
    if (!isRedirect(h) || !h.includes('url=/"')) fail(`${rel} が / への転送になっていない`);
  }
});

check("nav", (fail) => {
  const hrefs = ["/services/ojt/", "/services/engineer/", "/support/", "/about/", "/consult/"];
  for (const { rel, html } of contentPages) {
    for (const h of hrefs) if (!html.includes(`href="${h}"`)) fail(`${rel} に href="${h}" がない`);
  }
});

check("consult-links", (fail) => {
  for (const { rel, html } of pages) {
    if (rel !== "consult/index.html" && html.includes("docs.google.com/forms")) fail(`${rel} にフォームへの直リンク`);
  }
  const c = read("consult/index.html");
  const links = [...c.matchAll(/<a\b[^>]*docs\.google\.com\/forms[^>]*>/g)].map((m) => m[0]);
  if (links.length === 0) fail("consult/ にフォームへのリンクがない");
  for (const a of links) if (!a.includes('target="_blank"')) fail("consult/ のフォームリンクに target=\"_blank\" がない");
});

function existsInDist(href) {
  const clean = href.split(/[?#]/)[0];
  if (clean === "/") return byRel.has("index.html");
  const rel = clean.replace(/^\//, "");
  if (rel.endsWith("/")) return byRel.has(`${rel}index.html`);
  return byRel.has(`${rel}/index.html`) || byRel.has(`${rel}.html`) || fs.existsSync(path.join(DIST, rel));
}

check("internal-links", (fail) => {
  for (const { rel, html } of pages) {
    for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
      const href = m[1];
      if (href.startsWith("//")) continue;
      const base = href.split(/[?#]/)[0];
      if (/\.[a-z0-9]+$/i.test(base)) continue; // 静的ファイル
      if (!existsInDist(href)) fail(`${rel} → ${href} が存在しない`);
    }
  }
});

check("no-cto-heading", (fail) => {
  for (const { rel, html } of pages) {
    for (const m of html.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g)) {
      if (m[2].includes("社外CTO")) fail(`${rel} の見出しに「社外CTO」`);
    }
  }
});

check("support-price", (fail) =>
  require_(fail, "support/index.html", [
    "¥120,000", "¥180,000", "¥240,000", "20時間", "30時間", "40時間", "¥50,000", "税抜", "最低契約 1ヶ月", "いつでも解約可能",
  ]),
);

check("top-price", (fail) => require_(fail, "index.html", ["月¥12〜24万"]));

check("engineer-page", (fail) =>
  require_(fail, "services/engineer/index.html", ["合計10時間", "2時間×5回", "GitHub", "Cloudflare", "Claude Code の応用"]),
);

check("ojt-page", (fail) =>
  require_(fail, "services/ojt/index.html", ["社長の分身ファイル", "経営ダッシュボード", "スマホ", "代表"]),
);

check("diagnose-links", (fail) => {
  const d = read("diagnose/index.html");
  if (!d) return fail("diagnose/index.html がありません");
  for (const w of ["/services/ojt/", "/services/engineer/", "/support/", "/consult/"]) if (!d.includes(w)) fail(`diagnose/ に ${w} がない`);
  for (const w of ["/training/", "/courses/"]) if (d.includes(w)) fail(`diagnose/ に ${w} が残っている`);
});

// 事前シートの結果カードは JS で作られるため、渡している設定と判定表を直接調べる
check("diagnose-config", (fail) => {
  const d = read("diagnose/index.html");
  const m = d.match(/window\.DIAGNOSE_CONFIG = (\{.*?\});/s);
  if (!m) return fail("diagnose/ に window.DIAGNOSE_CONFIG がない");
  const cfg = JSON.parse(m[1]);
  if (cfg.consultPath !== "/consult/") fail(`consultPath が ${cfg.consultPath}`);
  const expected = { ojt: "/services/ojt/", engineer: "/services/engineer/", support: "/support/" };
  for (const [key, href] of Object.entries(expected)) {
    const card = cfg.menuCards?.[key];
    if (!card) fail(`menuCards.${key} がない`);
    else if (card.href !== href) fail(`menuCards.${key}.href が ${card.href}（期待 ${href}）`);
  }
  const recs = [...d.matchAll(/recommend: '([a-z]+)'/g)].map((x) => x[1]);
  if (recs.length !== 4) fail(`LEVELS の recommend が ${recs.length} 件（期待 4）`);
  for (const r of recs) if (!(r in expected)) fail(`recommend '${r}' は存在しないメニュー`);
});

// ①② の料金は「別途お見積もり」（2026-12-13 代表決定）
check("estimate-price", (fail) => {
  for (const f of ["index.html", "services/ojt/index.html", "services/engineer/index.html"]) {
    const h = read(f);
    if (!h.includes("別途お見積もり")) fail(`${f} に「別途お見積もり」がない`);
    if (h.includes("要検討")) fail(`${f} に「要検討」が残っている（別途調整に）`);
  }
});

check("form-script", (fail) => {
  // 反映用の関数（古い項目名を探すために旧称を含む）とコメント行は対象外。利用者に見える文言だけを調べる
  const src = fs.readFileSync(FORM_SCRIPT, "utf8");
  const cut = src.indexOf("function runUpdateForRedesign202612");
  const g = (cut >= 0 ? src.slice(0, cut) : src)
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join("\n");
  for (const w of ["note.com", "AI駆動"]) if (g.includes(w)) fail(`create-contact-form.gs に「${w}」`);
});

let failed = 0;
for (const r of results) {
  if (r.problems.length === 0) continue;
  failed++;
  const shown = r.problems.slice(0, 8);
  console.log(`FAIL ${r.name}: ${shown.join(" / ")}${r.problems.length > shown.length ? ` / …ほか${r.problems.length - shown.length}件` : ""}`);
}
if (failed > 0) {
  console.log(`NG: ${failed}/${results.length} checks failed`);
  process.exit(1);
}
console.log(`OK: ${results.length} checks`);
