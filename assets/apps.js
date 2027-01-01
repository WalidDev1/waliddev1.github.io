/* Pages /apps/ : langue, puis envoi vers le bon store.
   Chaque app est un bloc [data-app] qui contient ses liens a[data-store="ios|android"].
   Avec data-redirect, la page part toute seule vers le store ; sans, c'est le lien a[data-main] qui y mène. */
{
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let lang = null;
try { lang = localStorage.getItem("lang"); } catch {}
if (lang !== "fr" && lang !== "en") lang = /^fr/i.test(navigator.language) ? "fr" : "en";
const attrs = { en: "textContent", enLabel: "aria-label", enAlt: "alt" };
const texts = $$("[data-en],[data-en-label],[data-en-alt]").flatMap(el =>
  Object.keys(attrs).filter(k => k in el.dataset).map(k => {
    const a = attrs[k];
    return { el, a, en: el.dataset[k], fr: a === "textContent" ? el.textContent : el.getAttribute(a) };
  }));
const button = document.querySelector("#lang");
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  for (const t of texts) t.a === "textContent" ? t.el.textContent = t[l] : t.el.setAttribute(t.a, t[l]);
  button.textContent = l === "fr" ? "EN" : "FR";
  button.setAttribute("aria-label", l === "fr" ? "Switch to English" : "Passer en français");
}
button.onclick = () => {
  setLang(lang === "fr" ? "en" : "fr");
  try { localStorage.setItem("lang", lang); } catch {}
};
setLang(lang);

// Un iPad récent se présente comme un Mac : seul l'écran tactile le distingue.
const ua = navigator.userAgent;
const os = /Android/i.test(ua) ? "android"
  : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : "";

if (os) {
  document.documentElement.dataset.os = os;
  // Retour arrière ou rechargement : on laisse la personne sur la page.
  const nav = performance.getEntriesByType("navigation")[0];
  const arriving = !nav || nav.type === "navigate";
  for (const app of $$("[data-app]")) {
    const store = app.querySelector(`a[data-store="${os}"]`);
    if (!store) continue;
    store.classList.add("best");
    const main = app.querySelector("a[data-main]");
    if (main) main.href = store.href;
    if ("redirect" in app.dataset && arriving) {
      document.documentElement.dataset.opening = os;
      location.replace(store.href);
    }
  }
}
}
