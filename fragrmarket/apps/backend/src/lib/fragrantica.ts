import { chromium, type Browser } from "playwright";
import { v4 as uuidv4 } from "uuid";
import { uploadToStorage } from "./storage";

const BRAVE_SEARCH = "https://search.brave.com/search";
const USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

export type FragranticaLocale = "en" | "ru" | "ro";

// Russian Fragrantica is at fragrantica.ru. Romanian doesn't have an official subdomain so we fall back to .com.
function localeDomain(locale: FragranticaLocale): string {
  switch (locale) {
    case "ru": return "fragrantica.ru";
    case "ro": return "fragrantica.com"; // no .ro mirror
    case "en":
    default:   return "fragrantica.com";
  }
}

// Each scrape gets its own short-lived browser to avoid memory leaks on Mac/Docker.
async function launchBrowser(): Promise<Browser> {
  return chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-blink-features=AutomationControlled"],
  });
}

export interface ScrapeResult {
  ok: boolean;
  url?: string;
  publicUrl?: string;
  key?: string;
  notes?: { top?: string[]; middle?: string[]; base?: string[]; general?: string[] };
  error?: string;
}

/** Find a Fragrantica perfume URL via Brave Search, locale-aware. */
async function findFragranticaUrl(brand: string, name: string, locale: FragranticaLocale): Promise<string | null> {
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ userAgent: USER_AGENT, locale: locale === "ru" ? "ru-RU" : locale === "ro" ? "ro-RO" : "en-US" });
  const page = await ctx.newPage();
  const domain = localeDomain(locale);
  try {
    const q = `site:${domain} ${brand} ${name}`;
    await page.goto(`${BRAVE_SEARCH}?q=${encodeURIComponent(q)}`, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(1500);

    const HITS_SCRIPT = `(() => {
      var dom = ${JSON.stringify(domain)};
      var re = new RegExp(dom.replace(".", "\\\\.") + "/perfume/[^/]+/[^/]+\\\\.html", "i");
      var anchors = document.querySelectorAll("a");
      var seen = {};
      var out = [];
      for (var i = 0; i < anchors.length; i++) {
        var href = anchors[i].href || anchors[i].getAttribute("href") || "";
        if (re.test(href) && !seen[href]) { seen[href] = 1; out.push(href); }
      }
      return out;
    })()`;
    const hits = (await page.evaluate(HITS_SCRIPT)) as string[];

    if (hits.length === 0) return null;
    hits.sort((a, b) => a.length - b.length);
    return hits[0];
  } finally {
    await ctx.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

/** Open the perfume page, screenshot the notes pyramid and extract note names. */
async function scrapePage(url: string): Promise<{ buffer: Buffer | null; notes: ScrapeResult["notes"] }> {
  const browser = await launchBrowser();
  const ctx = await browser.newContext({
    userAgent: USER_AGENT,
    viewport: { width: 1280, height: 1600 },
  });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});

    // Strip overlays, banners, and convert fixed/sticky positioning to static so they don't obscure the screenshot
    await page.evaluate(`(() => {
      var sel = ["#qc-cmp2-container", ".fc-consent-root", ".consent-bar",
        "[id*='cookie']", "[class*='cookie']", "[id*='consent']", "[class*='consent']",
        ".sticky-ad", ".ad-container", "iframe[src*='ad']", "iframe[src*='doubleclick']"];
      for (var i = 0; i < sel.length; i++) {
        var els = document.querySelectorAll(sel[i]);
        for (var j = 0; j < els.length; j++) els[j].remove();
      }
      var all = document.querySelectorAll("*");
      for (var k = 0; k < all.length; k++) {
        var pos = getComputedStyle(all[k]).position;
        if (pos === "fixed" || pos === "sticky") all[k].style.position = "static";
      }
    })()`).catch(() => {});

    // Pass as a string to bypass esbuild's `__name` transform on the function body.
    const META_SCRIPT = `(() => {
      var RX_TOP = /(top\\s+notes|верхние\\s+ноты|верхние\\s+аккорды)/i;
      var RX_MID = /((middle|heart)\\s+notes|ноты\\s+(сердца|середины)|средние\\s+ноты)/i;
      var RX_BASE = /(base\\s+notes|базовые\\s+ноты|базовая\\s+пирамида)/i;
      var RX_PYR = /(pyramid|пирамида)/i;

      var findPyramidContainer = function () {
        var all = Array.prototype.slice.call(document.querySelectorAll("main div, body div"));
        var candidates = [];
        for (var i = 0; i < all.length; i++) {
          var div = all[i];
          var txt = div.innerText || "";
          if (RX_TOP.test(txt) && RX_MID.test(txt) && RX_BASE.test(txt)) {
            var rect = div.getBoundingClientRect();
            if (rect.height > 100 && rect.height < 1800 && rect.width > 250) {
              // Count note-like images (small thumbnails)
              var imgs = div.querySelectorAll("img");
              var noteImgs = 0;
              for (var k = 0; k < imgs.length; k++) {
                var w = imgs[k].naturalWidth || imgs[k].width || 0;
                var h = imgs[k].naturalHeight || imgs[k].height || 0;
                if (w > 20 && w < 200 && h > 20 && h < 200) noteImgs++;
              }
              candidates.push({ el: div, size: rect.width * rect.height, noteImgs: noteImgs });
            }
          }
        }
        if (candidates.length === 0) return null;
        // Prefer containers with note images (visual pyramid). Among those, smallest size.
        candidates.sort(function (a, b) {
          if ((b.noteImgs > 0) !== (a.noteImgs > 0)) return b.noteImgs - a.noteImgs;
          if (b.noteImgs !== a.noteImgs) return b.noteImgs - a.noteImgs;
          return a.size - b.size;
        });
        return candidates[0].el;
      };

      var notesUnderHeading = function (container, headingRe) {
        var headings = Array.prototype.slice.call(container.querySelectorAll("h1, h2, h3, h4, h5, b, strong"));
        for (var i = 0; i < headings.length; i++) {
          var h = headings[i];
          var txt = (h.textContent || "").trim();
          if (headingRe.test(txt)) {
            var sibling = h.nextElementSibling;
            var scan = h.parentElement;
            var out = new Set();
            var captureFrom = function (el) {
              if (!el) return;
              var candidates = Array.prototype.slice.call(el.querySelectorAll("a, span, div"));
              for (var j = 0; j < candidates.length; j++) {
                var c = candidates[j];
                var t = (c.innerText || "").trim();
                if (t && t.length > 1 && t.length < 60 && t.indexOf("\\n") === -1 &&
                    !RX_PYR.test(t) && !RX_TOP.test(t) && !RX_MID.test(t) && !RX_BASE.test(t)) {
                  out.add(t);
                }
              }
            };
            captureFrom(sibling);
            if (out.size === 0 && scan) captureFrom(scan.nextElementSibling);
            if (out.size > 0) return Array.from(out).slice(0, 30);
          }
        }
        return [];
      };

      var container = findPyramidContainer();
      var rect = null;
      var notes = { top: [], middle: [], base: [] };

      if (container) {
        var r = container.getBoundingClientRect();
        rect = { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
        notes = {
          top: notesUnderHeading(container, RX_TOP),
          middle: notesUnderHeading(container, RX_MID),
          base: notesUnderHeading(container, RX_BASE)
        };
      }
      return { rect: rect, notes: notes };
    })()`;

    const meta = (await page.evaluate(META_SCRIPT)) as {
      rect: { x: number; y: number; w: number; h: number } | null;
      notes: { top: string[]; middle: string[]; base: string[] };
    };

    let buffer: Buffer | null = null;

    // Take a clip-based screenshot using the computed rect (more reliable than element.screenshot() with rich CSS)
    if (meta.rect && meta.rect.h > 100) {
      // Scroll the pyramid into view to ensure lazy images load
      await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 40)), meta.rect.y);
      await page.waitForTimeout(900);

      // Account for scroll: clip is relative to the viewport
      const scrollY = await page.evaluate(() => window.scrollY);
      const viewportY = Math.max(0, meta.rect.y - scrollY);
      const pad = 20;
      buffer = await page.screenshot({
        type: "png",
        clip: {
          x: Math.max(0, meta.rect.x - pad),
          y: Math.max(0, viewportY - pad),
          width: Math.min(1280, meta.rect.w + pad * 2),
          height: Math.min(1600, meta.rect.h + pad * 2),
        },
      });
    }

    return { buffer, notes: meta.notes };
  } finally {
    await ctx.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

export async function scrapeFragranticaNotes(
  brand: string,
  name: string,
  fragranceId: string,
  locale: FragranticaLocale = "en"
): Promise<ScrapeResult> {
  try {
    let url = await findFragranticaUrl(brand, name, locale);
    if (!url && locale !== "en") {
      // Fall back to English mirror if localized search returns nothing
      url = await findFragranticaUrl(brand, name, "en");
    }
    if (!url) return { ok: false, error: "no_result" };

    const { buffer, notes } = await scrapePage(url);
    if (!buffer || buffer.byteLength < 5000) return { ok: false, url, error: "screenshot_failed" };

    const key = `fragrances/${fragranceId}/notes-${uuidv4()}.png`;
    const publicUrl = await uploadToStorage(key, buffer, "image/png");
    return { ok: true, url, publicUrl, key, notes };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function closeBrowser() {
  // No-op — browsers are short-lived per scrape now.
}
