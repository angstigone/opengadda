// "Also in" badges on the record lists (Arc., Bib., Bib. sec., Trad., Ep.…):
// a badge opens THAT section filtered to the work (sigla) the record shares
// with it — as the counts on a work's page in Opere do. When the record
// shares several works with that section, a small menu lets you pick one.
// Needs window.__catsByTheme and window.__themesById, filled by each page's
// buildConnSummary().
(function () {
  const PAGES = { "library": "library.html", "secondary bibliography": "secondary_bibliography.html",
    "primary bibliography": "primary_bibliography.html", "archive": "archive.html",
    "letter": "epistolario.html", "translation": "translations.html" };
  // the filter that keeps the page to its own section (see opere.html CAT_FILTER_PARAM)
  const PARAM = { "library": "opera", "secondary bibliography": "opera", "primary bibliography": "opera",
    "archive": "opera", "letter": "theme", "translation": "theme" };
  const NAMES = { "library": "Biblioteca", "secondary bibliography": "Bibliografia secondaria",
    "primary bibliography": "Bibliografia primaria", "archive": "Archivi", "letter": "Epistolario", "translation": "Traduzioni" };

  function shared(id, cat) {
    const themes = (window.__themesById && window.__themesById[id]) || [];
    const byTheme = window.__catsByTheme || {};
    return [...new Set([].concat(themes))].filter(t => byTheme[t] && byTheme[t].has(cat)).sort((a, b) => a.localeCompare(b, "it"));
  }
  const urlFor = (cat, sigla) => PAGES[cat] + "?" + PARAM[cat] + "=" + encodeURIComponent(sigla);
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

  // tooltip for a badge: where it leads
  window.connTitle = function (id, cat) {
    const s = shared(id, cat);
    return esc((NAMES[cat] || cat) + (s.length ? " · " + s.join(", ") : ""));
  };

  let menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  document.addEventListener("click", e => { if (menu && !menu.contains(e.target)) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  window.goConn = function (ev, id, cat) {
    ev.stopPropagation();
    closeMenu();
    const s = shared(id, cat);
    if (!s.length) { window.location = "detail.html?id=" + encodeURIComponent(id); return; }
    if (s.length === 1) { window.location = urlFor(cat, s[0]); return; }
    // several works in common: a small menu under the badge
    const sigle = (typeof SIGLE !== "undefined" && SIGLE) || {};
    menu = document.createElement("div");
    menu.className = "conn-menu";
    menu.innerHTML = `<div class="conn-menu-h">${esc(NAMES[cat] || cat)}</div>` + s.map(t =>
      `<a href="${urlFor(cat, t)}"><b>${esc(t)}</b>${sigle[t] && sigle[t].titolo_completo ? " · <em>" + esc(sigle[t].titolo_completo) + "</em>" : ""}</a>`).join("");
    document.body.appendChild(menu);
    const r = ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : ev.target.getBoundingClientRect();
    const w = menu.offsetWidth;
    menu.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + window.scrollX + "px";
    menu.style.top = r.bottom + 4 + window.scrollY + "px";
  };

  const st = document.createElement("style");
  st.textContent = `
    .conn-badge { cursor:pointer; }
    .conn-menu { position:absolute; z-index:500; min-width:200px; max-width:340px; background:#fdfaf5; border:1px solid #c8bfaa;
      border-radius:4px; box-shadow:0 6px 20px rgba(0,0,0,0.15); padding:4px 0; font-family:'EB Garamond',Georgia,serif; }
    .conn-menu-h { font-family:'DM Mono',monospace; font-size:9px; letter-spacing:0.12em; text-transform:uppercase; color:#7a7268; padding:4px 12px 6px; }
    .conn-menu a { display:block; padding:5px 12px; color:#1a1814; text-decoration:none; font-size:0.95rem; line-height:1.3; }
    .conn-menu a b { font-family:'DM Mono',monospace; font-weight:500; font-size:12px; color:#2596be; }
    .conn-menu a:hover { background:#f0e9dc; }`;
  document.head.appendChild(st);
})();
