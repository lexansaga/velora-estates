import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  renameSync,
  rmSync,
  mkdirSync,
} from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, "design/v4/final");
const destination = resolve(root, "public/lume/v4");
const views = {
  desktop: { size: [2560, 1440], maxMiB: 18, posterKiB: 400 },
  portrait: { size: [810, 1440], maxMiB: 8, posterKiB: 180 },
};
const sha = (data) => createHash("sha256").update(data).digest("hex");
function ffmpeg(...args) {
  return execFileSync(
    process.env.FFMPEG || "ffmpeg",
    ["-nostdin", "-hide_banner", "-nostats", "-xerror", ...args],
    {
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
}

// Inspect actual top-level atoms rather than matching strings inside compressed samples.
function fastStart(data) {
  for (let i = 0; i + 8 <= data.length;) {
    const type = data.toString("ascii", i + 4, i + 8);
    if (type === "mdat") return false;
    if (type === "moov") return true;
    let n = data.readUInt32BE(i);
    if (n === 1) n = Number(data.readBigUInt64BE(i + 8));
    assert(n >= 8 && i + n <= data.length, "Invalid MP4 box");
    i += n;
  }
  return false;
}
function inspect(file, size) {
  assert(fastStart(readFileSync(file)), `${file}: faststart required`);
  // showinfo goes to stderr, so use spawnSync for both output channels.
  const { error, status, stderr } = spawnSync(
    process.env.FFMPEG || "ffmpeg",
    [
      "-nostdin",
      "-hide_banner",
      "-nostats",
      "-xerror",
      "-i",
      file,
      "-vf",
      "showinfo=checksum=0",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
  if (error) throw error;
  assert.equal(status, 0, stderr.slice(-500));
  const input = stderr.split("Stream mapping:")[0];
  assert.match(input, /Video: h264\b/);
  assert.doesNotMatch(input, /Audio:/);
  const timing = stderr.match(
    /config in time_base: (\d+)\/(\d+), frame_rate: 24\/1\b/,
  );
  assert(timing, "Expected 24 fps");
  const frames = stderr
    .split("\n")
    .filter(
      (line) =>
        line.includes("Parsed_showinfo") && /\bn:\s*\d+\s+pts:/.test(line),
    );
  assert.equal(frames.length, 288);
  let key = -12;
  frames.forEach((line, i) => {
    assert(
      line.includes(` s:${size.join("x")} `) &&
        line.includes("fmt:yuv420p") &&
        /type:[IP]\b/.test(line),
      `Unexpected format at ${i}`,
    );
    const pts = Number(line.match(/pts:\s*(\d+)/)?.[1]);
    assert.equal(
      pts * Number(timing[1]) * 24,
      i * Number(timing[2]),
      `Unexpected timing at ${i}`,
    );
    if (line.includes("iskey:1")) key = i;
    assert(i - key < 12, `GOP longer than 12 at ${i}`);
  });
}
async function prepare(stage, view, entry) {
  const { size, maxMiB, posterKiB } = views[view];
  const movie = readFileSync(`${source}/${view}.mp4`);
  assert.deepEqual(
    entry,
    {
      frames: 288,
      sha256: sha(movie),
      size,
      fps: 24,
      bytes: movie.length,
      gop: 12,
      faststart: true,
      bframes: 0,
    },
    `${view}: verification report or hash mismatch`,
  );
  const poster = readFileSync(`${source}/${view}-poster.png`);
  assert(
    poster.equals(readFileSync(`${source}/${view}/0000.png`)),
    `${view}: not frame zero`,
  );
  const { width, height, format } = await sharp(poster).metadata();
  assert.deepEqual([width, height, format], [...size, "png"]);
  const file = `${stage}/${view}.mp4`;
  writeFileSync(file, movie);
  inspect(file, size);
  const budget = maxMiB * 1024 * 1024;
  if (movie.length > budget) {
    const rate = Math.floor((budget * 8 * 0.86) / 12);
    const original = file + ".source.mp4";
    renameSync(file, original);
    ffmpeg(
      "-v",
      "error",
      "-i",
      original,
      "-an",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "20",
      "-maxrate",
      String(rate),
      "-bufsize",
      String(rate),
      "-g",
      "12",
      "-bf",
      "0",
      "-x264-params",
      "open-gop=0:scenecut=0",
      "-movflags",
      "+faststart",
      file,
    );
    inspect(file, size);
    rmSync(original);
  }
  const bytes = readFileSync(file).length;
  assert(bytes <= budget, `${view}: video too large`);
  for (const quality of [88, 82, 76, 70, 64, 58]) {
    const webp = await sharp(poster).webp({ quality, effort: 5 }).toBuffer();
    if (webp.length > posterKiB * 1024) continue;
    writeFileSync(`${stage}/${view}.webp`, webp);
    console.log(view, { bytes, posterBytes: webp.length, quality });
    return;
  }
  throw new Error(`${view}: poster too large`);
}
async function main() {
  if (process.argv[2] === "--check-preview") {
    inspect(resolve(root, "public/lume/take.mp4"), [640, 360]);
    console.log(
      "Preview codec, faststart, GOP and 288 timestamps validated; no files imported.",
    );
    return;
  }
  const marker = `${source}/verified.json`;
  if (!existsSync(marker))
    throw new Error(
      "Missing design/v4/final/verified.json. No import; wait for successful verification.",
    );
  const report = JSON.parse(readFileSync(marker, "utf8"));
  const tmp = resolve(root, "tmp");
  mkdirSync(tmp, { recursive: true });
  const stage = mkdtempSync(`${tmp}/lume-`);
  const backup = stage + "-previous";
  try {
    for (const view of Object.keys(views))
      await prepare(stage, view, report[view]);
    if (existsSync(destination)) renameSync(destination, backup);
    try {
      renameSync(stage, destination);
    } catch (error) {
      if (existsSync(backup)) renameSync(backup, destination);
      throw error;
    }
    rmSync(backup, { recursive: true, force: true });
    console.log("Installed both takes and posters. Rebuild before QA.");
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
