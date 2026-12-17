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
  note: "Nota",
};

let TICKER_TIMER = null;

function showTickerItem(items, i) {
  const textEl = document.getElementById("ticker-text");
  const metaEl = document.getElementById("ticker-meta");
  const dots = document.querySelectorAll("#ticker-dots i");
  textEl.classList.add("is-out");
  setTimeout(() => {
    const a = items[i];
    textEl.textContent = `${TYPE_LABELS[a.type] || a.type}: ${a.label}`;
    metaEl.textContent = timeAgo(a.created_at);
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    textEl.classList.remove("is-out");
    textEl.classList.add("is-in");
    requestAnimationFrame(() => requestAnimationFrame(() => textEl.classList.remove("is-in")));
  }, 350);
}

async function loadActivity() {
  const textEl = document.getElementById("ticker-text");
  const metaEl = document.getElementById("ticker-meta");
  const dotsEl = document.getElementById("ticker-dots");

  const { data, error } = await sb
    .from("activity_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (error || !data || data.length === 0) {
    textEl.innerHTML = `<span class="dim">Todavía no hay cambios registrados.</span>`;
    metaEl.textContent = "";
    return;
  }

  const items = data;
  dotsEl.innerHTML = items.map(() => "<i></i>").join("");
  let i = 0;
  textEl.textContent = `${TYPE_LABELS[items[0].type] || items[0].type}: ${items[0].label}`;
  metaEl.textContent = timeAgo(items[0].created_at);
  dotsEl.firstChild.classList.add("on");

  if (TICKER_TIMER) clearInterval(TICKER_TIMER);
  if (items.length < 2) return;
  const start = () => {
    TICKER_TIMER = setInterval(() => {
      i = (i + 1) % items.length;
      showTickerItem(items, i);
    }, 4000);
  };
  start();
  const box = document.getElementById("ticker");
  box.onmouseenter = () => clearInterval(TICKER_TIMER);
  box.onmouseleave = start;
}

document.addEventListener("DOMContentLoaded", () => {
  MenheraAuth.onChange(() => loadActivity());
});
