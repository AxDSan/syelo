// The pill's face: a drop of liquid that the voice pushes about.
//
// Its outline is a circle with waves running on it. Each wave (two bulges, three, four…)
// swings by itself the way the surface of a drop does: the more bulges, the faster it
// swings (the square of its pace goes with n·(n²-1)) and the sooner it dies away. A loud,
// dark sound pushes the slow, wide ones and a hiss the quick, fine ones, so what is said
// can be seen in the shape. Nothing here is played back: with no sound it comes to rest.

const DROP_WAVES = [2, 3, 4, 5, 6];
/// How much of a hum and of a hiss goes into each of them.
const DROP_HUM = [0.66, 0.66, 0.34, 0.16, 0.06];
const DROP_HISS = [0.06, 0.16, 0.3, 0.38, 0.32];
/// Swings a second of the widest wave.
const DROP_PACE = 1.55;
/// The outline never moves further than this from the circle, as a part of its radius.
const DROP_MOST = 0.36;
const DROP_POINTS = 56;
/// A push is felt over about this long, in seconds: without it a syllable is a jerk.
const DROP_FELT = 0.045;

class Drop {
  constructor() {
    this.waves = DROP_WAVES.map((n, i) => ({
      n,
      pace: 2 * Math.PI * DROP_PACE * Math.sqrt((n * (n * n - 1)) / 6),
      dying: 1.9 + 0.42 * n * n,
      a: 0,
      b: 0,
      va: 0,
      vb: 0,
      // Pushes it has not felt yet: a push takes a moment.
      fa: 0,
      fb: 0,
      side: i * 2.4,
    }));
    this.level = 0;
    this.heard = 0;
    this.bright = 0.2;
    this.loudest = 4;
    // Where it hangs, and how it lags behind its own push.
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.size = 0;
    this.rings = [];
    this.time = 0;
  }

  /// How loud a sound is, from 0 to 1, against the quietest that counts as a voice and the
  /// loudest there was lately: the ear hears in ratios, and so does this.
  loudness(rms, threshold) {
    const times = rms / Math.max(threshold, 0.004);
    this.loudest = Math.max(4, times, this.loudest * 0.997);
    if (times <= 0.45) return 0;
    return Math.min(1, Math.log(times / 0.45) / Math.log(this.loudest / 0.45));
  }

  /// A sound of this loudness (0 to 1). `bright`: 0 for a hum, 1 for a hiss.
  hear(level, bright) {
    const rise = Math.max(0, level - this.heard);
    this.heard = level;
    this.bright += (bright - this.bright) * 0.6;
    const push = rise * 1.5 + level * 0.34;
    if (push < 0.02) return;
    for (const wave of this.waves) {
      const i = wave.n - 2;
      const share = (1 - this.bright) * DROP_HUM[i] + this.bright * DROP_HISS[i];
      // Each syllable pushes from another side. Within one the side stays: turned a little
      // with every push the bulges would run round and round, and a drop swings in place.
      if (rise > 0.1) wave.side += (Math.random() < 0.5 ? -1 : 1) * (0.7 + 1.3 * Math.random());
      const kick = push * share * wave.pace * (0.6 + 0.8 * Math.random()) * 0.3;
      wave.fa += kick * Math.cos(wave.side);
      wave.fb += kick * Math.sin(wave.side);
    }
    const from = this.waves[1].side;
    this.vx += rise * 26 * Math.cos(from);
    this.vy += rise * 26 * Math.sin(from);
    if (rise > 0.4 && this.rings.length < 2 && !(this.rings.at(-1)?.age < 0.35)) {
      this.rings.push({ age: 0, strength: Math.min(1, 0.35 + rise), shape: this.outline() });
    }
  }

  /// Goes on by `dt` seconds. `rest`: how much it stirs when nothing is heard.
  step(dt, rest = 0.02) {
    this.time += dt;
    this.heard *= Math.exp(-dt * 5);
    this.level += (this.heard - this.level) * (1 - Math.exp(-dt * (this.heard > this.level ? 22 : 6)));
    const parts = Math.max(1, Math.ceil(dt / 0.004));
    const part = dt / parts;
    const felt = 1 - Math.exp(-part / DROP_FELT);
    for (let i = 0; i < parts; i++) {
      for (const wave of this.waves) {
        const pull = wave.pace * wave.pace;
        // It is never quite still: a slow stir, wider than it is quick.
        const stir = (rest * pull * 2) / (wave.n * wave.n);
        const at = this.time * (0.5 + 0.23 * wave.n);
        wave.va += (stir * Math.sin(at) - pull * wave.a - wave.dying * wave.va) * part;
        wave.vb += (stir * Math.cos(at * 0.83 + wave.n) - pull * wave.b - wave.dying * wave.vb) * part;
        wave.va += wave.fa * felt;
        wave.vb += wave.fb * felt;
        wave.fa -= wave.fa * felt;
        wave.fb -= wave.fb * felt;
        wave.a += wave.va * part;
        wave.b += wave.vb * part;
      }
      this.vx += (-95 * this.x - 7 * this.vx) * part;
      this.vy += (-95 * this.y - 7 * this.vy) * part;
      this.x += this.vx * part;
      this.y += this.vy * part;
    }
    this.size += (this.level - this.size) * (1 - Math.exp(-dt * 12));
    for (const ring of this.rings) ring.age += dt;
    this.rings = this.rings.filter((ring) => ring.age < 0.75);
  }

  /// How far the outline is from the middle all the way round, the circle being 1.
  outline() {
    const all = [];
    let area = 0;
    for (let i = 0; i < DROP_POINTS; i++) {
      const at = (i / DROP_POINTS) * 2 * Math.PI;
      let out = 0;
      for (const { n, a, b } of this.waves) out += a * Math.cos(n * at) + b * Math.sin(n * at);
      const r = 1 + DROP_MOST * Math.tanh(out / DROP_MOST);
      all.push(r);
      area += r * r;
    }
    // Liquid does not get more by being pushed.
    const same = Math.sqrt(DROP_POINTS / area);
    return all.map((r) => r * same);
  }

  /// How far from round it is, for tests.
  bent() {
    const shape = this.outline();
    return Math.max(...shape) - Math.min(...shape);
  }

  trace(ctx, shape, x, y, radius) {
    const point = (i) => {
      const at = ((i % DROP_POINTS) / DROP_POINTS) * 2 * Math.PI;
      const r = shape[i % DROP_POINTS] * radius;
      return [x + r * Math.cos(at), y + r * Math.sin(at)];
    };
    ctx.beginPath();
    let [px, py] = point(0);
    let [nx, ny] = point(1);
    ctx.moveTo((px + nx) / 2, (py + ny) / 2);
    for (let i = 1; i <= DROP_POINTS; i++) {
      [px, py] = point(i);
      [nx, ny] = point(i + 1);
      ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
    }
    ctx.closePath();
  }

  /// Draws it in the middle of a canvas `side` wide, `radius` when at rest. `faint`: 0 to 1.
  draw(ctx, side, radius, faint = 1) {
    ctx.clearRect(0, 0, side, side);
    const lag = radius * 0.24;
    const shift = (v) => lag * Math.tanh(v);
    const x = side / 2 + shift(this.x);
    const y = side / 2 + shift(this.y);
    const r = radius * (0.96 + 0.2 * this.size);
    const shape = this.outline();
    for (const ring of this.rings) {
      const t = ring.age / 0.75;
      const out = 1 - Math.pow(1 - t, 3);
      ctx.globalAlpha = faint * ring.strength * 0.42 * (1 - t) * (1 - t);
      ctx.lineWidth = radius * (0.14 - 0.08 * t);
      ctx.strokeStyle = "#8be6ff";
      // It rounds itself off as it goes out, as rings on water do.
      this.trace(ctx, ring.shape.map((v) => 1 + (v - 1) * (1 - 0.7 * t)), side / 2, side / 2, radius * (1 + 0.85 * out));
      ctx.stroke();
    }
    ctx.globalAlpha = faint;
    ctx.save();
    ctx.shadowColor = `rgba(84, 206, 255, ${(0.5 + 0.45 * this.size).toFixed(3)})`;
    ctx.shadowBlur = radius * (0.7 + 0.75 * this.size);
    this.trace(ctx, shape, x, y, r);
    // The light comes from above on the left; the bright side lags behind the push.
    const lx = x - r * 0.34 - shift(this.vx * 0.05);
    const ly = y - r * 0.42 - shift(this.vy * 0.05);
    const body = ctx.createRadialGradient(lx, ly, r * 0.04, x + r * 0.08, y + r * 0.12, r * 1.36);
    body.addColorStop(0, "#d8f8ff");
    body.addColorStop(0.26, "#6fdcff");
    body.addColorStop(0.6, "#2f8bff");
    body.addColorStop(1, "#1b3da6");
    ctx.fillStyle = body;
    ctx.fill();
    ctx.restore();
    // Inside: light gathered at the far edge, as in a drop on glass, and a glint.
    ctx.save();
    this.trace(ctx, shape, x, y, r);
    ctx.clip();
    const far = ctx.createRadialGradient(x + r * 0.42, y + r * 0.56, 0, x + r * 0.42, y + r * 0.56, r * 0.8);
    far.addColorStop(0, "rgba(126, 226, 255, 0.62)");
    far.addColorStop(1, "rgba(126, 226, 255, 0)");
    ctx.fillStyle = far;
    ctx.fillRect(0, 0, side, side);
    ctx.lineWidth = r * 0.13;
    ctx.strokeStyle = "rgba(214, 247, 255, 0.4)";
    this.trace(ctx, shape, x, y, r);
    ctx.stroke();
    ctx.translate(lx + r * 0.02, ly + r * 0.04);
    ctx.rotate(-0.7 + 0.5 * Math.tanh(this.waves[0].a * 3));
    ctx.scale(1, 0.56 + 0.2 * Math.tanh(this.waves[0].b * 3));
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.23, 0, 2 * Math.PI);
    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

if (typeof module !== "undefined") module.exports = { Drop };
