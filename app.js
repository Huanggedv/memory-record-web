"use strict";
const stage = document.querySelector("#stage");
const taps = [];
const cache = new Map();
let track = 0;
let cover = -1;
let deck = [];
let previousCover = -1;
let revision = 0;
let currentUrl;

function imageFor(path) {
  if (!cache.has(path)) {
    const image = new Image();
    const ready = new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => {
        cache.delete(path);
        reject(new Error(path));
      };
    });
    cache.set(path, ready);
    image.src = path;
    if (cache.size > 6) cache.delete(cache.keys().next().value);
  }
  return cache.get(path);
}

function shuffle() {
  deck = catalog.covers.map((_, i) => i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && deck.at(-1) === previousCover) {
    [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  }
}
const photoPath = i => "assets/photos/" + catalog.photos[i];
const coverPath = i => "assets/covers/" + catalog.covers[i];

async function show() {
  const id = ++revision;
  const onCover = cover >= 0;
  const number = (onCover ? cover : track) + 1;
  stage.setAttribute("aria-busy", "true");
  let url;
  try {
    const source = await imageFor(onCover ? coverPath(cover) : photoPath(track));
    if (id !== revision) return;
    const canvas = document.createElement("canvas");
    if (onCover) drawCover(canvas, source);
    else drawRecord(canvas, source, number);

    // A real PNG image supports native long-press and right-click saving.
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (id !== revision) return;
    const image = new Image();
    image.className = onCover ? "cover" : "record";
    image.alt = (onCover ? "专辑封面 " : "唱片 ") + number;
    url = URL.createObjectURL(blob);
    image.src = url;
    await image.decode();
    if (id !== revision) return;
    stage.replaceChildren(image);
    stage.setAttribute("aria-label", onCover ? "返回唱片" : "轻点换照片，连点三下抽取封面");
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = url;
    if (!onCover) {
      imageFor(photoPath((track+1) % catalog.photos.length)).catch(() => {});
      imageFor(coverPath(deck.at(-1))).catch(() => {});
    }
  } catch (error) {
    if (id !== revision) return;
    stage.textContent = "图片加载失败，轻点跳过";
    console.warn(error);
  } finally {
    if (url && url !== currentUrl) URL.revokeObjectURL(url);
    if (id === revision) stage.setAttribute("aria-busy", "false");
  }
}

function drawNextCover() {
  taps.length = 0;
  if (!deck.length) shuffle();
  previousCover = cover = deck.pop();
  show();
}
function returnToRecord() {
  taps.length = 0;
  cover = -1;
  if (!deck.length) shuffle();
  show();
}
function changeTrack(step) {
  track = (track + step + catalog.photos.length) % catalog.photos.length;
  show();
}
function navigate(step) {
  taps.length = 0;
  if (cover < 0) changeTrack(step);
  else if (step > 0) drawNextCover();
  else returnToRecord();
}
function tap() {
  if (cover >= 0) return returnToRecord();
  const now = performance.now();
  while (taps.length && now - taps[0] > 900) taps.shift();
  taps.push(now);
  if (taps.length === 3) drawNextCover();
  else changeTrack(1);
}

stage.addEventListener("click", tap);
document.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowLeft") navigate(-1);
  else if (event.key === "ArrowRight") navigate(1);
  else if (event.key === "Escape" && cover >= 0) returnToRecord();
  else if (event.code === "Space" || event.key === "Enter") {
    event.preventDefault();
    if (!event.repeat) tap();
  }
});
document.addEventListener("visibilitychange", () => { taps.length = 0; });
shuffle();
show();
