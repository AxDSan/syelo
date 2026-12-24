"use strict";
/* The yellow stars Syelo trails behind its pointer, as the app draws them (crates/overlay):
   one every 13 pixels of the way, each with four points, a dark rim and a soft glow, falling
   a little while it fades. */
class Stars {
  /* `k`: how big, 1 being the size they have on a desktop. */
  constructor(canvas, k = 1) {
    this.canvas = canvas;
    this.brush = canvas.getContext("2d");
    this.k = k;
    this.all = [];
    this.last = null;
    this.way = 0;
    this.awake = false;
    this.shown = null;
  }

  static LIFE = 520;
  static EVERY = 13;
  static REACH = 2.6;

  /* One star, large, painted once: every other is a copy of it. */
  static stamp() {
    if (Stars.picture) return Stars.picture;
    const size = 40, side = size * Stars.REACH * 2, c = document.createElement("canvas"), b = c.getContext("2d");
    c.width = c.height = side;
    b.translate(side / 2, side / 2);
    const glow = b.createRadialGradient(0, 0, 0, 0, 0, side / 2);
    for (const [at, much] of [[0, 0.55], [0.45, 0.2], [1, 0]]) glow.addColorStop(at, `rgba(255, 190, 40, ${much})`);
    b.fillStyle = glow;
    b.fillRect(-side / 2, -side / 2, side, side);
    for (const [reach, waist, colour] of [[2.1, 0.46, "rgba(205, 128, 0, .75)"], [1.85, 0.36, "#FFC93C"], [0.8, 0.2, "rgba(255, 248, 220, .95)"]]) {
      const p = size * reach, w = size * waist;
      b.beginPath();
      for (const [x, y] of [[0, -p], [w, -w], [p, 0], [w, w], [0, p], [-w, w], [-p, 0], [-w, -w]]) b.lineTo(x, y);
      b.closePath();
      b.fillStyle = colour;
      b.fill();
    }
    return (Stars.picture = c);
  }

  /* The pointer is here now. */
  to(x, y) {
    const from = this.last;
    this.last = { x, y };
    if (!from) return;
    const dx = x - from.x, dy = y - from.y, far = Math.hypot(dx, dy), every = Stars.EVERY * this.k;
    if (far < 0.01) return;
    const now = performance.now(), jump = far > 140 * this.k;
    let at = every - this.way, left = 0;
    for (; at <= far && left < 70; left++) {
      const side = Math.random() * 2 - 1, big = Math.random(), fall = Math.random(), out = side * (3 + 7 * fall) * this.k;
      this.all.push({ x: from.x + (dx * at) / far - (dy / far) * out, y: from.y + (dy * at) / far + (dx / far) * out, dx: side * 10 * this.k, dy: (8 + 16 * fall) * this.k, size: (2 + 3.6 * big * big) * this.k, born: now + (jump ? (at / far) * 260 : 0) });
      at += jump ? Math.max(far / 60, every) : every;
    }
    this.way = at > far ? every - (at - far) : 0;
    if (this.all.length > 400) this.all.splice(0, this.all.length - 400);
    if (!this.awake && this.all.length) { this.awake = true; this.canvas.hidden = false; requestAnimationFrame((t) => this.paint(t)); }
  }

  /* The next place it is seen at starts a new trail. */
  lift() { this.last = null; this.way = 0; }

  paint() {
    const now = performance.now(), { canvas, brush } = this, d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; this.shown = null; }
    brush.setTransform(d, 0, 0, d, 0, 0);
    // Only where there were stars is there anything to wipe.
    if (this.shown) { const [l, t, r, b] = this.shown; brush.clearRect(l, t, r - l, b - t); }
    this.all = this.all.filter((s) => now - s.born < Stars.LIFE);
    let box = null;
    const star = Stars.stamp();
    for (const s of this.all) {
      if (now < s.born) continue;
      const age = (now - s.born) / Stars.LIFE, left = 1 - age, r = s.size * (0.45 + 0.55 * left) * Stars.REACH;
      const x = s.x + s.dx * age, y = s.y + s.dy * age * age;
      brush.globalAlpha = left;
      brush.drawImage(star, x - r, y - r, r * 2, r * 2);
      box = box ? [Math.min(box[0], x - r), Math.min(box[1], y - r), Math.max(box[2], x + r), Math.max(box[3], y + r)] : [x - r, y - r, x + r, y + r];
    }
    brush.globalAlpha = 1;
    this.shown = box && [box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1];
    this.awake = this.all.length > 0;
    // With no star on it, it lies over nothing.
    this.canvas.hidden = !this.awake;
    if (this.awake) requestAnimationFrame((t) => this.paint(t));
  }
}
