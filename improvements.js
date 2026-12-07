const STORAGE_KEY = "daily-log-vicko.entries";

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = "improvements.css";
document.head.appendChild(style);

const entriesSection = document.querySelector(".entries-section");

const summary = document.createElement("section");
summary.className = "journal-summary";
summary.setAttribute("aria-label", "Ringkasan jurnal");
summary.innerHTML = `
  <article class="summary-card summary-featured">
    <div>
      <span class="summary-label">Aktivitas terbaru</span>
      <strong id="latestEntryTitle">Belum ada catatan</strong>
    </div>
    <span class="summary-icon" aria-hidden="true">↗</span>
  </article>
  <article class="summary-card">
    <span class="summary-label">Total catatan</span>
    <strong id="summaryTotal">0</strong>
  </article>
  <article class="summary-card">
    <span class="summary-label">Favorit</span>
    <strong id="summaryFavorites">0</strong>
  </article>
  <article class="summary-card">
    <span class="summary-label">Kategori utama</span>
    <strong id="summaryCategory">—</strong>
  </article>
`;
entriesSection.before(summary);

function getEntries() {
  try {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

function updateSummary() {
  const entries = getEntries();
  const favorites = entries.filter((entry) => entry.favorite).length;
  const sorted = [...entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const categoryCounts = entries.reduce((counts, entry) => {
    counts[entry.category] = (counts[entry.category] || 0) + 1;
    return counts;
  }, {});
  const mainCategory = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

  document.querySelector("#summaryTotal").textContent = entries.length;
  document.querySelector("#summaryFavorites").textContent = favorites;
  document.querySelector("#summaryCategory").textContent = mainCategory;
  document.querySelector("#latestEntryTitle").textContent =
    sorted[0]?.title || "Belum ada catatan";
}

updateSummary();

const summaryObserver = new MutationObserver(updateSummary);
summaryObserver.observe(document.querySelector("#entriesGrid"), {
  childList: true,
  subtree: true
});
