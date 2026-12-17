function renderHeader(activePage) {
  const el = document.getElementById("site-header");
  if (!el) return;

  const links = [
    { href: "index.html", ch: "01", label: "Inicio", key: "home" },
    { href: "tactic-maker.html", ch: "02", label: "Constructor", key: "maker" },
    { href: "library.html", ch: "03", label: "Biblioteca", key: "library" },
    { href: "settings.html", ch: "04", label: "Ajustes", key: "settings" },
  ];

  el.innerHTML = `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <img src="assets/brand.png" alt="" class="logo-mark-img" onerror="this.style.display='none'" />
        <div>
          <span class="mark">1x10d</span>
          <span class="sub">P5:TPX</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        ${links
          .map(
            (l) =>
              `<a href="${l.href}" data-ch="${l.ch}" class="${l.key === activePage ? "active" : ""}">${l.label}</a>`
          )
          .join("")}
      </nav>
      <div class="session-slot" id="session-slot"></div>
    </aside>
  `;
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (el) el.innerHTML = "";
}

function mountChrome(activePage) {
  renderHeader(activePage);
  renderFooter();
}
