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

/* The film about it: nothing is loaded before somebody presses play, and it rests when it is out of sight. */
{
  const screen = $(".show .screen"), film = $("video", screen), button = $(".play", screen);
  const idle = (on) => { film.controls = !on; button.hidden = !on; };
  const start = () => film.play().catch(() => idle(false));
  const large = () => document.fullscreenElement === film || document.pictureInPictureElement === film || film.webkitDisplayingFullscreen;
  idle(true);
  button.addEventListener("click", start);
  film.addEventListener("click", () => { if (!button.hidden) start(); });
  film.addEventListener("play", () => {
    const held = document.activeElement === button;
    idle(false);
    if (held) film.focus({ preventScroll: true });
  });
  film.addEventListener("ended", () => {
    if (document.fullscreenElement === film) document.exitFullscreen();
    const held = document.activeElement === film;
    $("span", button).textContent = "Play it again";
    // It ends in the dark: back to the picture it began with.
    film.load();
    idle(true);
    if (held) button.focus({ preventScroll: true });
  });
  $(".watch").addEventListener("click", (e) => {
    e.preventDefault();
    screen.scrollIntoView({ block: "start" });
    start();
  });
  new IntersectionObserver(([hit]) => { if (hit.intersectionRatio < 0.2 && !large()) film.pause(); }, { threshold: 0.2 }).observe(film);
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

/* It says its own name, in the app's own voice, and the word hops along. */
{
  const place = $(".name-it"), button = $("button", place), said = new Audio();
  said.preload = "none"; said.src = "assets/hello.mp3";
  button.addEventListener("click", () => { said.currentTime = 0; said.play().catch(() => {}); });
  said.addEventListener("playing", () => { place.classList.remove("talks"); void place.offsetWidth; place.classList.add("talks"); });
  said.addEventListener("ended", () => { place.classList.remove("talks"); $("span", button).textContent = "Say it again"; });
}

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
  const desk = $(".desk"), pointer = $(".pointer", desk), deed = $(".deed", desk);
  const browser = $(".browser", desk), notes = $(".notes", desk), ink = $(".ink", desk), sky = $(".sparks", desk);
  const said = all("[data-say]"), told = $("#told");
  const at = { x: 0, y: 0 }, marks = {};
  let turn = 0;
  const DRAFT = "A cloud a kilometre across holds 500 tonnes of water. It stays up because the air under it rises faster than its droplets fall.";

  const spot = (what, fx = 0.5, fy = 0.5) => {
    const a = desk.getBoundingClientRect(), b = what.getBoundingClientRect();
    return { x: b.left - a.left + b.width * fx, y: b.top - a.top + b.height * fy };
  };
  const place = () => {
    pointer.style.transform = `translate(${at.x}px, ${at.y}px)`;
    const room = desk.clientWidth - deed.offsetWidth - 10;
    deed.style.transform = `translate(${Math.max(10, Math.min(room, at.x + pointer.offsetWidth * 0.8))}px, ${at.y + pointer.offsetHeight + 4}px)`;
  };

  /* The app's own pill, driven by the app's own drop of liquid (drop.js): what it hears moves it. */
  const pill = $(".pill", desk), copy = $(".pill-copy", pill), orb = $(".orb", pill), face = $(".orb-drop", pill), drop = new Drop();
  let voice = null, deaf = false, seenNow = false, before = 0, next = 0, turning = false;
  const swap = (line, words) => {
    if (line.dataset.shown === words) return;
    line.dataset.shown = words;
    if (still || !line.textContent) { line.textContent = words; return; }
    line.classList.add("swapping");
    clearTimeout(line.timer);
    line.timer = setTimeout(() => { line.textContent = line.dataset.shown; line.classList.remove("swapping"); }, 90);
  };
  /* What is being done, what is said about it, and which of its states it is in. */
  const tell = (label, sub = "", state = "listening") => {
    pill.dataset.state = state;
    swap($(".pill-label", pill), label); swap($(".pill-sub", pill), sub);
    copy.classList.toggle("single", !sub);
    $(".stop", pill).hidden = state !== "working";
  };
  const beat = (now) => {
    if (!seenNow || document.hidden) { turning = false; return; }
    requestAnimationFrame(beat);
    const dt = Math.min(0.05, (now - before) / 1000); before = now;
    // Syllables, a little uneven, as long as somebody speaks.
    if (voice && now > next) { next = now + 90 + 120 * Math.random(); drop.hear(0.35 + 0.6 * Math.random(), voice === "user" ? 0.1 + 0.5 * Math.random() : 0.15 + 0.3 * Math.random()); }
    drop.step(dt, pill.dataset.state === "working" ? 0.05 : 0.026);
    orb.style.setProperty("--light", drop.level.toFixed(2));
    show();
  };
  const show = () => {
    const wide = Math.round(50 * size() * Math.min(devicePixelRatio || 1, 2) * 1.25), brush = face.getContext("2d");
    if (face.width !== wide) face.width = face.height = wide;
    brush.setTransform(wide / 50, 0, 0, wide / 50, 0, 0);
    drop.draw(brush, 50, 10.5, 1);
  };
  const size = () => Math.min((desk.clientWidth - 12) / 420, Math.max(0.76, Math.min(1.15, desk.clientWidth / 920)));
  new IntersectionObserver(([hit]) => {
    seenNow = hit.isIntersecting;
    if (seenNow && !turning && !still) { turning = true; before = performance.now(); requestAnimationFrame(beat); }
  }).observe(desk);
  $(".mute", pill).addEventListener("click", () => {
    turn++; deaf = !deaf; voice = null; name(""); said.forEach((b) => b.setAttribute("aria-pressed", "false"));
    pill.classList.toggle("away", deaf);
    $(".mute", pill).textContent = deaf ? "Listen" : "Mute"; $(".mute", pill).setAttribute("aria-pressed", String(deaf));
    deaf ? tell("Not listening", "Press Listen, or pick a sentence") : tell("Listening");
  });
  $(".stop", pill).addEventListener("click", () => { turn++; voice = null; name(""); said.forEach((b) => b.setAttribute("aria-pressed", "false")); tell("Listening", "Stopped"); });

  const stars = new Stars(sky);

  const glide = (to, mine) => new Promise((done) => {
    const from = { ...at }, far = Math.hypot(to.x - from.x, to.y - from.y);
    if (still || far < 2) { Object.assign(at, to); place(); return done(); }
    const time = 330 + far * 0.75, bend = Math.min(70, far * 0.16) * (to.x > from.x ? -1 : 1), start = performance.now();
    const step = (now) => {
      if (mine !== turn) return done();
      const t = Math.min(1, (now - start) / time), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, arc = Math.sin(e * Math.PI) * bend;
      at.x = from.x + (to.x - from.x) * e - ((to.y - from.y) / far) * arc;
      at.y = from.y + (to.y - from.y) * e + ((to.x - from.x) / far) * arc;
      place();
      trail();
      t < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
  const name = (words) => { if (words) deed.textContent = words; deed.classList.toggle("on", !!words); place(); };
  const press = async () => {
    if (still) return;
    pointer.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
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

  let quiet = 0;
  const say = async (key) => {
    const mine = ++turn, button = said.find((b) => b.dataset.say === key), words = button.textContent;
    said.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    if (deaf) { deaf = false; pill.classList.remove("away"); $(".mute", pill).textContent = "Mute"; $(".mute", pill).setAttribute("aria-pressed", "false"); }
    clearTimeout(quiet);
    // It hears the first words, and is at work before the last one.
    tell("Listening"); voice = "user";
    await wait(Math.min(620, 150 * words.split(" ").length)); if (mine !== turn) return;
    tell(words, "Working", "working");
    setTimeout(() => { if (mine === turn && voice === "user") voice = null; }, 420);
    const answer = await acts[key](mine);
    if (mine !== turn) return;
    name(""); told.textContent = answer; button.setAttribute("aria-pressed", "false");
    // What it came to stays under "Listening" for a while.
    tell("Listening", answer, "speaking"); voice = "own";
    await wait(260 + answer.length * 42); if (mine !== turn) return;
    voice = null; pill.dataset.state = "listening";
    quiet = setTimeout(() => { if (mine === turn) tell("Listening"); }, 5000);
  };

  // The trail comes from behind the arrow, not from its tip.
  const trail = () => { stars.k = size(); stars.to(at.x + pointer.offsetWidth * 0.62, at.y + pointer.offsetHeight * 0.72); };
  const rest = () => { at.x = desk.clientWidth * 0.72; at.y = desk.clientHeight * 0.56; place(); stars.lift(); desk.style.setProperty("--k", size()); show(); };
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

/* The same stars follow the visitor's own mouse, all over the page. A finger leaves none. */
if (!still) {
  const stars = new Stars($(".trail"), 1.4);
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") stars.to(e.clientX + 9, e.clientY + 14); }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => stars.lift());
  addEventListener("blur", () => stars.lift());
}
