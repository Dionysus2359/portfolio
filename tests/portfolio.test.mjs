import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { submitEnquiry, submissionUrl } from "../src/lib/contact.ts";
import { projects } from "../src/content/projects.ts";
import { studio } from "../src/content/studio.ts";
import sharp from "sharp";
import { siteOrigin } from "../src/lib/site-origin.ts";
import { parseMotionChoice, shouldReduceMotion } from "../src/lib/motion.ts";

test("contact submission forwards the enquiry and requires explicit provider acceptance", async (t) => {
  const data = new FormData();
  data.set("name", "  Visitor  ");
  data.set("message", "A website redesign");
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, submissionUrl);
    assert.equal(options.method, "POST");
    assert.equal(options.body.get("name"), "Visitor");
    return Response.json({ success: true });
  });
  await submitEnquiry(data);
  fetchMock.mock.mockImplementation(async () => Response.json({ success: false }));
  await assert.rejects(submitEnquiry(data), /could not accept/);
  fetchMock.mock.mockImplementation(async () => Response.json({}, { status: 429 }));
  await assert.rejects(submitEnquiry(data), /Too many/);
  fetchMock.mock.mockImplementation(async () => { throw new Error("offline"); });
  await assert.rejects(submitEnquiry(data), /could not be confirmed/);
});

test("every project has real local media and a complete independent case-study route", async () => {
  assert.deepEqual(
    projects.map((p) => p.slug),
    ["acm", "surge", "adobe"],
  );
  for (const project of projects) {
    await access(`public${project.poster.src}`);
    if (project.mobilePoster) await access(`public${project.mobilePoster.src}`);
    for (const media of [project.poster, ...(project.screenshots || [])]) {
      const actual = await sharp(`public${media.src}`).metadata();
      assert.equal(actual.width, media.width, `${media.src} width`);
      assert.equal(actual.height, media.height, `${media.src} height`);
    }
    assert.ok(project.decisions.length >= 3);
    const html = await readFile(`out/work/${project.slug}/index.html`, "utf8");
    assert.ok(html.includes(project.title));
    assert.ok(html.includes(project.role));
    assert.ok(html.includes(project.detailSummary ?? project.summary));
    assert.doesNotMatch(html, /Context (?:&amp;|&) evidence/);
    if (project.certificateUrl) {
      assert.ok(html.includes(project.certificateUrl));
      await access(`out${project.certificateUrl}`);
    }
    assert.ok(html.includes("The idea behind"));
    for (const screenshot of project.screenshots || []) {
      assert.ok(html.includes(screenshot.src));
      assert.ok(html.includes(screenshot.alt));
    }
    assert.ok(
      html.includes(
        `canonical\" href=\"${siteOrigin}/work/${project.slug}/`,
      ),
    );
  }
});

test("the exported HTML contains identity, work and contact without executing JavaScript", async () => {
  const html = await readFile("out/index.html", "utf8");
  const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  for (const text of [
    "Om Tiwari",
    "Made to",
    "different.",
    "ACM SNU",
    "Surge",
    "mailto:omtiwari2359@gmail.com",
  ])
    assert.ok(visibleHtml.includes(text), text);
  const shortcuts = visibleHtml.match(/<nav\b[^>]*aria-label="Selected projects"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(shortcuts, "the hero exposes project shortcuts before hydration");
  assert.equal((shortcuts.match(/<a\b/g) || []).length, 3);
  for (const { slug, shortTitle } of projects) {
    assert.ok(shortcuts.includes(`href="/work/${slug}/"`));
    assert.ok(shortcuts.includes(shortTitle));
  }
  assert.ok(!visibleHtml.includes('data-enhanced="true"'));
  assert.equal((visibleHtml.match(/<h1\b/g) || []).length, 1);
  assert.ok(visibleHtml.includes('<picture>'));
  assert.ok(!visibleHtml.includes('/media/experience/'));
});

test("configured hero variants have the correct dimensions and stay within the size budget", async () => {
  for (const [composition, art] of Object.entries(studio.artwork)) {
    for (const width of art.widths) {
      for (const format of ["avif", "webp"]) {
        const file = `public/media/studio/${composition}-${width}.${format}`;
        const buffer = await readFile(file);
        const metadata = await sharp(buffer).metadata();
        assert.equal(metadata.width, width, `${file} width`);
        assert.equal(metadata.height, Math.round(width * art.height / art.width), `${file} height`);
        assert.ok(width <= art.width, `${file} exceeds its composition width`);
        assert.ok(buffer.length < 220 * 1024, `${file} exceeds its byte budget`);
      }
    }
  }
});

test("device motion preferences take precedence and invalid stored values fall back safely", () => {
  assert.equal(parseMotionChoice('reduced'), 'reduced');
  assert.equal(parseMotionChoice(null), 'full');
  assert.equal(parseMotionChoice('invalid'), 'full');
  assert.equal(shouldReduceMotion(true, 'full'), true);
  assert.equal(shouldReduceMotion(false, 'reduced'), true);
  assert.equal(shouldReduceMotion(false, 'full'), false);
});

test("contact and recovery pages include delivery and fallback routes", async () => {
  const contact = await readFile("out/contact/index.html", "utf8");
  assert.ok(contact.includes("Send enquiry"));
  assert.ok(contact.includes(submissionUrl));
  assert.ok(contact.includes("Email me directly"));
  const recovery = await readFile("out/404.html", "utf8");
  assert.ok(recovery.includes("Lost in"));
  await access("out/privacy/index.html");
  await access("out/robots.txt");
  await access("out/sitemap.xml");
});
