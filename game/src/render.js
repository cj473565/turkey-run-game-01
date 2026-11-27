// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred, the
// margin filled with the backdrop colour. Flat shapes (a running turkey,
// the farmer behind it, fences, hay bales, the oven, thrown knives, corn),
// canvas text for the HUD and the panels.
import { FIELD, FONT, LIVES, PALETTE, RUN, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** The panel's width; its height grows with its lines. */
const PANEL = { width: 800, top: 140, line: 34, bottom: 76 };

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function sky(scroll) {
    const grad = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Low autumn sun.
    context.fillStyle = PALETTE.sun;
    context.beginPath();
    context.arc(1060, 130, 52, 0, Math.PI * 2);
    context.fill();
    // Drifting clouds, slow parallax.
    context.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 4; i += 1) {
      const cx = (((i * 397 + 120 - scroll * 0.15) % 1500) + 1500) % 1500 - 110;
      const cy = 70 + i * 46;
      context.beginPath();
      context.ellipse(cx, cy, 74, 22, 0, 0, Math.PI * 2);
      context.ellipse(cx + 52, cy + 8, 52, 18, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  function hills(scroll) {
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 80) {
      context.lineTo(x, FIELD.groundY - 90 - Math.sin((x + scroll * 0.4) * 0.006) * 42);
    }
    context.lineTo(FIELD.width, FIELD.groundY);
    context.closePath();
    context.fill();
    // The red barn, far parallax.
    const bx = (((820 - scroll * 0.6) % 2200) + 2200) % 2200 - 460;
    context.fillStyle = PALETTE.barn;
    context.fillRect(bx, FIELD.groundY - 118, 150, 118);
    context.fillStyle = PALETTE.barnRoof;
    context.beginPath();
    context.moveTo(bx - 12, FIELD.groundY - 118);
    context.lineTo(bx + 75, FIELD.groundY - 168);
    context.lineTo(bx + 162, FIELD.groundY - 118);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.panel;
    context.fillRect(bx + 58, FIELD.groundY - 62, 34, 62);
  }

  function ground(scroll) {
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 14);
    // Grass tufts and pebbles, placed by a hash of their world slot.
    for (let slot = 0; slot < 22; slot += 1) {
      const wx = Math.floor(scroll / 90) + slot;
      const x = wx * 90 - scroll;
      if (x < -20 || x > FIELD.width + 20) continue;
      const h = hash(wx);
      if (h < 0.45) {
        context.strokeStyle = PALETTE.grass;
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(x, FIELD.groundY + 16);
        context.lineTo(x - 5, FIELD.groundY + 4);
        context.moveTo(x + 4, FIELD.groundY + 16);
        context.lineTo(x + 8, FIELD.groundY + 5);
        context.stroke();
      } else if (h > 0.85) {
        context.fillStyle = PALETTE.dirt;
        context.beginPath();
        context.ellipse(x, FIELD.groundY + 48, 12, 5, 0, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  /** The turkey, mid-stride: tail fan, brown body, head, wattle, running legs. */
  function drawTurkey(state, elapsed) {
    const t = state.turkey;
    const cx = TURKEY.x + TURKEY.width / 2;
    const base = t.y + TURKEY.height;
    const phase = t.grounded ? elapsed * 14 : 0;
    const bob = t.grounded ? Math.abs(Math.sin(phase)) * 3 : 0;
    if (t.invulnerable > 0 && Math.floor(t.invulnerable * 10) % 2 === 0) return;
    for (let i = 0; i < 3; i += 1) {
      context.fillStyle = PALETTE.tail[i];
      context.beginPath();
      context.arc(cx - 18, base - 12 - bob, TURKEY.width * (0.62 - i * 0.12), Math.PI * 0.9, Math.PI * 2.05);
      context.fill();
    }
    context.fillStyle = PALETTE.turkey;
    context.beginPath();
    context.ellipse(cx, base - 14 - bob, TURKEY.width * 0.36, TURKEY.height * 0.62, 0, 0, Math.PI * 2);
    context.fill();
    // Wing.
    context.fillStyle = PALETTE.tail[0];
    context.beginPath();
    context.ellipse(cx - 2, base - 16 - bob, 14, 9, -0.4, 0, Math.PI * 2);
    context.fill();
    // Head, beak and wattle at the front.
    context.fillStyle = PALETTE.head;
    context.beginPath();
    context.arc(cx + 20, base - 44 - bob, 11, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.beak;
    context.beginPath();
    context.moveTo(cx + 29, base - 46 - bob);
    context.lineTo(cx + 40, base - 42 - bob);
    context.lineTo(cx + 29, base - 39 - bob);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.wattle;
    context.fillRect(cx + 26, base - 36 - bob, 5, 9);
    // Legs: alternating strides on the ground, tucked under the body in the air.
    context.strokeStyle = PALETTE.leg;
    context.lineWidth = 4;
    if (!t.grounded) {
      context.beginPath();
      context.moveTo(cx - 6, base - 4);
      context.lineTo(cx - 4, base + 8);
      context.moveTo(cx + 8, base - 4);
      context.lineTo(cx + 10, base + 8);
      context.stroke();
      return;
    }
    const swing = Math.sin(phase) * 9;
    context.beginPath();
    context.moveTo(cx - 6, base - 4);
    context.lineTo(cx - 6 + swing, FIELD.groundY);
    context.moveTo(cx + 8, base - 4);
    context.lineTo(cx + 8 - swing, FIELD.groundY);
    context.stroke();
  }

  /** The farmer, chasing from behind with his carving knife raised. */
  function drawFarmer(state, elapsed) {
    const gap = 60 + state.lives * 40;
    const x = TURKEY.x - gap;
    if (x < -90) return;
    const base = FIELD.groundY;
    const phase = elapsed * 14;
    const bob = Math.abs(Math.sin(phase)) * 3;
    const cx = x + 30;
    // Legs.
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 7;
    const swing = Math.sin(phase) * 11;
    context.beginPath();
    context.moveTo(cx - 6, base - 34);
    context.lineTo(cx - 6 + swing, base);
    context.moveTo(cx + 6, base - 34);
    context.lineTo(cx + 6 - swing, base);
    context.stroke();
    // Overalls and shirt.
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 14, base - 62 - bob, 28, 32);
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(cx - 14, base - 84 - bob, 28, 24);
    // Head and straw hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx, base - 92 - bob, 11, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath();
    context.ellipse(cx, base - 100 - bob, 20, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(cx - 10, base - 112 - bob, 20, 12);
    // Arm with the carving knife, raised.
    context.strokeStyle = PALETTE.farmerSkin;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(cx + 12, base - 76 - bob);
    context.lineTo(cx + 30, base - 104 - bob);
    context.stroke();
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(cx + 30, base - 104 - bob);
    context.lineTo(cx + 52, base - 118 - bob);
    context.lineTo(cx + 34, base - 98 - bob);
    context.closePath();
    context.fill();
  }

  function drawFence(o) {
    context.fillStyle = PALETTE.fence;
    context.fillRect(o.x, o.y, 8, o.height);
    context.fillRect(o.x + o.width - 8, o.y, 8, o.height);
    context.fillRect(o.x, o.y + 8, o.width, 7);
    context.fillRect(o.x, o.y + o.height - 16, o.width, 7);
  }

  function drawHay(o) {
    context.fillStyle = PALETTE.hay;
    context.beginPath();
    context.arc(o.x + o.width / 2, o.y + o.height / 2, o.width / 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.hayDark;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(o.x + o.width / 2, o.y + o.height / 2, o.width / 4, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(o.x + o.width / 2, o.y + o.height / 2, o.width / 2 - 6, 0.6, 2.4);
    context.stroke();
  }

  function drawOven(o, elapsed) {
    context.fillStyle = PALETTE.oven;
    context.fillRect(o.x, o.y, o.width, o.height);
    context.fillRect(o.x + o.width / 2 - 10, o.y - 26, 20, 26);
    // Glowing door.
    context.fillStyle = PALETTE.ovenDoor;
    context.fillRect(o.x + 18, o.y + o.height - 62, o.width - 36, 46);
    context.fillStyle = PALETTE.ovenGlow;
    context.fillRect(o.x + 26, o.y + o.height - 54, o.width - 52, 30);
    // Smoke puffs, rising on the clock.
    context.fillStyle = 'rgba(120, 120, 130, 0.55)';
    for (let i = 0; i < 3; i += 1) {
      const p = ((elapsed * 0.4 + i / 3) % 1);
      context.beginPath();
      context.arc(o.x + o.width / 2 + Math.sin(p * 9) * 6, o.y - 30 - p * 46, 6 + p * 9, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawKnife(k) {
    context.save();
    context.translate(k.x + k.width / 2, k.y + k.height / 2);
    context.rotate(-0.25);
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(-k.width / 2, -4, 14, 8);
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(-k.width / 2 + 14, -6);
    context.lineTo(k.width / 2 - 6, -6);
    context.lineTo(k.width / 2, 0);
    context.lineTo(k.width / 2 - 6, 6);
    context.lineTo(-k.width / 2 + 14, 6);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawCorn(c) {
    context.fillStyle = PALETTE.cornHusk;
    context.beginPath();
    context.moveTo(c.x - 2, c.y + c.size);
    context.lineTo(c.x + c.size / 2, c.y + c.size + 8);
    context.lineTo(c.x + c.size + 2, c.y + c.size);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.corn;
    context.beginPath();
    context.ellipse(c.x + c.size / 2, c.y + c.size / 2, c.size / 3, c.size / 2, 0, 0, Math.PI * 2);
    context.fill();
  }

  function heart(x, y, size, filled) {
    context.fillStyle = filled ? '#d43d2f' : 'rgba(43, 33, 24, 0.25)';
    context.beginPath();
    context.moveTo(x, y + size * 0.9);
    context.bezierCurveTo(x - size, y + size * 0.2, x - size * 0.5, y - size * 0.6, x, y - size * 0.1);
    context.bezierCurveTo(x + size * 0.5, y - size * 0.6, x + size, y + size * 0.2, x, y + size * 0.9);
    context.fill();
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(`Score ${state.score}`, 24, 18, 28, PALETTE.text, 'left');
    text(`${Math.floor(state.distance)} m / ${RUN.goalMetres} m`, FIELD.width / 2, 18, 28, PALETTE.text, 'center');
    text(`Level ${state.level}`, FIELD.width - 340, 18, 28, PALETTE.text, 'left');
    for (let i = 0; i < LIVES; i += 1) {
      heart(FIELD.width - 60 - i * 36, 30, 13, i < state.lives);
    }
  }

  function drawPanel(title, lines, prompt, titleColor) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 46, titleColor ?? PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + PANEL.top + i * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 38, 24, PALETTE.good, 'center');
  }

  const TITLE_LINES = [
    'Thanksgiving dinner is coming — and you are the main course.',
    'Jump the fences, the hay bales and the oven. Grab the corn.',
    'Three stumbles and the farmer catches you. Run 1000 m to escape.',
    'Space, Up or click to jump. P pauses.',
    '',
  ];
  const PAUSED_LINES = ['The farmer waits for no turkey.'];
  const CAUGHT_LINES = ['', ''];
  const ESCAPED_LINES = ['', ''];

  /** Paint one frame: the farm, then the HUD or a panel for the screen. */
  function draw(state, screen, best, elapsed) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    sky(state.scroll);
    hills(state.scroll);
    ground(state.scroll);
    for (const c of state.corns) if (c.active) drawCorn(c);
    for (const o of state.obstacles) {
      if (!o.active) continue;
      if (o.kind === 0) drawFence(o);
      else if (o.kind === 1) drawHay(o);
      else drawOven(o, elapsed);
    }
    for (const k of state.knives) if (k.active) drawKnife(k);
    drawFarmer(state, elapsed);
    drawTurkey(state, elapsed);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[4] = `Best ${best}`;
      drawPanel('TURKEY RUN', TITLE_LINES, 'Press Space or click to run', PALETTE.bad);
      return;
    }
    drawHud(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', PAUSED_LINES, 'Press P to keep running');
    } else if (screen === SCREEN_OVER) {
      if (state.escaped) {
        ESCAPED_LINES[0] = `Score ${state.score}  ·  Best ${best}`;
        ESCAPED_LINES[1] = 'You outran Thanksgiving dinner.';
        drawPanel('ESCAPED!', ESCAPED_LINES, 'Press Space or click to run again', PALETTE.good);
      } else {
        CAUGHT_LINES[0] = `Score ${state.score}  ·  Best ${best}`;
        CAUGHT_LINES[1] = `You made it ${Math.floor(state.distance)} m before the farmer caught you.`;
        drawPanel('CAUGHT FOR DINNER', CAUGHT_LINES, 'Press Space or click to run again', PALETTE.bad);
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
