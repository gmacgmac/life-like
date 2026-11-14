// Flip book player: builds a shot's layers, animates them in flip book steps,
// makes the lines "boil" like hand-drawn frames, and plays the shots as a film.
// Open index.html#4 to jump to shot 4.
(function () {
  const FPS = 12;           // animation steps per second; low = choppy, hand-drawn feel
  const BOIL_FPS = 8;       // how often the line wobble changes
  const BOIL_FILTERS = 3;   // wobble variants in index.html (#boil-0, #boil-1, ...)
  const HOLD_TICKS = FPS;   // pause at the end of an animated shot before it loops
  const STILL_SECONDS = 2;  // how long a still shot lasts when playing the film
  const W = 1080;
  const H = 1920;

  const shots = window.STORYBOARD;
  const page = document.getElementById("page");
  const stage = document.getElementById("stage");
  const caption = document.getElementById("caption");
  const playButton = document.getElementById("play");
  let current = Math.max(0, shots.findIndex((s) => "#" + s.id === location.hash));
  let built = [];
  let tick = 0;
  let filming = false;
  let boilFrame = 0;
  let boiling = true;

  // Reads an anim property at time t (see storyboard.js for the formats).
  function track(value, t) {
    if (typeof value === "number") return value;
    const keys = typeof value[0] === "number" ? [[0, value[0]], [1, value[1]]] : value;
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, b] = keys[i];
      if (t <= t1) {
        const [t0, a] = keys[i - 1];
        const k = (t - t0) / (t1 - t0);
        return a + (b - a) * k * k * (3 - 2 * k); // ease in and out
      }
    }
    return keys[keys.length - 1][1];
  }

  function makeRain(canvas) {
    const ctx = canvas.getContext("2d");
    const drops = Array.from({ length: 160 }, () => ({
      x: Math.random() * (W + 300),
      y: Math.random() * H,
      len: 40 + Math.random() * 40,
      speed: 90 + Math.random() * 60
    }));
    return function step(amount) {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(70, 100, 140, 0.55)";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      const visible = Math.round(drops.length * amount);
      drops.forEach((d, i) => {
        d.y += d.speed;
        d.x -= d.speed * 0.2;
        if (d.y > H) {
          d.y = -d.len;
          d.x = Math.random() * (W + 300);
        }
        if (i >= visible) return;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * 0.2, d.y - d.len);
      });
      ctx.stroke();
    };
  }

  function buildLayer(layer) {
    const b = { layer, imgs: [], rain: null };
    if (layer.rain) {
      b.el = document.createElement("canvas");
      b.el.width = W;
      b.el.height = H;
      b.rain = makeRain(b.el);
    } else if (layer.tint) {
      b.el = document.createElement("div");
      b.el.style.background = layer.tint;
    } else {
      b.el = document.createElement("div");
      for (const src of layer.frames || [layer.src]) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = layer.name;
        img.className = "layer";
        b.el.appendChild(img);
        b.imgs.push(img);
      }
    }
    b.el.className = "layer layer-" + layer.name + (layer.tint ? " layer-tint" : "");
    if (layer.origin) {
      b.el.style.transformOrigin = (layer.origin[0] / W) * 100 + "% " + (layer.origin[1] / H) * 100 + "%";
    }
    stage.appendChild(b.el);
    return b;
  }

  function updateLayer(b, t) {
    const a = b.layer.anim || {};
    const x = track(a.x ?? 0, t);
    const y = track(a.y ?? 0, t);
    b.el.style.transform =
      "translate(" + (x / W) * 100 + "%, " + (y / H) * 100 + "%) " +
      "rotate(" + track(a.rotate ?? 0, t) + "deg) scale(" + track(a.scale ?? 1, t) + ")";
    b.el.style.opacity = track(a.opacity ?? 1, t);
    if (b.imgs.length > 1) {
      const shown = b.layer.frame(t, tick);
      b.imgs.forEach((img, i) => (img.style.visibility = i === shown ? "visible" : "hidden"));
    }
    if (b.rain) b.rain(track(a.amount ?? 1, t));
  }

  function shotTicks(shot) {
    return Math.round((shot.duration || 0) * FPS);
  }

  function draw() {
    const ticks = shotTicks(shots[current]);
    const t = ticks > 1 ? Math.min(tick / (ticks - 1), 1) : 0;
    built.forEach((b) => updateLayer(b, t));
  }

  function render(index) {
    const shot = shots[index];
    current = index;
    tick = 0;
    stage.innerHTML = "";
    built = shot.layers.map(buildLayer);

    if (shot.layers.length === 0) {
      const card = document.createElement("div");
      card.className = "placeholder";
      card.innerHTML = "<div>Shot " + shot.id + "</div><div>" + shot.title + "</div><small>not drawn yet</small>";
      stage.appendChild(card);
    }

    caption.innerHTML =
      "<strong>Shot " + shot.id + " / " + shots.length + "</strong> &middot; " + shot.title +
      ' <em class="status status-' + shot.status + '">' + shot.status + "</em>" +
      "<span>" + shot.note + "</span>";
    history.replaceState(null, "", "#" + shot.id);
    draw();
  }

  function flipTo(index) {
    if (index < 0 || index >= shots.length || index === current) return;
    stopFilm();
    page.classList.remove("flip");
    void page.offsetWidth; // restart the flip animation
    page.classList.add("flip");
    setTimeout(() => render(index), 180); // swap art mid-flip
    current = index;
  }

  // The film plays every shot that has art, back to back, with straight cuts.
  const filmShots = () => shots.map((s, i) => i).filter((i) => shots[i].layers.length);

  function startFilm() {
    filming = true;
    playButton.textContent = "■ Stop";
    render(filmShots()[0]);
  }

  function stopFilm() {
    filming = false;
    playButton.textContent = "▶ Play film";
  }

  setInterval(() => {
    tick++;
    const ticks = shotTicks(shots[current]);
    if (filming) {
      if (tick >= (ticks || STILL_SECONDS * FPS)) {
        const next = filmShots().find((i) => i > current);
        if (next === undefined) stopFilm();
        else return render(next);
      }
    } else if (ticks && tick >= ticks + HOLD_TICKS) {
      tick = 0;
    }
    draw();
  }, 1000 / FPS);

  setInterval(() => {
    if (!boiling) return;
    boilFrame = (boilFrame + 1) % BOIL_FILTERS;
    stage.style.filter = "url(#boil-" + boilFrame + ")";
  }, 1000 / BOIL_FPS);

  document.getElementById("prev").onclick = () => flipTo(current - 1);
  document.getElementById("next").onclick = () => flipTo(current + 1);
  playButton.onclick = () => (filming ? stopFilm() : startFilm());

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") flipTo(current + 1);
    if (e.key === "ArrowLeft") flipTo(current - 1);
    if (e.key === "p" || e.key === "P") playButton.click();
    if (e.key === " ") {
      boiling = !boiling;
      e.preventDefault();
    }
  });

  render(current);
})();
