// Draw once at export resolution. The browser scales the finished artwork for display.
function drawRecord(canvas, photo, color = false, track = 1) {
  const c = canvas.getContext("2d");
  canvas.width = canvas.height = 1200;
  const blue = "#002fa7";
  const tau = 2 * Math.PI;
  function circle(radius, fill, stroke, width = 1) {
    c.beginPath();
    c.arc(0, 0, radius, 0, tau);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  c.translate(600, 600);
  circle(542, "#101010", "#080808", 4);
  const light = c.createConicGradient(-.38, 0, 0);
  for (const offset of [0, .5]) {
    for (const [t, ink] of [[0,"#0d0d0e"],[.09,"#191919"],[.16,"#363636"],
      [.185,"#505050"],[.20,"#393939"],[.26,"#151515"],[.36,"#080808"],[.5,"#0d0d0e"]]) {
      light.addColorStop(t + offset, ink);
    }
  }
  circle(539, light, "#565656", 1.5);
  for (let i = 469; i < 538; i += 5) {
    circle(i, null, "#ffffff23", 1.1);
    circle(i+2, null, "#0008", 1.4);
  }
  circle(526, null, "#111b", 4);
  circle(482, null, "#111c", 4);

  const size = Math.min(photo.naturalWidth, photo.naturalHeight);
  c.save();
  circle(469);
  c.clip();
  c.fillStyle = "#f8f7f1";
  c.fillRect(-470, -470, 940, 940);
  c.imageSmoothingQuality = "high";
  // Frame the opening portrait so the spindle sits between the two faces.
  const focus = track === 1 ? .79 : .5;
  c.drawImage(photo, (photo.naturalWidth-size)*focus, (photo.naturalHeight-size)/2,
    size, size, -470, -470, 940, 940);
  if (!color) {
    const pixels = c.getImageData(130,130,940,940);
    const p = pixels.data;
    for (let i = 0; i < p.length; i += 4) {
      const y = .2126*p[i] + .7152*p[i+1] + .0722*p[i+2];
      p[i] = p[i+1] = p[i+2] = y + .33 * y * (1 - y / 255);
    }
    c.putImageData(pixels,130,130);
  }
  c.restore();
  for (let r = 344; r <= 465; r += 24) circle(r, null, "#fff3", 1.2);
  circle(469, null, "#131313", 2);
  c.scale(.77, .77);
  circle(98, blue);
  circle(91, null, "#ffffffa0", 1.3);
  circle(58, null, "#ffffff6b", 1);
  circle(15, "#08267a", "#ffffff85", 1.5);
  circle(9, "#f8f7f1");
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "bold 16px Helvetica, Arial, sans-serif";
  function label(text, bottom) {
    [...text].forEach((letter, i) => {
      c.save();
      c.rotate((i - (text.length-1)/2) * (bottom ? -.192 : .195));
      c.fillText(letter, 0, bottom ? 75 : -74);
      c.restore();
    });
  }
  label("MEMORY RECORD");
  label("Nº " + String(track).padStart(3,"0"), true);
  for (const x of [-74, 74]) c.fillText("✦", x, 0);

  c.resetTransform();
  c.lineJoin = "round";
  c.lineCap = "round";
  function stroke(path, ink, width) {
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.stroke(new Path2D(path));
  }
  function sticker(path, fill, outline = "#151515") {
    stroke(path, "#fffdf7", 26);
    c.fillStyle = fill;
    c.fill(new Path2D(path));
    stroke(path, outline, 6);
  }
  // Cut-paper notes, star, heart and a pair of marker strokes.
  c.save();
  c.translate(139, 218);
  c.rotate(-.26);
  sticker("M-8 53L-8 -45L104 -57L99 52C99 93 19 93 35 58Q47 37 80 43L82 -21L12 -15L10 64C6 106 -76 101 -56 66Q-40 46 -8 53Z","#1d4aff","#1134bf");
  c.restore();
  stroke("M60 205l-26 -11M77 170l-17 -24M107 149l-6 -30","#1643ed",10);
  c.save();
  c.translate(1000,245);
  c.rotate(.19);
  sticker("M-19 -41 Q-5 -132 10 -111L40 -38 Q148 -44 107 -17L56 22 Q97 115 66 94L-3 55 Q-93 122 -76 80L-61 14Q-148 -45 -112 -43Z","#ffdc24");
  stroke("M-24 -14l-2 13M17 -15l-1 13M-26 16Q-1 45 26 13","#151515",7);
  c.restore();
  c.save();
  c.translate(207,940);
  c.rotate(-.22);
  sticker("M-2 -40 C-49 -141 -185 -37 -5 96 C35 68 119 4 87 -56 Q49 -118 -2 -40Z","#ff4936");
  stroke("M-65 -24Q-62 -50 -41 -48","#fff7dd",9);
  c.restore();
  const squiggle = "M918 1001Q960 896 972 973T1038 965T1102 946L1144 900";
  stroke(squiggle,"#fffdf7",43);
  stroke(squiggle,"#1c46ef",24);
}

function drawCover(canvas, photo) {
  canvas.width = photo.naturalWidth;
  canvas.height = photo.naturalHeight;
  canvas.getContext("2d").drawImage(photo, 0, 0);
}
