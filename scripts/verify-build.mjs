#!/usr/bin/env node
/**
 * Smoke test over dist/ after a build.
 *
 * Every page on this site is a raw HTML string handed to set:html, so a build
 * that silently drops four homepage sections, leaks a placeholder comment, or
 * ships a legal placeholder still exits 0. This is what catches that.
 *
 * Wired into `npm run build`, so Netlify runs it on every deploy.
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = "dist";
const errors = [];
const warnings = [];

function fail(page, msg) {
  errors.push(`${page}: ${msg}`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

if (!existsSync(DIST)) {
  console.error("verify-build: dist/ does not exist. Run the build first.");
  process.exit(1);
}

const pages = walk(DIST).filter((f) => f.endsWith(".html"));

if (pages.length === 0) {
  console.error("verify-build: no HTML pages found in dist/.");
  process.exit(1);
}

/** Pages that must exist, and a string that proves the page actually rendered. */
const REQUIRED = {
  // One proof per home page section (043), including the three spliced
  // components: price-calc, rblock-card and paper-small.
  "dist/index.html": ["price-calc", "home-strip-grid", "monthly-grid", "rblock-card", "paper-small", "home-direct-card", "free-review-form", "form-name"],
  // "testimonials" was the RecentWork grid spliced in at that marker. The grid
  // repeated /web-design's portfolio and came off in December 2026, so the
  // proof is now the bands that remain either side of the splice.
  "dist/about.html": ["founder", "process", "team", "prose-band", "final-cta"],
  "dist/pricing.html": ["plan-name", "plan-price"],
  "dist/contact.html": ["data-netlify", "form-name", 'id="quote"'],
  // Was "owner-photo-inline" until the initials badge was removed. These two
  // are the spliced-in components, so they still prove the partial rendered.
  "dist/web-design.html": ['id="work"', "trades-and-cities", "areas-served", "cross-link"],
  "dist/local-seo.html": ["areas-served", "cross-link"],
  "dist/white-label-seo.html": ["svc-grid", "rblock-card", "final-cta"],
  "dist/multi-location-seo.html": ["svc-grid", "rblock-card", "final-cta"],
  "dist/case-studies/universal-environmental-services.html": ["cs-stats", "data-rblock-bars", "cs-table", "work-shot-frame", "ref=ues-case-study"],
  "dist/technical-seo.html": ["svc-grid", "code-art", "final-cta"],
  "dist/blog.html": ["blog-index-grid"],
  "dist/terms.html": ["guarantee"],
  "dist/privacy.html": ["Service providers"],
  "dist/404.html": ["error-title"],
  "dist/thanks.html": ["page-header"],
};

for (const [page, needles] of Object.entries(REQUIRED)) {
  if (!existsSync(page)) {
    fail(page, "missing from the build");
    continue;
  }
  const html = readFileSync(page, "utf8");
  for (const needle of needles) {
    if (!html.includes(needle)) fail(page, `expected content missing: ${needle}`);
  }
}

// Every trade page shows its example first screen, and nothing in it is a real
// control (048).
for (const page of pages.filter((p) => /web-design-for-[^/]+\.html$/.test(p))) {
  const screen = readFileSync(page, "utf8").match(/<figure class="tex">[\s\S]*?<\/figure>/);
  if (!screen) fail(relative(".", page), "the example first screen is missing");
  else if (/<(a|button|input|select|textarea|form)\b/.test(screen[0])) {
    fail(relative(".", page), "the example first screen holds a real link, button or field");
  }
}

// Every trade and city page shows the UES results block.
for (const page of pages.filter((p) => /web-design-[^/]+\.html$/.test(p))) {
  if (!readFileSync(page, "utf8").includes('class="rblock-card')) {
    fail(relative(".", page), "the UES results block is missing");
  }
}

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const rel = relative(".", page);
  // Structural checks must not see CSS or JS. Inlined <style> blocks contain
  // SVG data-URIs, which otherwise look like unhidden inline SVG elements.
  const markup = html
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

  // .dtitle is the title printed on a paper illustration and has no style
  // anywhere else. A find and replace once put it on this site's card titles
  // and FAQ questions, which then showed as plain text for a day.
  const paperTitles = (markup.match(/class="dtitle"/g) || []).length;
  const papers = (markup.match(/class="paperwrap[ "]/g) || []).length;
  if (paperTitles > papers) fail(rel, `${paperTitles} .dtitle for ${papers} paper(s): a heading outside a paper lost its tag`);

  // A renamed placeholder comment would otherwise ship to production as-is.
  const leaked = markup.match(/<!--[A-Z][A-Z0-9_]{3,}-->/g);
  if (leaked) fail(rel, `leaked placeholder comment(s): ${[...new Set(leaked)].join(", ")}`);

  // The UES case study moved from the portfolio site to this one (050).
  if (html.includes("web-developer-project-ues")) fail(rel, "links to the old UES case study");

  // Exactly one h1 per page.
  const h1s = (markup.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(rel, `expected exactly 1 <h1>, found ${h1s}`);

  // Heading levels must not skip (h2 -> h4), and the outline must open at h1.
  const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  if (levels.length && levels[0] !== 1) {
    fail(rel, `first heading on the page is h${levels[0]}, expected h1`);
  }
  let prev = 1;
  for (const level of levels) {
    if (level > prev + 1) {
      fail(rel, `heading level skips from h${prev} to h${level}`);
      break;
    }
    prev = level;
  }

  // Content placeholders that must never reach production.
  for (const marker of ["[BUYOUT AMOUNT]", "TODO(owner)", "lorem ipsum"]) {
    if (html.includes(marker)) fail(rel, `unresolved placeholder: ${marker}`);
  }

  // Control characters, which a bad scripted edit can introduce invisibly.
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(html)) {
    fail(rel, "contains control characters");
  }

  // Every page needs a title, a description and a canonical (except 404).
  if (!/<title>[^<]{10,}<\/title>/.test(html)) fail(rel, "missing or too-short <title>");
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) {
    fail(rel, "missing or too-short meta description");
  }
  if (!rel.includes("404") && !/<link rel="canonical"/.test(html)) {
    fail(rel, "missing canonical link");
  }

  // Titles over ~60 chars get truncated in search results. Measured on the decoded
  // text: an apostrophe ships as &#39; and an ampersand as &amp;, so counting the
  // raw markup reported a title five characters longer than the one Google shows.
  const title = html.match(/<title>([^<]*)<\/title>/);
  if (title) {
    const shown = title[1]
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
    if (shown.length > 62) {
      warnings.push(`${rel}: <title> is ${shown.length} chars, likely truncated in search results`);
    }
  }


  // Nested anchors are invalid and the parser silently shreds the surrounding
  // markup. This shipped live once, on the contact page's first card.
  let depth = 0;
  let nested = false;
  for (const m of markup.matchAll(/<a\b[^>]*>|<\/a>/g)) {
    if (m[0] === "</a>") depth = Math.max(0, depth - 1);
    else if (++depth > 1) { nested = true; break; }
  }
  if (nested) fail(rel, "nested <a> elements");

  // Decorative inline SVGs must stay hidden from screen readers. 400+ of these
  // are hand-pasted, so a copy-paste regresses it silently.
  const svgs = [...markup.matchAll(/<svg\b[^>]*>/g)].map((m) => m[0]);
  const unhidden = svgs.filter(
    (tag) => !/aria-hidden|aria-label|role=/.test(tag),
  ).length;
  if (unhidden > 0) {
    fail(rel, `${unhidden} inline <svg> element(s) without aria-hidden, aria-label or role`);
  }

  // The old unoptimized image path must stay dead.
  if (html.includes("/images/home-offer-portrait")) {
    fail(rel, "references the deleted unoptimized portrait");
  }
}

// The contact form is the only lead path on the site. Guard it specifically.
const contact = existsSync("dist/contact.html")
  ? readFileSync("dist/contact.html", "utf8")
  : "";
if (contact) {
  if (!/name="form-name"\s+value="contact"/.test(contact)) {
    fail("dist/contact.html", "Netlify form-name hidden input missing or mismatched");
  }
  if (!/<form[^>]*\bname="contact"/.test(contact)) {
    fail("dist/contact.html", "form name attribute missing");
  }
  if (contact.includes("recaptcha")) {
    fail(
      "dist/contact.html",
      "reCAPTCHA is back. The netlify.toml CSP must whitelist google.com/gstatic.com or submissions will be silently rejected.",
    );
  }
}

/*
 * Every card that links to a blog post repeats that post's title by hand, in six
 * places: the home page, the blog index, and the "Other Articles" row inside each
 * of the three posts. Renaming a post used to leave the old title on five cards,
 * which is how "Why We Don't Use WordPress" survived a rename twice. Compare the
 * card text against the real <h1> instead of trusting a grep.
 */
const postTitles = new Map();
for (const page of pages) {
  const rel = relative(".", page).replace(/^dist/, "").replace(/\.html$/, "");
  if (!rel.startsWith("/blog/")) continue;
  const h1 = readFileSync(page, "utf8").match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (h1) postTitles.set(rel, h1[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
}
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const rel = relative(".", page);
  for (const [href, title] of postTitles) {
    // The card's own heading: the nearest <h2>/<h3> after the link to that post.
    // 1200 characters, because an inline SVG thumbnail sits between the two and a
    // 400 character window matched nothing at all, which is a guard that passes
    // whatever you give it.
    const re = new RegExp(`href="${href}"[^>]*>[\\s\\S]{0,1200}?<h([23])[^>]*>([\\s\\S]*?)<\\/h\\1>`, "g");
    for (const m of html.matchAll(re)) {
      const card = m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (card && card !== title) {
        fail(rel, `card title for ${href} is "${card}" but the post's h1 is "${title}"`);
      }
    }
  }
}

// Analytics is one snippet in one layout, so a page that stops using PeakLayout loses
// tracking without anything else breaking. GA4 would just quietly under-report.
const GTM_ID = "GTM-5KDHW2TC";
for (const page of pages) {
  if (!readFileSync(page, "utf8").includes(GTM_ID)) {
    fail(relative(".", page), `Google Tag Manager snippet (${GTM_ID}) missing`);
  }
}

for (const w of warnings) console.warn(`  warn  ${w}`);

if (errors.length) {
  console.error(`\nverify-build: ${errors.length} problem(s) found\n`);
  for (const e of errors) console.error(`  FAIL  ${e}`);
  console.error("");
  process.exit(1);
}

console.log(
  `verify-build: ${pages.length} pages OK${warnings.length ? `, ${warnings.length} warning(s)` : ""}`,
);
