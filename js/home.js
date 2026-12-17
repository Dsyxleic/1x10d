function escapeHtmlHome(s) {
  return (s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "justo ahora";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  const days = Math.floor(diff / 86400);
  return `hace ${days} día${days === 1 ? "" : "s"}`;
}

const TYPE_LABELS = {
  character: "Personaje",
  persona: "Persona",
  rotation: "Rotación",
  build: "Build",
};

async function loadActivity() {
  const track = document.getElementById("crawl-track");

  const { data, error } = await sb
    .from("activity_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(15);

  const items = (data || []).filter((a) => a.type !== "note");
  if (error || items.length === 0) {
    track.innerHTML = `<span class="dim">Todavía no hay cambios registrados.</span>`;
    track.style.animation = "none";
    return;
  }

  const one = items
    .map(
      (a) =>
        `<span class="crawl-item"><b>${escapeHtmlHome(TYPE_LABELS[a.type] || a.type)}</b>${escapeHtmlHome(a.label)} · ${timeAgo(a.created_at)}</span><span class="crawl-sep">◆</span>`
    )
    .join("");
  // se duplica para que el bucle sea continuo (el desplazamiento llega justo al 50%)
  track.innerHTML = one + one;
  const half = track.scrollWidth / 2;
  track.style.setProperty("--crawl-time", Math.max(20, Math.round(half / 70)) + "s");
}

const HOME_TAGS = { hl: "#e8c34a", navi: "#9fe6a0", teurgia: "#9fd0f0", miku: "#39c5bb", extra: "#c99ee8", kotone: "#ff8fb3", red: "#e0393b" };

function previewHtml(r, charMap) {
  const cols = (r.grid?.columns || []).filter(Boolean);
  const turns = r.grid?.turns || [];
  if (!cols.length || !turns.length) return "";
  const shown = turns.slice(0, 3);
  const head = cols
    .map((id) => {
      const c = charMap[id];
      return `<th>${c?.avatar_url ? `<img src="${c.avatar_url}" />` : ""}${escapeHtmlHome(c?.name || "")}</th>`;
    })
    .join("");
  const rows = shown
    .map((t, i) => {
      const cells = (t.cells || []).slice(0, cols.length).map((cell) => {
        const e = (cell || [])[0];
        if (!e || !e.actionLabel) return "<td></td>";
        const col = e.tag ? HOME_TAGS[e.tag] : null;
        return `<td><div class="pv-pill" style="${col ? `border-left-color:${col};background:${col}29;` : ""}">${escapeHtmlHome(e.actionLabel)}</div></td>`;
      });
      return `<tr><td class="pv-t">T${i + 1}</td>${cells.join("")}</tr>`;
    })
    .join("");
  const more = turns.length > shown.length ? `<div class="pv-more">+${turns.length - shown.length} turnos más</div>` : "";
  return `<table class="pv"><colgroup><col style="width:22px">${cols.map(() => "<col>").join("")}</colgroup><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table>${more}`;
}

async function loadHomeContent() {
  const [rot, chars, bosses, pers] = await Promise.all([
    sb.from("rotations").select("*").order("created_at", { ascending: false }),
    sb.from("characters").select("*"),
    sb.from("bosses").select("*"),
    sb.from("personas").select("id", { count: "exact", head: true }),
  ]);
  const rotations = rot.data || [];
  const charMap = {};
  (chars.data || []).forEach((c) => (charMap[c.id] = c));
  const bossMap = {};
  (bosses.data || []).forEach((b) => (bossMap[b.id] = b));

  document.getElementById("stats").innerHTML = [
    [rotations.length, "Rotaciones"],
    [(chars.data || []).length, "Personajes"],
    [pers.count ?? 0, "Personas"],
    [(bosses.data || []).length, "Jefes"],
  ]
    .map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`)
    .join("");

  const top = rotations
    .filter((r) => r.points)
    .sort((a, b) => Number(b.points) - Number(a.points))
    .slice(0, 6);
  const topBox = document.getElementById("top-rotations");
  topBox.innerHTML = top.length
    ? top
        .map((r, i) => {
          const boss = r.boss_id ? bossMap[r.boss_id] : null;
          const color = r.color || boss?.color || "";
          return `<a class="top-card panel" href="rotation-view.html?id=${r.id}" style="${color ? `border-left-color:${color};` : ""}">
            <div class="top-head">
              <div><div class="top-title"><span class="rank">#${i + 1}</span>${escapeHtmlHome(r.title)}</div>
              <div class="top-sub">${boss ? escapeHtmlHome(boss.name) : "Sin jefe"}</div></div>
              <div class="top-points"><b>${Number(r.points).toLocaleString("es-ES")}</b><span>puntos</span></div>
            </div>
            ${previewHtml(r, charMap)}
          </a>`;
        })
        .join("")
    : `<p class="dim">Aún no hay rotaciones con puntos. Añade los puntos al guardar una rotación en el Constructor.</p>`;

  document.getElementById("latest-rotations").innerHTML =
    rotations
      .slice(0, 5)
      .map((r) => {
        const boss = r.boss_id ? bossMap[r.boss_id] : null;
        const color = r.color || boss?.color || "";
        return `<a class="latest-item panel" href="rotation-view.html?id=${r.id}" style="${color ? `border-left-color:${color};` : ""}">
          <span class="t">${escapeHtmlHome(r.title)}</span>
          <span class="m">${boss ? escapeHtmlHome(boss.name) + " · " : ""}${timeAgo(r.created_at)}</span>
          ${r.points ? `<span class="p">${Number(r.points).toLocaleString("es-ES")}</span>` : ""}
        </a>`;
      })
      .join("") || `<p class="dim">Todavía no hay rotaciones guardadas.</p>`;
}

document.addEventListener("DOMContentLoaded", () => {
  MenheraAuth.onChange(() => {
    loadActivity();
    loadHomeContent();
  });
});
