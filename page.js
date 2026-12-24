"use strict";
const $ = (what, from = document) => from.querySelector(what);
const all = (what, from = document) => [...from.querySelectorAll(what)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((done) => setTimeout(done, still ? 0 : ms));

/* The film: the clouds gather once, then the pointer they made hangs there and breathes. */
{
  const hero = $(".hero"), gather = $(".gather"), loop = $(".loop");
  const picture = () => { gather.remove(); loop.remove(); };
  if (still) picture();
  else {
    gather.playbackRate = 1.3;
    gather.addEventListener("ended", () => loop.play().then(() => hero.classList.add("settled")).catch(() => {}));
    gather.play().catch(picture);
    // Nobody is looking: rest.
    new IntersectionObserver(([hit]) => {
      const film = hero.classList.contains("settled") ? loop : gather;
      if (!film.isConnected || film.ended) return;
      hit.isIntersecting ? film.play().catch(() => {}) : film.pause();
    }).observe(hero);
  }
}

/* The bar wears the ground of the chapter under it. */
{
  const bar = $(".bar"), chapters = all("[data-ground]");
  let asked = false;
  const dress = () => {
    asked = false;
    const line = bar.offsetHeight / 2;
    const under = chapters.findLast((c) => c.getBoundingClientRect().top <= line) || chapters[0];
    const flat = under.classList.contains("wish") && !under.classList.contains("on") ? "#EFF5FC" : under.dataset.ground;
    let ground = flat;
    // Over the film it is clear, until the words below come up to it.
    if (under.classList.contains("hero") && scrollY > 40) ground = getComputedStyle(under).backgroundColor;
    if (under.classList.contains("asked")) {
      const bands = [$(".top", under), ...all("dl > div", under)];
      ground = getComputedStyle(bands.findLast((b) => b.getBoundingClientRect().top <= line) || bands[0]).backgroundColor;
    } else if (under.classList.contains("wish") && under.classList.contains("on")) ground = getComputedStyle(under).getPropertyValue("--on");
    bar.style.setProperty("--ground", ground);
    bar.style.setProperty("--ink", under.dataset.ink);
    const button = $(".button", bar);
    button.classList.toggle("dark", /FFC93C/i.test(ground) || under.dataset.ink !== "#fff");
  };
  const soon = () => { if (!asked) { asked = true; requestAnimationFrame(dress); } };
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  dress();
  window.dress = dress;
}

/* Parts come in one after the other, once. */
if (!still && "IntersectionObserver" in window) {
  document.documentElement.classList.add("moves");
  const seen = new IntersectionObserver((hits) => {
    hits.filter((h) => h.isIntersecting).forEach((hit, i) => {
      hit.target.style.setProperty("--wait", i * 0.075 + "s");
      hit.target.classList.add("seen");
      seen.unobserve(hit.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  all(".in").forEach((part) => seen.observe(part));
}

/* The switches. */
all(".wish").forEach((wish) => {
  const knob = $("button", wish);
  const turn = () => {
    knob.setAttribute("aria-checked", String(wish.classList.toggle("on")));
    dress();
  };
  wish.addEventListener("click", turn);
});

/* The closing pointer drifts a little with the scroll. */
if (!still) {
  const thing = $(".end .thing"), shape = $("img", thing);
  addEventListener("scroll", () => {
    const box = thing.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const way = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
    shape.style.transform = `translate(${way * 7}%, ${way * 11}%) rotate(${way * -5}deg)`;
  }, { passive: true });
}

/* The small desktop. It does what the sentence says, the way Syelo does: one move at a time,
   and nothing is sent before "send it". */
{
  const desk = $(".desk"), pointer = $(".pointer", desk), deed = $(".deed", desk), heard = $(".heard", desk);
  const browser = $(".browser", desk), notes = $(".notes", desk), ink = $(".ink", desk), sky = $(".sparks", desk);
  const said = all("[data-say]"), told = $("#told"), brush = sky.getContext("2d");
  const at = { x: 0, y: 0 }, marks = {};
  let turn = 0, sparks = [], painting = false;
  const DRAFT = "A cloud a kilometre across holds 500 tonnes of water. It stays up because the air under it rises faster than its droplets fall.";

  const spot = (what, fx = 0.5, fy = 0.5) => {
    const a = desk.getBoundingClientRect(), b = what.getBoundingClientRect();
    return { x: b.left - a.left + b.width * fx, y: b.top - a.top + b.height * fy };
  };
  const place = () => {
    pointer.style.transform = `translate(${at.x}px, ${at.y}px)`;
    const right = at.x > desk.clientWidth * 0.76;
    deed.style.transform = `translate(${at.x + (right ? -deed.offsetWidth - 6 : pointer.offsetWidth * 0.8)}px, ${at.y + pointer.offsetHeight + 4}px)`;
  };

  /* Yellow stars with four points, falling behind the pointer. */
  const paint = (now) => {
    const w = desk.clientWidth, h = desk.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (sky.width !== Math.round(w * d)) { sky.width = Math.round(w * d); sky.height = Math.round(h * d); }
    brush.setTransform(d, 0, 0, d, 0, 0);
    brush.clearRect(0, 0, w, h);
    sparks = sparks.filter((s) => now - s.born < s.life);
    for (const s of sparks) {
      const t = (now - s.born) / s.life, r = s.size * (1 - t) * (0.75 + 0.25 * Math.sin(t * 14 + s.turn));
      const x = s.x + s.dx * t, y = s.y + s.dy * t + 10 * t * t;
      brush.globalAlpha = Math.min(1, (1 - t) * 1.6);
      brush.fillStyle = "#FFC93C";
      brush.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2, b = a + Math.PI / 4;
        brush.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        brush.quadraticCurveTo(x, y, x + Math.cos(a + Math.PI / 2) * r, y + Math.sin(a + Math.PI / 2) * r);
      }
      brush.fill();
    }
    brush.globalAlpha = 1;
    painting = sparks.length > 0;
    if (painting) requestAnimationFrame(paint);
  };
  const spark = (x, y, much = 1) => {
    if (still) return;
    const unit = desk.clientWidth / 100;
    for (let i = 0; i < much; i++) sparks.push({ x: x + (Math.random() - 0.3) * unit * 2, y: y + (Math.random() - 0.3) * unit * 2, dx: (Math.random() - 0.3) * unit * 3, dy: Math.random() * unit * 3, size: unit * (0.5 + Math.random() * 1.1), turn: Math.random() * 6, life: 520 + Math.random() * 520, born: performance.now() });
    if (!painting) { painting = true; requestAnimationFrame(paint); }
  };

  const glide = (to, mine) => new Promise((done) => {
    const from = { ...at }, far = Math.hypot(to.x - from.x, to.y - from.y);
    if (still || far < 2) { Object.assign(at, to); place(); return done(); }
    const time = 330 + far * 0.75, bend = Math.min(70, far * 0.16) * (to.x > from.x ? -1 : 1), start = performance.now();
    let last = start;
    const step = (now) => {
      if (mine !== turn) return done();
      const t = Math.min(1, (now - start) / time), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, arc = Math.sin(e * Math.PI) * bend;
      at.x = from.x + (to.x - from.x) * e - ((to.y - from.y) / far) * arc;
      at.y = from.y + (to.y - from.y) * e + ((to.x - from.x) / far) * arc;
      place();
      if (now - last > 26) { spark(at.x + pointer.offsetWidth * 0.7, at.y + pointer.offsetHeight * 0.85); last = now; }
      t < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
  const name = (words) => { deed.textContent = words; deed.classList.toggle("on", !!words); place(); };
  const press = async () => {
    if (still) return;
    pointer.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
    spark(at.x + 6, at.y + 6, 7);
    await wait(170);
  };

  const draw = (key, path, full) => {
    ink.setAttribute("viewBox", `0 0 ${desk.clientWidth} ${desk.clientHeight}`);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", path); line.setAttribute("pathLength", "1");
    if (full) line.classList.add("fill");
    line.style.strokeWidth = Math.max(2, desk.clientWidth / 260);
    marks[key]?.remove(); marks[key] = line;
    ink.append(line); line.getBoundingClientRect(); line.classList.add("drawn");
  };
  const wipe = () => { Object.keys(marks).forEach((k) => { marks[k].remove(); delete marks[k]; }); };
  const lines = (what) => {
    const a = desk.getBoundingClientRect(), rows = [];
    for (const r of what.getClientRects()) {
      const row = rows.find((o) => Math.abs(o.y - (r.top - a.top)) < r.height / 2);
      if (row) { row.r = Math.max(row.r, r.right - a.left); row.x = Math.min(row.x, r.left - a.left); }
      else rows.push({ x: r.left - a.left, y: r.top - a.top, r: r.right - a.left, h: r.height });
    }
    return rows;
  };

  const away = () => browser.classList.contains("away");
  const open = async (mine) => {
    if (!away()) return;
    const icon = $(".web", desk);
    name("click “Browser”"); await glide(spot(icon), mine); if (mine !== turn) return;
    await press(); browser.classList.remove("away"); label(); await wait(420);
  };
  const label = () => { said[0].textContent = away() ? "Open my browser" : "Minimize the browser"; };

  const acts = {
    async window(mine) {
      if (away()) { await open(mine); return "Here it is."; }
      name("minimize “How clouds float”"); await glide(spot($("header i", browser)), mine); if (mine !== turn) return;
      await press(); wipe(); browser.classList.add("away"); label();
      return "It is in the bar at the bottom.";
    },
    async highlight(mine) {
      await open(mine); if (mine !== turn) return;
      const rows = lines($(".why", desk)), pad = desk.clientWidth / 320;
      name("highlight “It stays up because”"); await glide({ x: rows[0].x - 4, y: rows[0].y }, mine); if (mine !== turn) return;
      rows.forEach((r, i) => draw("why" + i, `M${r.x - pad} ${r.y}H${r.r + pad}V${r.y + r.h}H${r.x - pad}Z`, true));
      const end = rows.at(-1); await glide({ x: end.r, y: end.y + end.h * 0.6 }, mine);
      return "That is the sentence.";
    },
    async circle(mine) {
      await open(mine); if (mine !== turn) return;
      const a = spot($(".weight", desk)), box = $(".weight", desk).getBoundingClientRect(), rx = box.width * 0.68, ry = box.height * 0.95;
      name("circle “500 tonnes”"); await glide({ x: a.x + rx, y: a.y }, mine); if (mine !== turn) return;
      draw("weight", `M${a.x + rx} ${a.y - ry * 0.1}C${a.x + rx} ${a.y + ry * 1.2} ${a.x - rx} ${a.y + ry * 1.3} ${a.x - rx} ${a.y}C${a.x - rx} ${a.y - ry * 1.3} ${a.x + rx * 0.9} ${a.y - ry * 1.35} ${a.x + rx * 1.08} ${a.y + ry * 0.1}`);
      await wait(640);
      return "500 tonnes, for one small cloud.";
    },
    async write(mine) {
      const box = $("p", notes), post = $(".post", notes);
      post.textContent = "Post"; post.classList.remove("pressed"); notes.dataset.state = "draft"; box.textContent = "";
      name("click “New post”"); await glide(spot($(".pen", desk)), mine); if (mine !== turn) return;
      await press(); notes.classList.remove("away"); await wait(380);
      await glide(spot(box, 0.1, 0.12), mine); name("type “A cloud a kilometre…”");
      for (let i = 0; i <= DRAFT.length && mine === turn; i += 3) { box.textContent = DRAFT.slice(0, i); await wait(24); }
      if (mine !== turn) return;
      box.textContent = DRAFT;
      return "Say “send it” when you like it.";
    },
    async send(mine) {
      if (notes.dataset.state !== "draft" || notes.classList.contains("away")) return notes.dataset.state === "sent" ? "That one is out already." : "There is nothing to send yet.";
      const post = $(".post", notes);
      name("click “Post”"); await glide(spot(post, 0.5, 0.4), mine); if (mine !== turn) return;
      await press(); post.classList.add("pressed"); post.textContent = "Sent"; notes.dataset.state = "sent";
      return "Sent.";
    },
    async clear() { wipe(); if (notes.dataset.state === "sent") notes.classList.add("away"); return "Clear."; },
  };

  const say = async (key) => {
    const mine = ++turn, button = said.find((b) => b.dataset.say === key), words = button.textContent;
    said.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    if (still) heard.textContent = words;
    else {
      desk.classList.add("hears"); heard.textContent = "";
      for (const word of words.split(" ")) { if (mine !== turn) return; heard.textContent += (heard.textContent ? " " : "") + word; await wait(105); }
    }
    const answer = await acts[key](mine);
    if (mine !== turn) return;
    name(""); desk.classList.remove("hears"); heard.textContent = answer; told.textContent = answer;
    button.setAttribute("aria-pressed", "false");
  };

  const rest = () => { at.x = desk.clientWidth * 0.72; at.y = desk.clientHeight * 0.56; place(); };
  rest();
  addEventListener("resize", () => { wipe(); rest(); });
  said.forEach((button) => button.addEventListener("click", () => say(button.dataset.say)));
  // Seen for the first time, it shows what it can do.
  const first = new IntersectionObserver(([hit]) => {
    if (!hit.isIntersecting) return;
    first.disconnect();
    setTimeout(() => { if (!turn) say("highlight"); }, still ? 0 : 700);
  }, { threshold: 0.45 });
  first.observe(desk);
  window.say = say;
}
