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

document.addEventListener("DOMContentLoaded", () => {
  MenheraAuth.onChange(() => loadActivity());
});
