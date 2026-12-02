const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

// Double-clicking a file opens the installed app through the File Handling API:
// the browser hands the file to window.launchQueue. Chromium passes only files
// whose extension is listed in the manifest's file_handlers (a file without an
// extension never arrives), so every extension the editor opens as Markdown
// must be listed there too.
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"));
const MARKDOWN_EXTENSIONS = [".md", ".markdown", ".mdown", ".mkd", ".mkdn", ".mdwn", ".mdtxt", ".mdtext", ".mdx"];

async function launchWithFile(page, name, content, type = "") {
  await page.addInitScript(({ fileName, text, mimeType }) => {
    Object.defineProperty(window, "launchQueue", {
      configurable: true,
      value: {
        setConsumer(consumer) {
          const handle = {
            kind: "file",
            name: fileName,
            async getFile() {
              return new File([text], fileName, { type: mimeType });
            }
          };
          setTimeout(() => consumer({ files: [handle], targetURL: location.href }), 0);
        }
      }
    });
  }, { fileName: name, text: content, mimeType: type });
  await page.goto("/");
}

test.describe("opening files from the system", () => {
  test("the manifest lets the browser pass every Markdown extension and .text files", () => {
    const accept = manifest.file_handlers[0].accept;
    expect(accept["text/markdown"]).toEqual(MARKDOWN_EXTENSIONS);
    for (const extension of [...MARKDOWN_EXTENSIONS, ".txt", ".text"]) {
      expect(accept["text/plain"]).toContain(extension);
    }
  });

  test("a .mdtext file opened from the system opens as Markdown", async ({ page }) => {
    await launchWithFile(page, "notes.mdtext", "# Notes\n\n<u>underlined</u>");

    await expect(page.locator("#markdownInput")).toHaveValue("# Notes\n\n<u>underlined</u>");
    await expect(page.locator("#preview h1")).toHaveText("Notes");
    await expect(page.locator("#preview u")).toHaveText("underlined");
    await expect(page).toHaveTitle(/^notes\.mdtext - clean/);
  });

  test("a file the browser passes is opened even without an extension", async ({ page }) => {
    await launchWithFile(page, "Dragged_Text-Tue", "192.168.0.3:9999/desktop/?os=ugospro#/\n");

    await expect(page.locator("#markdownInput")).toHaveValue("192.168.0.3:9999/desktop/?os=ugospro#/\n");
    await expect(page).toHaveTitle(/^Dragged_Text-Tue - clean/);
  });

  test("the Open dialog offers every Markdown extension and keeps the All files choice", async ({ page }) => {
    await page.addInitScript(() => {
      window.showOpenFilePicker = async options => {
        window.__pickerOptions = options;
        throw new DOMException("The user aborted a request.", "AbortError");
      };
    });
    await page.goto("/");
    await page.locator("#openMarkdownButton").click();

    await expect.poll(() => page.evaluate(() => window.__pickerOptions && window.__pickerOptions.types[0].accept["text/markdown"]))
      .toEqual(MARKDOWN_EXTENSIONS);
    expect(await page.evaluate(() => window.__pickerOptions.excludeAcceptAllOption)).not.toBe(true);
  });

  test("relative links to any Markdown extension open inside the editor", async ({ page }) => {
    await page.goto("/");
    const results = await page.evaluate(() => ["other.mkd", "docs/guide.mdown#intro", "notes.mdtext?view=1", "README.md", "page.mdx", "image.png", "notes.txt"].map(isMarkdownPath));
    expect(results).toEqual([true, true, true, true, true, false, false]);
  });

  for (const [locale, heading, hint] of [
    ["it-IT", "Aprire i file con un doppio clic", /aggiungi `\.txt` al nome/],
    ["en-US", "Opening files with a double click", /add `\.txt` to its name/]
  ]) {
    test(`the welcome document explains how to open a file without an extension (${locale})`, async ({ browser }) => {
      const context = await browser.newContext({ locale });
      const page = await context.newPage();
      await page.goto("/");

      await expect(page.locator("#preview h2", { hasText: heading })).toBeVisible();
      await expect(page.locator("#markdownInput")).toHaveValue(hint);
      await context.close();
    });
  }
});
