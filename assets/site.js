{
// À compléter : collez l'adresse entre les guillemets, le lien apparaît dans « Contact ».
const RESEAUX = {
  Facebook: "",
  Instagram: "https://www.instagram.com/build_mobile_/",
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

for (const [name, url] of Object.entries(RESEAUX)) {
  if (!url.startsWith("https://")) continue;
  const li = document.createElement("li"), a = document.createElement("a");
  a.href = url;
  a.innerHTML = `<svg aria-hidden="true"><use href="#i-${name.toLowerCase()}"/></svg>`;
  a.append(name);
  li.append(a);
  $("#social").prepend(li);
}

$(".week").innerHTML = [[1,1,2],[2,2,1],[4,1,2],[3,3,2],[5,2,3],[1,4,2],[2,4,3],[4,4,1],[5,6,1],[4,6,1]]
  .map(([c, r, h]) => `<i style="grid-area:${r}/${c}/span ${h}"></i>`).join("");

/* Langue */
const attrs = { en: "textContent", enLabel: "aria-label", enAlt: "alt" };
const texts = $$("[data-en],[data-en-label],[data-en-alt]").flatMap(el =>
  Object.keys(attrs).filter(k => k in el.dataset).map(k => {
    const a = attrs[k];
    return { el, a, en: el.dataset[k], fr: a === "textContent" ? el.textContent : el.getAttribute(a) };
  }));
const light = $("#light");
let lang = "fr", paused = false;
const label = () => ({ fr: ["Mettre les vidéos en pause", "Lire les vidéos"], en: ["Pause videos", "Play videos"] }[lang][+paused]);
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  for (const t of texts) t.a === "textContent" ? t.el.textContent = t[l] : t.el.setAttribute(t.a, t[l]);
  document.title = l === "fr" ? "Walid Soussi, développeur mobile full stack senior" : "Walid Soussi, senior full stack mobile developer";
  $("#lang").textContent = l === "fr" ? "EN" : "FR";
  $("#lang").setAttribute("aria-label", l === "fr" ? "Switch to English" : "Passer en français");
  $("#vids").textContent = label();
  const words = light.textContent.trim().split(/\s+/);
  light.textContent = "";
  words.forEach((w, i) => { const s = document.createElement("span"); s.textContent = w; light.append(s, i < words.length - 1 ? " " : ""); });
  frame();
}
$("#lang").onclick = () => {
  setLang(lang === "fr" ? "en" : "fr");
  try { localStorage.setItem("lang", lang); } catch {}
};

/* Défilement */
const scenes = $$(".scene").map(el => ({ el, n: +el.dataset.steps, groups: $$(".steps,.shots", el), step: 0 }));
const darks = $$(".staysafe,.ia"), nav = $(".nav");
let queued = false;
function frame() {
  queued = false;
  const vh = innerHeight;
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) continue;
    // La trio d'Oasis s'ouvre dès qu'elle entre à l'écran, les autres une fois épinglées.
    const p = s.n === 1 ? clamp((vh * .5 - r.top) / (r.height - vh * .8)) : clamp(-r.top / (r.height - vh));
    s.el.style.setProperty("--p", p.toFixed(4));
    const step = Math.min(s.n - 1, Math.floor(p * s.n));
    if (step !== s.step) {
      s.step = step;
      for (const g of s.groups) [...g.children].forEach((c, i) => c.classList.toggle("on", i === step));
    }
  }
  const b = light.getBoundingClientRect(), k = clamp((vh * .82 - b.top) / (b.height + vh * .3));
  const w = light.children, lit = calm.matches ? w.length : Math.round(k * w.length);
  for (let i = 0; i < w.length; i++) w[i].classList.toggle("on", i < lit);
  nav.classList.toggle("dark", darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= 24 && r.bottom > 24; }));
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);

/* Vidéos : lecture seulement quand elles sont visibles */
const vids = $$(".oasis video"), seen = new Set();
paused = calm.matches;
const sync = () => vids.forEach(v => seen.has(v) && !paused ? v.play().catch(() => {}) : v.pause());
const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? "add" : "delete"](e.target)); sync(); });
vids.forEach(v => io.observe(v));
$("#vids").onclick = () => { paused = !paused; $("#vids").textContent = label(); sync(); };

/* Horloge */
const tick = () => {
  const f = z => new Intl.DateTimeFormat("fr", { hour: "2-digit", minute: "2-digit", timeZone: z }).format(new Date());
  $("#clock").textContent = f();
  $("#rabat").textContent = f("Africa/Casablanca");
};
tick(); setInterval(tick, 10000);

/* iPhone interactif */
const APPS = {
  oasis: ["#oasis", '<video muted loop playsinline autoplay poster="assets/img/oasis-souk.webp" src="assets/video/oasis-souk.mp4"></video>'],
  staysafe: ["#staysafe", '<img alt="" src="assets/img/staysafe-app.webp">'],
  smartapply: ["#smartapply", '<img alt="" src="assets/img/smartapply-home.webp">'],
  nqta: ["#nqta", '<div class="wallet"><img alt="" src="assets/img/nqta-01.webp"><img alt="" src="assets/img/nqta-07.webp"><img alt="" src="assets/img/nqta-05.webp"></div>'],
};
const app = $("#app"), home = $(".home");
let from = null;
function zoom(open) {
  const i = from.firstElementChild.getBoundingClientRect(), s = home.getBoundingClientRect();
  const small = { transform: `translate(${i.left - s.left}px,${i.top - s.top}px) scale(${i.width / s.width},${i.height / s.height})`, borderRadius: `${s.width * .24}px`, opacity: .3 };
  const full = { transform: "none", borderRadius: "0px", opacity: 1 };
  return app.animate(open ? [small, { opacity: 1, offset: .3 }, full] : [full, small], { duration: calm.matches ? 1 : open ? 480 : 340, easing: "cubic-bezier(.3,.9,.25,1)" });
}
$$(".grid button").forEach(b => b.onclick = () => {
  from = b;
  const [href, html] = APPS[b.dataset.app];
  $(".app-body").innerHTML = html;
  const v = $(".app-body video"); if (v) { v.muted = true; if (calm.matches) { v.autoplay = false; v.pause(); } }
  $(".app-go").href = href;
  app.hidden = false;
  zoom(true);
  $(".app-close").focus({ preventScroll: true });
});
function close() {
  if (app.hidden) return;
  const back = from;
  zoom(false).onfinish = () => { app.hidden = true; $(".app-body").textContent = ""; back.focus({ preventScroll: true }); };
}
$(".app-close").onclick = close;
addEventListener("keydown", e => e.key === "Escape" && close());

let saved = null;
try { saved = localStorage.getItem("lang"); } catch {}
setLang(saved === "en" || saved === "fr" ? saved : /^fr/i.test(navigator.language) ? "fr" : "en");
}
