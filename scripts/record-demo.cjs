const { chromium } = require("/home/box/.npm/_npx/e41f203b7505f1fb/node_modules/playwright");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const BASE = process.env.ON_THIS_PAPER_URL || "http://127.0.0.1:8792";
const outDir = path.resolve(__dirname, "../tmp-record");
const shotDir =
  process.env.SHOT_DIR ||
  path.resolve(
    __dirname,
    "../../logs/contest-packs-2026-11-30/buildhybridai/screenshots"
  );
const packDir = path.resolve(shotDir, "..");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(shotDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHero(page, expected, timeout = 15000) {
  await page.waitForFunction(
    (text) => document.getElementById("hero")?.textContent?.trim() === text,
    expected,
    { timeout }
  );
}

async function main() {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    recordVideo: { dir: outDir, size: { width: 1280, height: 800 } },
  });
  const page = await desktop.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(1600);
  await page.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-desktop-before.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "When does boarding close?" }).click();
  await waitForHero(page, "Boarding closes 10 minutes before departure.");
  await sleep(2400);
  await page.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-desktop-boarding.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "What time does it leave?" }).click();
  await waitForHero(page, "Not on this paper.");
  await sleep(2800);
  await page.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-desktop-not-on-paper.png"),
    fullPage: true,
  });

  const video = page.video();
  await page.close();
  const videoPath = await video.path();
  await desktop.close();

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const mobilePage = await mobile.newPage();
  await mobilePage.goto(BASE, { waitUntil: "networkidle" });
  await sleep(800);
  await mobilePage.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-mobile-before.png"),
    fullPage: true,
  });
  await mobilePage.getByRole("button", { name: "When does boarding close?" }).click();
  await waitForHero(mobilePage, "Boarding closes 10 minutes before departure.");
  await sleep(800);
  await mobilePage.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-mobile-boarding.png"),
    fullPage: true,
  });
  await mobilePage.getByRole("button", { name: "What time does it leave?" }).click();
  await waitForHero(mobilePage, "Not on this paper.");
  await sleep(800);
  await mobilePage.screenshot({
    path: path.join(shotDir, "visual-demo-onthispaper-mobile-not-on-paper.png"),
    fullPage: true,
  });
  await mobilePage.close();
  await mobile.close();
  await browser.close();

  const rawOut = path.join(outDir, "demo-raw.webm");
  fs.copyFileSync(videoPath, rawOut);
  const siteMp4 = path.resolve(__dirname, "../site/demo.mp4");
  const packMp4 = path.join(packDir, "on-this-paper-demo.mp4");
  execSync(
    `ffmpeg -y -i ${JSON.stringify(rawOut)} -an -c:v libx264 -pix_fmt yuv420p -movflags +faststart ${JSON.stringify(siteMp4)}`,
    { stdio: "inherit" }
  );
  fs.copyFileSync(siteMp4, packMp4);
  const probe = execSync(
    `ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 ${JSON.stringify(siteMp4)}`
  )
    .toString()
    .trim();
  console.log("demo duration_sec", probe);
  console.log("wrote", siteMp4, packMp4);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
