// Everything the eye sees, painted on one canvas in 2D: the storm outside the
// window, the lamp room, Wren, Brine the cat, the hotspots, the dialogue bar and the
// inventory strip. No images: every shape is drawn here, so the game is one HTML
// file plus these modules and nothing else to load.
import { FIELD, FLOOR_Y, HOTSPOTS, ITEMS, PALETTE } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');

  // Rain streaks and clouds are placed once, from the seed, so a screenshot seed
  // always paints the same storm.
  const rain = [];
  for (let i = 0; i < 90; i += 1) {
    rain.push({ x: random() * FIELD.width, y: random() * FIELD.height, len: 14 + random() * 22, speed: 420 + random() * 260 });
  }
  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    clouds.push({ x: random() * FIELD.width, y: 30 + random() * 110, w: 140 + random() * 160, speed: 6 + random() * 10 });
  }
  const waves = [];
  for (let i = 0; i < 14; i += 1) {
    waves.push({ x: random() * FIELD.width, y: 250 + random() * 130, w: 40 + random() * 90, phase: random() * TAU });
  }

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.fillStyle = '#0c0e16';
    ctx.fillRect(-ox / scale, -oy / scale, canvas.width / scale, canvas.height / scale);
  }

  function drawSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, 420);
    // Moon, half-hidden by cloud: inside the window's view.
    ctx.fillStyle = '#f4e8c8';
    ellipse(ctx, 450, 95, 30, 30);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 232, 200, 0.25)';
    ellipse(ctx, 450, 95, 46, 46);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(20, 26, 48, 0.85)';
    for (const c of clouds) {
      const x = ((c.x + t * c.speed) % (FIELD.width + 260)) - 130;
      ellipse(ctx, x, c.y, c.w / 2, 18);
      ctx.fill();
      ellipse(ctx, x + c.w * 0.22, c.y + 8, c.w / 3, 14);
      ctx.fill();
    }
    // Sea.
    const sea = ctx.createLinearGradient(0, 300, 0, 430);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.sea);
    ctx.fillStyle = sea;
    ctx.fillRect(0, 300, FIELD.width, 130);
    ctx.strokeStyle = 'rgba(190, 220, 235, 0.35)';
    ctx.lineWidth = 2;
    for (const w of waves) {
      const y = w.y + Math.sin(t * 1.4 + w.phase) * 4;
      ctx.beginPath();
      ctx.moveTo(w.x, y);
      ctx.quadraticCurveTo(w.x + w.w / 2, y - 7, w.x + w.w, y);
      ctx.stroke();
    }
    // The Marigold, running before the storm, with one small light: placed where the
    // window shows her (the window frames x 300-490 of the sky).
    const shipX = 400 + Math.sin(t * 0.5) * 8;
    const shipY = 352 + Math.sin(t * 1.1) * 3;
    ctx.fillStyle = '#141a26';
    ctx.beginPath();
    ctx.moveTo(shipX - 46, shipY);
    ctx.lineTo(shipX + 46, shipY);
    ctx.lineTo(shipX + 34, shipY + 16);
    ctx.lineTo(shipX - 34, shipY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(shipX - 6, shipY - 34, 4, 34);
    ctx.beginPath();
    ctx.moveTo(shipX - 2, shipY - 34);
    ctx.lineTo(shipX + 26, shipY - 12);
    ctx.lineTo(shipX - 2, shipY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, shipX + 18, shipY - 6, 4, 4);
    ctx.fill();
  }

  function drawRain(t) {
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const r of rain) {
      const y = ((r.y + t * r.speed) % (FIELD.height + 40)) - 20;
      ctx.moveTo(r.x, y);
      ctx.lineTo(r.x - 4, y + r.len);
    }
    ctx.stroke();
  }

  function drawRoom(state, t) {
    // Stone wall and wooden floor.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FLOOR_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 24; y < FLOOR_Y; y += 56) {
      ctx.fillRect(0, y, FIELD.width, 3);
    }
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.height - FLOOR_Y);
    ctx.fillStyle = PALETTE.floorLight;
    for (let x = 0; x < FIELD.width; x += 96) {
      ctx.fillRect(x, FLOOR_Y + 40, 92, 3);
    }
    // Rug under the lamp, just above the dialogue bar.
    ctx.fillStyle = '#7a2e2e';
    ellipse(ctx, 640, 538, 260, 18);
    ctx.fill();
    ctx.fillStyle = '#a8543a';
    ellipse(ctx, 640, 538, 220, 13);
    ctx.fill();
    ctx.fillStyle = '#7a2e2e';
    ellipse(ctx, 640, 538, 150, 9);
    ctx.fill();
  }

  function drawWindow(t) {
    // Arched window, left of the lamp: the storm outside, seen through glass.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(300, 420);
    ctx.lineTo(300, 200);
    ctx.quadraticCurveTo(395, 90, 490, 200);
    ctx.lineTo(490, 420);
    ctx.closePath();
    ctx.clip();
    drawSky(t);
    drawRain(t);
    ctx.restore();
    // Frame and mullions.
    ctx.strokeStyle = '#2c1f14';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(300, 420);
    ctx.lineTo(300, 200);
    ctx.quadraticCurveTo(395, 90, 490, 200);
    ctx.lineTo(490, 420);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(395, 120);
    ctx.lineTo(395, 420);
    ctx.moveTo(300, 270);
    ctx.lineTo(490, 270);
    ctx.stroke();
    // Glass shine.
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(320, 420);
    ctx.lineTo(360, 150);
    ctx.lineTo(390, 150);
    ctx.lineTo(350, 420);
    ctx.closePath();
    ctx.fill();
  }

  function drawShelf(state) {
    // Shelf by the door, left, holding the oil can until it is taken.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(80, 486, 150, 12);
    ctx.fillStyle = '#2c1f14';
    ctx.fillRect(92, 498, 10, 22);
    ctx.fillRect(208, 498, 10, 22);
    // A couple of books and a jar, for the room to feel lived in.
    ctx.fillStyle = '#5a3a6e';
    ctx.fillRect(196, 452, 12, 34);
    ctx.fillStyle = '#3a6e4a';
    ctx.fillRect(210, 446, 12, 40);
    ctx.fillStyle = '#6e5233';
    ctx.fillRect(180, 460, 14, 26);
    if (!state.flags.hasOil) drawOilCan(150, 452);
  }

  function drawOilCan(x, y) {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x - 26, y - 8, 52, 44, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x - 26, y + 22, 52, 6);
    // Spout and handle.
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 2);
    ctx.lineTo(x + 40, y - 16);
    ctx.lineTo(x + 46, y - 10);
    ctx.lineTo(x + 26, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x - 28, y + 8, 12, Math.PI * 0.6, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, x, y - 12, 8, 5);
    ctx.fill();
  }

  function drawDesk(state) {
    // Desk on the right, with the matchbox until it is taken.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(1020, 470, 180, 14);
    ctx.fillStyle = '#3a2718';
    ctx.fillRect(1032, 484, 12, 36);
    ctx.fillRect(1176, 484, 12, 36);
    ctx.fillStyle = '#2c1f14';
    ctx.fillRect(1044, 484, 144, 34);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 1116, 501, 6, 6);
    ctx.fill();
    // Keeper's logbook and a candle stub.
    ctx.fillStyle = '#d8c9a3';
    ctx.save();
    ctx.translate(1052, 458);
    ctx.rotate(-0.08);
    ctx.fillRect(0, 0, 44, 12);
    ctx.restore();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(1152, 450, 10, 20);
    if (!state.flags.hasMatches) drawMatchbox(1116, 454);
  }

  function drawMatchbox(x, y) {
    ctx.fillStyle = '#8a2f23';
    roundRect(ctx, x - 24, y - 10, 48, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x - 18, y - 5, 36, 12);
    ctx.fillStyle = '#2c2c34';
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', x, y + 4);
  }

  function drawStove(t) {
    // Iron stove with a kettle, where Brine sits.
    ctx.fillStyle = '#23262e';
    roundRect(ctx, 800, 396, 110, 124, 10);
    ctx.fill();
    ctx.fillStyle = '#31353f';
    ctx.fillRect(812, 408, 86, 60);
    ctx.fillStyle = '#1a1d24';
    ellipse(ctx, 855, 438, 26, 20);
    ctx.fill();
    // Fire glow in the stove door.
    const flick = 0.6 + Math.sin(t * 9) * 0.15 + Math.sin(t * 23) * 0.1;
    ctx.fillStyle = `rgba(255, 140, 40, ${0.55 * flick})`;
    ellipse(ctx, 855, 438, 16, 11);
    ctx.fill();
    // Kettle on top.
    ctx.fillStyle = '#3a3f4a';
    ellipse(ctx, 855, 392, 22, 12);
    ctx.fill();
    ctx.fillRect(850, 374, 10, 12);
    // Pipe up the wall.
    ctx.fillStyle = '#31353f';
    ctx.fillRect(845, 300, 20, 96);
  }

  function drawLamp(state, t) {
    const lit = state.flags.lampLit;
    const cx = 640;
    // Pedestal.
    ctx.fillStyle = '#2c1f14';
    ctx.fillRect(cx - 70, 404, 140, 16);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(cx - 46, 420, 92, 100);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 56, 404, 112, 8);
    // Brass base and cage.
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, cx, 404, 74, 16);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 58, 210, 10, 194);
    ctx.fillRect(cx + 48, 210, 10, 194);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, cx, 210, 66, 14);
    ctx.fill();
    ctx.fillRect(cx - 8, 164, 16, 46);
    ellipse(ctx, cx, 164, 26, 10);
    ctx.fill();
    // Glass panes: dark until lit, then warm with a flame.
    const glass = ctx.createLinearGradient(cx - 50, 210, cx + 50, 404);
    if (lit) {
      glass.addColorStop(0, '#ffe9a8');
      glass.addColorStop(0.6, '#ffc95e');
      glass.addColorStop(1, '#ff9d2e');
    } else if (state.flags.lampOiled) {
      glass.addColorStop(0, '#3d4a5e');
      glass.addColorStop(1, '#232c3d');
    } else {
      glass.addColorStop(0, PALETTE.glassDark);
      glass.addColorStop(1, '#141a26');
    }
    ctx.fillStyle = glass;
    ctx.fillRect(cx - 50, 222, 100, 170);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 222);
    ctx.lineTo(cx, 392);
    ctx.moveTo(cx - 50, 307);
    ctx.lineTo(cx + 50, 307);
    ctx.stroke();
    if (lit) {
      // Flame.
      const flick = Math.sin(t * 11) * 3 + Math.sin(t * 27) * 2;
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(cx, 290 + flick);
      ctx.quadraticCurveTo(cx + 22, 340, cx, 380);
      ctx.quadraticCurveTo(cx - 22, 340, cx, 290 + flick);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(cx, 320 + flick);
      ctx.quadraticCurveTo(cx + 11, 350, cx, 370);
      ctx.quadraticCurveTo(cx - 11, 350, cx, 320 + flick);
      ctx.closePath();
      ctx.fill();
      // Warm halo over the room.
      const halo = ctx.createRadialGradient(cx, 300, 20, cx, 300, 340);
      halo.addColorStop(0, 'rgba(255, 200, 90, 0.28)');
      halo.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    // The beam: a slow sweep across the sea once the lamp burns.
    if (lit) {
      const angle = -0.5 + (Math.sin((t - state.litAt) * 0.45) + 1) * 0.5;
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(cx, 300);
      const bx = cx + Math.cos(angle) * 700;
      const by = 300 + Math.sin(angle) * 700;
      const px = -Math.sin(angle) * 60;
      const py = Math.cos(angle) * 60;
      ctx.lineTo(bx + px, by + py);
      ctx.lineTo(bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPortrait() {
    // The old keeper, framed on the wall left of the window, watching over the room.
    ctx.fillStyle = '#2c1f14';
    ctx.fillRect(136, 140, 112, 136);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(142, 146, 100, 124);
    ctx.fillStyle = '#1d3247';
    ctx.fillRect(148, 152, 88, 112);
    // Shoulders, beard, face, cap.
    ctx.fillStyle = '#2e4a6e';
    ctx.beginPath();
    ctx.moveTo(160, 264);
    ctx.quadraticCurveTo(192, 220, 224, 264);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(178, 222);
    ctx.lineTo(192, 262);
    ctx.lineTo(206, 222);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b98d';
    ellipse(ctx, 192, 200, 17, 19);
    ctx.fill();
    ctx.fillStyle = '#2e4a6e';
    ctx.beginPath();
    ctx.arc(192, 196, 18, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(174, 192, 36, 5);
    ctx.fillStyle = '#1a1d24';
    ellipse(ctx, 185, 200, 2, 2.6);
    ctx.fill();
    ellipse(ctx, 199, 200, 2, 2.6);
    ctx.fill();
  }

  function drawCat(state, t) {
    const x = 912;
    const y = FLOOR_Y;
    const tail = Math.sin(t * 1.8) * 6;
    // Tail.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 34, y - 26);
    ctx.quadraticCurveTo(x + 62, y - 34 + tail, x + 58, y - 62 + tail);
    ctx.stroke();
    // Body, curled.
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, x, y - 24, 46, 26);
    ctx.fill();
    // Head.
    ellipse(ctx, x - 42, y - 44, 22, 19);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(x - 58, y - 56);
    ctx.lineTo(x - 54, y - 74);
    ctx.lineTo(x - 44, y - 58);
    ctx.closePath();
    ctx.moveTo(x - 32, y - 58);
    ctx.lineTo(x - 28, y - 74);
    ctx.lineTo(x - 20, y - 56);
    ctx.closePath();
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 44);
    ctx.lineTo(x - 6, y - 44);
    ctx.moveTo(x - 14, y - 32);
    ctx.lineTo(x - 2, y - 32);
    ctx.moveTo(x + 14, y - 40);
    ctx.lineTo(x + 26, y - 40);
    ctx.stroke();
    // Eye: open, then a slow blink.
    const blink = (t % 4.2) < 0.12 ? 0.15 : 1;
    ctx.fillStyle = '#1a1d24';
    ellipse(ctx, x - 48, y - 46, 3.4, 3.4 * blink);
    ctx.fill();
    ctx.fillStyle = '#c96a3a';
    ellipse(ctx, x - 48, y - 46, 1.4, 1.4 * blink);
    ctx.fill();
    // Nose and whiskers.
    ctx.fillStyle = '#c96a7a';
    ellipse(ctx, x - 62, y - 40, 3, 2.4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 60, y - 40);
    ctx.lineTo(x - 78, y - 44);
    ctx.moveTo(x - 60, y - 38);
    ctx.lineTo(x - 78, y - 36);
    ctx.stroke();
  }

  function drawWren(state, t) {
    const wren = state.wren;
    const x = wren.x;
    const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 4 : Math.sin(t * 2) * 1.5;
    const y = FLOOR_Y - bob;
    const f = wren.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f, 1);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ellipse(ctx, 0, bob, 30, 7);
    ctx.fill();
    // Boots.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-14, -16, 12, 16);
    ctx.fillRect(2, -16, 12, 16);
    // Oilskin coat.
    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(-20, -14);
    ctx.quadraticCurveTo(-24, -58, -12, -66);
    ctx.lineTo(12, -66);
    ctx.quadraticCurveTo(24, -58, 20, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(-20, -20, 40, 6);
    // Belt.
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-20, -34, 40, 6);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-4, -34, 8, 6);
    // Scarf, fluttering.
    ctx.fillStyle = PALETTE.scarf;
    ctx.fillRect(-10, -70, 20, 10);
    ctx.beginPath();
    ctx.moveTo(-8, -62);
    ctx.quadraticCurveTo(-26 - Math.sin(t * 3) * 4, -52, -20, -40);
    ctx.lineTo(-6, -44);
    ctx.closePath();
    ctx.fill();
    // Head.
    ctx.fillStyle = PALETTE.skin;
    ellipse(ctx, 0, -82, 15, 16);
    ctx.fill();
    // Hair and keeper's cap.
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(0, -86, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2e4a6e';
    ctx.beginPath();
    ctx.arc(0, -88, 16, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-16, -90, 32, 5);
    // Eye and a freckled cheek.
    ctx.fillStyle = '#1a1d24';
    ellipse(ctx, 6, -82, 2.2, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(160, 90, 40, 0.8)';
    ellipse(ctx, 9, -76, 1.2, 1.2);
    ctx.fill();
    ellipse(ctx, 12, -78, 1.2, 1.2);
    ctx.fill();
    // Arm reaching toward what she faces.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, -56);
    ctx.lineTo(24, -44);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotGlow(state, t, hovered) {
    for (const h of HOTSPOTS) {
      // Taken items stop glowing.
      if (h.id === 'oil' && state.flags.hasOil) continue;
      if (h.id === 'matches' && state.flags.hasMatches) continue;
      const pulse = 0.5 + Math.sin(t * 2.4 + h.rect.x) * 0.2;
      const isHover = hovered && hovered.id === h.id;
      const pad = isHover ? 10 : 6;
      ctx.save();
      ctx.globalAlpha = isHover ? 0.95 : pulse * 0.55;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = isHover ? 3 : 2;
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -t * 14;
      roundRect(ctx, h.rect.x - pad, h.rect.y - pad, h.rect.w + pad * 2, h.rect.h + pad * 2, 12);
      ctx.stroke();
      ctx.restore();
      // A small sparkle dot at the hotspot's top edge.
      ctx.fillStyle = isHover ? '#fff3c4' : PALETTE.gold;
      ctx.globalAlpha = isHover ? 1 : 0.6 + Math.sin(t * 3 + h.rect.x) * 0.3;
      ellipse(ctx, h.rect.x + h.rect.w / 2, h.rect.y - pad, 3.5, 3.5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawCursorLabel(hovered, mouse) {
    if (!hovered || mouse.x < 0) return;
    const label = `${hovered.verb} — ${hovered.label}`;
    ctx.font = '600 15px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 22;
    let x = mouse.x + 18;
    let y = mouse.y - 34;
    if (x + w > FIELD.width - 8) x = mouse.x - w - 10;
    if (y < 8) y = mouse.y + 22;
    ctx.fillStyle = 'rgba(16, 18, 30, 0.92)';
    roundRect(ctx, x, y, w, 28, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 11, y + 15);
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(12, 14, 22, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, 44);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOTHLIGHT', 20, 23);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px system-ui, sans-serif';
    const goal = state.flags.lampLit
      ? 'The lamp burns — the Marigold is safe.'
      : state.flags.lampOiled
        ? 'The lamp is oiled. It needs a spark.'
        : state.flags.hasOil || state.flags.hasMatches
          ? 'Oil from the shelf, matches from the desk, then the lamp.'
          : 'Relight the great lamp before the ship reaches the rocks.';
    ctx.fillText(goal, 170, 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}   ·   ${state.clicks} clicks`, FIELD.width - 20, 23);
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    const y = 560;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 24, y, FIELD.width - 48, 78, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (!d) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Click something in the room — the lamp, the shelf, the desk, the cat, the window.', 44, y + 39);
      return;
    }
    const shown = d.text.slice(0, Math.floor(state.dialogueShown));
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(d.speaker, 44, y + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px Georgia, serif';
    wrapText(shown, 44, y + 50, FIELD.width - 96, 22);
    if (state.typing) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to skip', FIELD.width - 44, y + 26);
    }
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
  }

  function drawItemIcon(itemId, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    if (itemId === 'oil') {
      ctx.scale(size / 52, size / 52);
      drawOilCan(0, 0);
    } else {
      ctx.scale(size / 48, size / 48);
      drawMatchbox(0, 0);
    }
    ctx.restore();
  }

  function drawInventory(state) {
    const y = 648;
    ctx.fillStyle = 'rgba(12, 14, 22, 0.85)';
    ctx.fillRect(0, y, FIELD.width, 72);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, y, FIELD.width, 2);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PACK', 24, y + 36);
    const slots = [
      { item: 'oil', x: 470 },
      { item: 'matches', x: 572 },
    ];
    for (const slot of slots) {
      const has = state.inventory.includes(slot.item);
      const selected = state.selected === slot.item;
      ctx.fillStyle = has ? '#2a2f42' : 'rgba(255,255,255,0.05)';
      roundRect(ctx, slot.x, y + 8, 90, 56, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.stroke();
      if (has) {
        drawItemIcon(slot.item, slot.x + 45, y + 30, 34);
        ctx.fillStyle = PALETTE.text;
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[slot.item].name, slot.x + 45, y + 54);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('— empty —', slot.x + 45, y + 36);
      }
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click an item to hold it, then click where to use it.  H — hint from Brine   ·   M — mute', 700, y + 36);
  }

  function drawTitle(state, t) {
    ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 74px Georgia, serif';
    ctx.fillText('MOTHLIGHT', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Wren and the last lamp', FIELD.width / 2, 292);
    ctx.font = '17px Georgia, serif';
    const lines = [
      'A storm is driving the Marigold onto the rocks, and the great lamp is dark.',
      'You are Wren, the keeper\'s apprentice. Find oil, find a spark — and light it.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 350 + i * 28));
    const pulse = 0.65 + Math.sin(t * 3) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('— Click anywhere to begin —', FIELD.width / 2, 470);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('A point-and-click adventure · mouse to walk and use · H for a hint · M to mute', FIELD.width / 2, 520);
  }

  function drawWon(state) {
    ctx.fillStyle = 'rgba(8, 10, 18, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 52px Georgia, serif';
    ctx.fillText('THE SHIP IS SAFE', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('The Marigold turns for the safe channel, guided home by your light.', FIELD.width / 2, 296);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.font = '17px Georgia, serif';
    ctx.fillText(`Lit in ${mins}:${String(secs).padStart(2, '0')}  ·  ${state.clicks} clicks`, FIELD.width / 2, 340);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText('— Click to play again —', FIELD.width / 2, 400);
  }

  /** Paint one frame of `state` at animation time `t` (seconds). */
  function draw(state, t, mouse, hovered) {
    fitCanvas();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawRoom(state, t);
    drawPortrait();
    drawWindow(t);
    drawShelf(state);
    drawDesk(state);
    drawStove(t);
    drawLamp(state, t);
    drawCat(state, t);
    drawWren(state, t);
    if (state.screen === SCREEN_PLAY) drawHotspotGlow(state, t, hovered);
    drawTopBar(state);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_PLAY) drawCursorLabel(hovered, mouse);
    if (state.screen === SCREEN_TITLE) drawTitle(state, t);
    if (state.screen === SCREEN_WON) drawWon(state);
  }

  return { draw };
}
