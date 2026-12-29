import { LANES, SHOPS } from "./shops.js";
import { beep, rattle, toggleSound } from "./sound.js";

const $ = (s, r = document) => r.querySelector(s),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const GH = "https://github.com/mynameisprem-pj/";

const ALL = SHOPS.length,
  pic = (s) => `<svg viewBox="0 0 100 100">${s.art}</svg>`;
const paint = (s) => (s.shelf ? `<svg viewBox="0 0 ${s.board.join(" ")}">${s.shelf}</svg>` : pic(s));
const font = (s) => {
  const m = s.t.match(/^(\d+) (\S+) (.+)$/);
  return `font-weight:${m[1]};font-family:${m[3].replace(/"/g, "'")},sans-serif;`;
};
const fs = (s) => s.t.split(" ")[1];
const tile = (s) =>
  `<a class="tile${s.wide ? " wide" : ""}" href="#${s.id}" data-id="${s.id}" style="--c:${s.c};--w:${s.wide || 1}"><div class="bd" style="background:${s.c};color:${s.f};${font(s)}"><span style="font-size:${fs(s)}">${s.n}</span></div><div class="sh"><div class="in">${paint(s)}</div><div class="sl">${paint(s)}</div></div><div class="step"></div>${s.fresh ? '<b class="fresh">New</b>' : ""}</a>`;
const street = $("#shops");
street.innerHTML = LANES.map(
  (l) =>
    `<section class="galli" aria-label="${l.n}" style="--paint:${l.wall}">${l.shops.map(tile).join("")}</section>`,
).join("");
$("#posts").innerHTML = LANES.map(
  (l) =>
    `<button aria-pressed="false"><b>${l.n}</b><span><i lang="ne">${l.np}</i> ${l.shops.length} shops</span></button>`,
).join("");

/* ---------- walking between the lanes: the motorbike rides along with the scroll ---------- */
const posts = [...$("#posts").children],
  bike = $("#bike");
let lane = 0,
  lastX = 0;
const walk = (i, smooth = true) =>
  street.scrollTo({ left: i * street.clientWidth, behavior: smooth && !calm ? "smooth" : "instant" });
const ride = () => {
  const x = street.scrollLeft,
    room = street.scrollWidth - street.clientWidth;
  if (Math.abs(x - lastX) > 1) bike.classList.toggle("back", x < lastX);
  lastX = x;
  bike.style.setProperty("--p", room ? x / room : 0);
  lane = Math.round(x / (street.clientWidth || 1));
  posts.forEach((p, i) => p.setAttribute("aria-pressed", i == lane));
};
street.addEventListener("scroll", ride, { passive: true });
posts.forEach(
  (p, i) =>
    (p.onclick = () => {
      beep(420 + i * 90, 0.12);
      walk(i);
    }),
);
bike.onclick = () => {
  beep(110, 0.35, "sawtooth", 0.06);
  walk((lane + 1) % LANES.length);
};
const keep = new ResizeObserver(() => walk(lane, false));
keep.observe(street);
ride();
const laneOf = (s) => LANES.findIndex((l) => l.shops.includes(s));

$("#snd").onclick = (e) => {
  const loud = toggleSound();
  e.target.textContent = loud ? "Sound on" : "Sound off";
  e.target.setAttribute("aria-pressed", loud);
  beep(660);
};

/* ---------- sky follows Kathmandu, click the sun to move it on ---------- */
const TS = ["dawn", "day", "dusk", "night"];
let skip = 0;
const tick = () => {
  const p = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
    h = +p.slice(0, 2);
  const now = h < 5 || h >= 19 ? 3 : h < 7 ? 0 : h < 17 ? 1 : 2;
  document.body.dataset.t = TS[(now + skip) % 4];
  $("#clock").textContent = skip % 4 ? "Kathmandu, " + TS[(now + skip) % 4] : "Kathmandu " + p;
};
tick();
setInterval(tick, 15e3);
$("#sun").onclick = () => {
  skip++;
  tick();
  beep(440 + (skip % 4) * 110, 0.4);
};

/* prayer flags */
const FL = ["#1f6fd0", "#ffffff", "#d8322a", "#1f9a57", "#ffc233"],
  fsvg = $(".flags");
const flags = () => {
  const w = fsvg.clientWidth,
    h = fsvg.clientHeight,
    k = Math.max(w / 1600, h / 360),
    x0 = w / 2 + (330 - 800) * k,
    y0 = h - (360 - 98) * k,
    go = (ax, ay, bx, by, sag) => {
      let o = "",
        n = Math.max(6, Math.round(Math.abs(bx - ax) / 27)),
        pt = (u) => [ax + (bx - ax) * u, ay + (by - ay) * u + sag * 4 * u * (1 - u)],
        path = "M" + pt(0);
      for (let i = 0; i < n; i++) {
        const a = pt((i + 0.1) / n),
          b = pt((i + 0.9) / n);
        path += "L" + pt((i + 1) / n);
        o += `<g style="animation-delay:${-i * 0.31}s"><path fill="${FL[i % 5]}" d="M${a}L${b}L${b[0]} ${b[1] + 22}L${a[0]} ${a[1] + 22}Z"/></g>`;
      }
      return `<path d="${path}" fill="none" stroke="#3b3144" stroke-width="1.6"/>` + o;
    };
  fsvg.innerHTML = go(x0, y0, w + 20, h * 0.42, h * 0.16) + go(x0, y0, -30, h * 0.55, h * 0.1);
};
const fro = new ResizeObserver(flags);
fro.observe(fsvg);

/* Prem watches the pointer and comments on the shops */
const eyes = [...document.querySelectorAll(".eye")],
  face = $(".frame"),
  say = $("#say"),
  hello = say.textContent;
addEventListener(
  "pointermove",
  (e) => {
    const r = face.getBoundingClientRect(),
      x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2,
      d = Math.hypot(x, y) || 1,
      m = Math.min(5.5, d / 40);
    eyes.forEach((g) => g.setAttribute("transform", `translate(${(x / d) * m} ${(y / d) * m * 0.6})`));
  },
  { passive: true },
);
for (const a of document.querySelectorAll(".tile")) {
  const s = SHOPS.find((s) => s.id == a.dataset.id);
  a.onpointerenter = a.onfocus = () => (say.textContent = s.say);
  a.onpointerleave = a.onblur = () => (say.textContent = hello);
}
let nap;
$("#dog").onclick = () => {
  $("#dog").classList.add("awake");
  beep(190, 0.09, "sawtooth", 0.12);
  beep(160, 0.12, "sawtooth", 0.12, 0.17);
  clearTimeout(nap);
  nap = setTimeout(() => $("#dog").classList.remove("awake"), 2600);
};

/* ---------- opening and closing ---------- */
const dlg = $("#shop"),
  toy = $("#toy"),
  big = $("#big");
let stop = () => {},
  cur = null,
  seen = new Set();
try {
  JSON.parse(localStorage.pasal || "[]").forEach((i) => SHOPS.some((s) => s.id == i) && seen.add(i));
} catch {}
const mark = () => {
  document.querySelectorAll(".tile").forEach((a) => a.classList.toggle("seen", seen.has(a.dataset.id)));
  const n = seen.size;
  $("#tally").textContent =
    n == 0
      ? `${ALL} shutters down. Pick any one.`
      : n < ALL
        ? `${n} of ${ALL} shutters up. ${ALL - n} to go.`
        : "Every shutter is up! The lights are on for you.";
  if (n == ALL && !$(".bulbs")) $("main").insertAdjacentHTML("beforeend", '<div class="bulbs"></div>');
};
mark();
const roll = (up, ms = 850) =>
  big.animate(
    [{ transform: `translateY(${up ? 0 : -102}%)` }, { transform: `translateY(${up ? -102 : 0}%)` }],
    {
      duration: calm ? 1 : ms,
      easing: up ? "cubic-bezier(.6,0,.3,1)" : "cubic-bezier(.5,0,.8,.6)",
      fill: "both",
    },
  );
function open(s) {
  stop();
  cur = s;
  toy.innerHTML = "";
  toy.className = "toy";
  dlg.style.setProperty("--c", s.c);
  dlg.style.setProperty("--f", s.f);
  const h = $("#sname");
  h.textContent = s.n;
  h.style.cssText = font(s);
  big.innerHTML = pic(s);
  $("#what").textContent = s.what;
  $("#how").textContent = s.how;
  $("#stack").textContent = "Made with " + s.s + ".";
  $("#links").innerHTML =
    (s.live ? `<a href="${s.live}">${s.lt || "Open the real one"}</a>` : "") +
    `<a href="${GH + s.repo}">See the code</a>`;
  const nx = SHOPS[(SHOPS.indexOf(s) + 1) % ALL];
  $("#next").textContent = "Next door: " + nx.n;
  $("#next").onclick = () => (location.hash = nx.id);
  const was = dlg.open;
  if (!was) dlg.showModal();
  dlg.scrollTop = 0;
  if (laneOf(s) != lane) walk(laneOf(s), false);
  const t = $(`[data-id=${s.id}] .sh`).getBoundingClientRect(),
    d = dlg.getBoundingClientRect();
  if (!was && !calm && t.bottom > 0 && t.top < innerHeight)
    dlg.animate(
      [
        {
          transform: `translate(${t.x + t.width / 2 - d.x - d.width / 2}px,${t.y + t.height / 2 - d.y - d.height / 2}px) scale(${t.width / d.width},${t.height / d.height})`,
        },
        { transform: "none" },
      ],
      { duration: 330, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  rattle(true);
  roll(true).effect.updateTiming({ delay: calm ? 0 : 260 });
  stop = s.toy(toy, s) || (() => {});
  seen.add(s.id);
  try {
    localStorage.pasal = JSON.stringify([...seen]);
  } catch {}
  mark();
  $("#shut").focus({ preventScroll: true });
}
function shut() {
  if (!dlg.open) return;
  const s = cur;
  cur = null;
  stop();
  stop = () => {};
  rattle(false);
  roll(false, 380).onfinish = () => {
    if (cur) return;
    dlg.close();
    $(`[data-id=${s.id}]`).focus({ preventScroll: true });
  };
}
const route = () => {
  const s = SHOPS.find((s) => "#" + s.id == location.hash);
  s ? open(s) : shut();
};
addEventListener("hashchange", route);
const leave = () => (location.hash = "street");
$("#shut").onclick = leave;
dlg.addEventListener("cancel", (e) => {
  e.preventDefault();
  leave();
});
dlg.onclick = (e) => {
  if (e.target == dlg) leave();
};
// a second tap on the same shop still opens it
$("#shops").addEventListener("click", (e) => {
  const a = e.target.closest(".tile");
  if (a && "#" + a.dataset.id == location.hash) route();
});

route();
