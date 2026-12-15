// Prop painter: every postcard prop is drawn from plain canvas shapes —
// no images, no fonts, no network. Each prop fits in a ~56px box centred
// on (x, y) and scales with `s`; `flip` mirrors it for variety.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}

const PAINTERS = {
  sun(ctx, c) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * 17, Math.sin(a) * 17, Math.cos(a) * 26, Math.sin(a) * 26, c, 4);
    }
    circle(ctx, 0, 0, 15, c); circle(ctx, -5, -2, 2.4, '#7a4a12'); circle(ctx, 5, -2, 2.4, '#7a4a12');
  },
  moon(ctx, c) {
    circle(ctx, 0, 0, 17, c);
    ctx.globalCompositeOperation = 'destination-out';
    circle(ctx, 9, -6, 14, '#000');
    ctx.globalCompositeOperation = 'source-over';
  },
  star(ctx, c) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 21;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  },
  cloud(ctx, c) {
    circle(ctx, -13, 5, 12, c); circle(ctx, 2, -3, 16, c); circle(ctx, 16, 6, 11, c);
    rect(ctx, -22, 4, 46, 11, c);
  },
  boat(ctx, c) {
    tri(ctx, 0, -24, 0, 6, 20, 6, '#ffffff'); tri(ctx, -3, -18, -3, 6, -17, 6, c);
    line(ctx, 0, -26, 0, 10, '#5b4636', 3);
    ctx.beginPath(); ctx.moveTo(-24, 10); ctx.lineTo(24, 10); ctx.lineTo(15, 22); ctx.lineTo(-15, 22);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  },
  lighthouse(ctx, c) {
    rect(ctx, -9, -8, 18, 32, '#ffffff'); rect(ctx, -9, 0, 18, 8, c); rect(ctx, -9, 14, 18, 8, c);
    tri(ctx, -12, -8, 12, -8, 0, -22, c); circle(ctx, 0, -13, 4.5, '#ffe27a');
    tri(ctx, 4, -13, 28, -20, 28, -6, 'rgba(255,226,122,.45)');
  },
  wave(ctx, c) {
    ctx.beginPath(); ctx.moveTo(-26, 8);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(-19 + i * 13, -8, -13 + i * 13, 8);
    ctx.lineTo(26, 18); ctx.lineTo(-26, 18); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    circle(ctx, -8, 2, 3, '#ffffff'); circle(ctx, 10, 4, 2.4, '#ffffff');
  },
  house(ctx, c) {
    rect(ctx, -17, -2, 34, 24, '#fff4e0'); tri(ctx, -22, -2, 22, -2, 0, -22, c);
    rect(ctx, -5, 8, 10, 14, c); rect(ctx, -14, 3, 7, 7, '#ffe27a'); rect(ctx, 8, 3, 7, 7, '#ffe27a');
    rect(ctx, 10, -19, 6, 10, '#8a6d4f');
  },
  tree(ctx, c) {
    rect(ctx, -3, 8, 6, 15, '#6c4f2a');
    tri(ctx, -19, 10, 19, 10, 0, -14, c); tri(ctx, -14, -4, 14, -4, 0, -26, c);
    circle(ctx, -7, 2, 3, '#f94144'); circle(ctx, 8, -6, 3, '#f2b134'); circle(ctx, 1, 7, 3, '#ffffff');
  },
  lamp(ctx, c) {
    line(ctx, 0, 24, 0, -8, '#333a45', 4); line(ctx, 0, -8, 13, -8, '#333a45', 4);
    circle(ctx, 15, -2, 8, c); circle(ctx, 15, -2, 13, 'rgba(255,226,122,.28)');
    rect(ctx, -8, 22, 16, 4, '#333a45');
  },
  flag(ctx, c) {
    line(ctx, -8, 24, -8, -24, '#5b4636', 4);
    ctx.beginPath(); ctx.moveTo(-8, -24); ctx.quadraticCurveTo(8, -19, 22, -23);
    ctx.quadraticCurveTo(8, -13, -8, -10); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, -8, -26, 3.4, '#f2b134');
  },
  bird(ctx, c) {
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 10, -0.25, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    circle(ctx, 13, -6, 7, c); tri(ctx, 19, -7, 28, -4, 19, -1, '#f2b134');
    circle(ctx, 15, -8, 1.8, '#222'); tri(ctx, -14, 0, -27, -8, -24, 7, c);
    ctx.beginPath(); ctx.ellipse(-2, 0, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  },
  flower(ctx, c) {
    line(ctx, 0, 24, 0, 2, '#2e7d4f', 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 11, -9 + Math.sin(a) * 11, 8, c);
    }
    circle(ctx, 0, -9, 6.5, '#ffe27a');
    ctx.beginPath(); ctx.ellipse(-8, 14, 8, 4, -0.6, 0, Math.PI * 2); ctx.fillStyle = '#43aa8b'; ctx.fill();
  },
  tent(ctx, c) {
    tri(ctx, -26, 20, 26, 20, 0, -20, c);
    tri(ctx, -9, 20, 9, 20, 0, -4, '#5b4636');
    line(ctx, 0, -20, 0, -27, '#5b4636', 3); tri(ctx, 0, -27, 13, -23, 0, -19, '#f94144');
    line(ctx, -26, 20, -32, 24, '#8a6d4f', 2); line(ctx, 26, 20, 32, 24, '#8a6d4f', 2);
  },
  jar(ctx, c) {
    ctx.beginPath(); ctx.moveTo(-11, -14); ctx.lineTo(11, -14);
    ctx.quadraticCurveTo(18, 2, 13, 16); ctx.quadraticCurveTo(8, 24, 0, 24);
    ctx.quadraticCurveTo(-8, 24, -13, 16); ctx.quadraticCurveTo(-18, 2, -11, -14);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    rect(ctx, -13, -20, 26, 7, '#8a6d4f'); circle(ctx, 0, 5, 6, 'rgba(255,255,255,.6)');
  },
  cake(ctx, c) {
    rect(ctx, -20, 6, 40, 16, c); rect(ctx, -15, -8, 30, 14, '#fff4e0'); rect(ctx, -10, -19, 20, 11, c);
    circle(ctx, 0, -24, 5, '#f94144');
    [-13, 0, 13].forEach((x) => circle(ctx, x, 13, 3, '#ffffff'));
    rect(ctx, -24, 22, 48, 3, '#8a6d4f');
  },
  train(ctx, c) {
    rect(ctx, -27, -12, 44, 24, c); rect(ctx, 17, -20, 12, 32, c);
    rect(ctx, -22, -7, 9, 9, '#ffe27a'); rect(ctx, -9, -7, 9, 9, '#ffe27a'); rect(ctx, 4, -7, 9, 9, '#ffe27a');
    rect(ctx, 20, -16, 7, 8, '#d9f2ff'); rect(ctx, -30, -20, 8, 9, '#333a45');
    circle(ctx, -16, 16, 6, '#333a45'); circle(ctx, 4, 16, 6, '#333a45'); circle(ctx, 22, 16, 6, '#333a45');
    circle(ctx, -26, -27, 5, 'rgba(255,255,255,.8)'); circle(ctx, -18, -33, 7, 'rgba(255,255,255,.65)');
  },
  umbrella(ctx, c) {
    ctx.beginPath(); ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 2, 15, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    line(ctx, 0, -24, 0, 16, '#5b4636', 3.5);
    ctx.beginPath(); ctx.arc(5, 16, 5, Math.PI, 0, true);
    ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 3.5; ctx.stroke();
  },
  mountain(ctx, c) {
    tri(ctx, -28, 22, 4, -24, 28, 22, c);
    tri(ctx, -6, -10, 4, -24, 13, -9, '#ffffff');
    tri(ctx, -28, 22, -8, -6, 8, 22, 'rgba(0,0,0,.18)');
  },
  snowman(ctx, c) {
    circle(ctx, 0, 13, 14, '#ffffff'); circle(ctx, 0, -8, 10, '#ffffff');
    rect(ctx, -9, -24, 18, 4, c); rect(ctx, -6, -33, 12, 10, c);
    circle(ctx, -3.5, -10, 1.7, '#222'); circle(ctx, 3.5, -10, 1.7, '#222');
    tri(ctx, 0, -7, 11, -5, 0, -3, '#ee964b');
    line(ctx, -11, 8, -24, -2, '#6c4f2a', 3); line(ctx, 11, 8, 24, -4, '#6c4f2a', 3);
    rect(ctx, -8, 1, 16, 5, '#f94144');
  },
  book(ctx, c) {
    rect(ctx, -16, -22, 32, 44, c); rect(ctx, -16, -22, 7, 44, 'rgba(0,0,0,.28)');
    rect(ctx, -4, -15, 14, 4, '#ffe27a'); rect(ctx, -4, -7, 14, 3, 'rgba(255,255,255,.75)');
    rect(ctx, -4, -1, 10, 3, 'rgba(255,255,255,.75)');
    circle(ctx, 3, 12, 5, '#ffe27a');
  },
  fish(ctx, c) {
    ctx.beginPath(); ctx.ellipse(-2, 0, 19, 11, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    tri(ctx, 14, 0, 27, -11, 27, 11, c); tri(ctx, -4, -9, 4, -19, 9, -8, c);
    circle(ctx, -12, -3, 2.6, '#ffffff'); circle(ctx, -12, -3, 1.3, '#222');
    line(ctx, -5, -9, -5, 9, 'rgba(255,255,255,.65)', 4); line(ctx, 3, -9, 3, 9, 'rgba(255,255,255,.65)', 4);
  },
  balloon(ctx, c) {
    ctx.beginPath(); ctx.ellipse(0, -10, 16, 19, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-6, -17, 5, 8, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
    tri(ctx, -3, 9, 3, 9, 0, 14, c);
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-6, 20, 0, 27);
    ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 2; ctx.stroke();
  },
  wheel(ctx, c) {
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 23, y = Math.sin(a) * 23;
      line(ctx, 0, 0, x, y, c, 2.5); circle(ctx, x, y, 5.5, i % 2 ? '#f2b134' : '#f94144');
    }
    circle(ctx, 0, 0, 5, '#5b4636');
    line(ctx, -12, 26, 0, 4, '#5b4636', 3.5); line(ctx, 12, 26, 0, 4, '#5b4636', 3.5);
  },
};

export function drawProp(ctx, prop) {
  if (prop.gone) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale(prop.flip * prop.s, prop.s);
  ctx.shadowColor = 'rgba(0,0,0,.18)';
  ctx.shadowBlur = 3; ctx.shadowOffsetY = 3;
  (PAINTERS[prop.kind] || PAINTERS.star)(ctx, prop.color);
  ctx.restore();
}

// Paint one whole postcard (backdrop + props) into a PANEL_W x PANEL_H canvas.
// `variant` is 'left' for the original or 'right' for the mutated copy.
export function paintScene(canvas, scene, variant) {
  const ctx = canvas.getContext('2d');
  const { def } = scene;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, def.sky[0]); grad.addColorStop(0.72, def.sky[1]);
  grad.addColorStop(0.72, def.ground); grad.addColorStop(1, def.ground);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Distant hills / rooftops silhouette, same on both sides.
  ctx.fillStyle = 'rgba(0,0,0,.14)';
  ctx.beginPath(); ctx.moveTo(0, 292);
  for (let x = 0; x <= canvas.width; x += 65) {
    ctx.quadraticCurveTo(x + 32, 252 + ((x * 7) % 29), x + 65, 292);
  }
  ctx.lineTo(canvas.width, 400); ctx.lineTo(0, 400); ctx.closePath(); ctx.fill();
  // Ground speckle so empty areas still read as a place, not a void.
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 113) % canvas.width, y = 302 + ((i * 37) % 88);
    ctx.fillRect(x, y, 7, 2.5);
  }
  const mutated = new Map(scene.diffs.map((d) => [d.objIndex, d.mutated]));
  scene.objects.forEach((prop, i) => {
    drawProp(ctx, variant === 'right' && mutated.has(i) ? mutated.get(i) : prop);
  });
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
}
