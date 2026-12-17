// Original marker colors and normalized positions on the cropped photo.
const palette = ["#ff4f3d", "#2454ff", "#c8ef37", "#16beb8", "#8953ff"];
const markers = {
  default: [[.50,.18,3], [.82,.50,0], [.52,.82,1], [.18,.50,2]],
  1:   [[.50,.18,3], [.82,.66,0], [.52,.82,1], [.18,.50,2]],
  32:  [[.22,.67,2], [.13,.23,3], [.80,.25,1]],
  52:  [[.40,.68,0], [.74,.63,1], [.13,.25,2], [.52,.16,3]],
  54:  [[.38,.30,0], [.78,.34,1], [.20,.72,2], [.61,.74,3]],
  85:  [[.55,.65,3], [.29,.69,0], [.82,.60,1], [.61,.25,2]],
  103: [[.81,.36,1], [.19,.70,2], [.58,.78,4]],
  134: [[.69,.60,3], [.44,.47,0], [.82,.48,1], [.16,.70,4]]
};

function drawRecord(canvas, photo, number) {
  canvas.width = canvas.height = 1200;
  const c = canvas.getContext("2d");
  const d = canvas.width / 1.04;
  const diameter = d * .92;
  const center = canvas.width / 2;
  const side = Math.min(photo.naturalWidth, photo.naturalHeight);
  function circle(x, y, radius, fill) {
    c.beginPath();
    c.arc(x, y, radius, 0, 2 * Math.PI);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
  }

  circle(center, center, center, "#0a0a0a");
  c.save();
  c.translate(center, center);
  circle(0, 0, diameter / 2);
  c.clip();
  c.imageSmoothingQuality = "high";
  const focus = number === 1 ? .79 : .5;
  c.drawImage(photo, (photo.naturalWidth-side)*focus, (photo.naturalHeight-side)/2,
    side, side, -diameter/2, -diameter/2, diameter, diameter);

  // Use the original luminance without brightening the shadows.
  const frame = c.getImageData(0, 0, canvas.width, canvas.height);
  const p = frame.data;
  for (let i = 0; i < p.length; i += 4) {
    const gray = .2126*p[i] + .7152*p[i+1] + .0722*p[i+2];
    p[i] = p[i+1] = p[i+2] = gray;
  }
  c.putImageData(frame, 0, 0);

  // Deterministic grain keeps the page and exported PNG identical.
  let seed = number;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 650; i++) {
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * d * .455;
    c.globalAlpha = (8 + 24 * random()) / 255;
    circle(Math.cos(a)*r, Math.sin(a)*r, .8 + 2.4 * random(), "#000");
  }
  c.restore();

  c.strokeStyle = "rgba(255,255,255,.102)";
  c.lineWidth = 1.8;
  for (let i = 0; i < 7; i++) {
    circle(center, center, d * (.72 + i * .055) / 2);
    c.stroke();
  }
  c.globalAlpha = 190/255;
  for (const [x,y,index] of markers[number] || markers.default) {
    circle(center + (x-.5)*diameter, center + (y-.5)*diameter, 7, palette[index]);
  }
  c.globalAlpha = 1;
  circle(center, center, d * .10, "#002fa7");
}

function drawCover(canvas, photo) {
  canvas.width = photo.naturalWidth;
  canvas.height = photo.naturalHeight;
  canvas.getContext("2d").drawImage(photo, 0, 0);
}
