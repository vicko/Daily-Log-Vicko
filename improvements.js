const STORAGE_KEY = "daily-log-vicko.entries";

const entriesSection = document.querySelector(".entries-section");
const summary = document.createElement("section");
summary.className = "journal-summary";
summary.setAttribute("aria-label", "Ringkasan jurnal");
summary.innerHTML = `
  <article class="summary-card summary-featured">
    <div><span class="summary-label">Aktivitas terbaru</span><strong id="latestEntryTitle">Belum ada catatan</strong></div>
    <span class="summary-icon" aria-hidden="true">↗</span>
  </article>
  <article class="summary-card"><span class="summary-label">Total catatan</span><strong id="summaryTotal">0</strong></article>
  <article class="summary-card"><span class="summary-label">Favorit</span><strong id="summaryFavorites">0</strong></article>
  <article class="summary-card"><span class="summary-label">Kategori utama</span><strong id="summaryCategory">—</strong></article>
`;
entriesSection.before(summary);

const inspiration = document.createElement("section");
inspiration.className = "inspiration-card";
inspiration.setAttribute("aria-label", "Inspirasi hari ini");
inspiration.innerHTML = `
  <span class="inspiration-sparkle" aria-hidden="true">✦</span>
  <div class="inspiration-copy">
    <span class="summary-label">Sedikit pengingat untukmu</span>
    <p id="inspirationText"></p>
  </div>
  <button class="inspiration-refresh" id="inspirationRefresh" type="button" aria-label="Tampilkan inspirasi lain" title="Inspirasi lain">↻</button>
`;
summary.after(inspiration);

const inspirations = [
  "Kamu tidak harus menyelesaikan semuanya hari ini. Satu langkah kecil tetap berarti.",
  "Hal sederhana yang kamu syukuri hari ini juga layak dicatat.",
  "Progres tidak selalu terlihat, tapi setiap usaha tetap membawamu maju.",
  "Jadilah penasaran, bukan sempurna. Terus belajar dengan caramu sendiri.",
  "Berhenti sejenak juga bagian dari perjalanan. Tarik napas, lalu lanjutkan."
];
let lastInspiration = -1;

function showInspiration() {
  let nextIndex = Math.floor(Math.random() * inspirations.length);
  if (inspirations.length > 1 && nextIndex === lastInspiration) {
    nextIndex = (nextIndex + 1) % inspirations.length;
  }
  lastInspiration = nextIndex;
  const text = document.querySelector("#inspirationText");
  text.classList.remove("inspiration-changing");
  void text.offsetWidth;
  text.textContent = inspirations[nextIndex];
  text.classList.add("inspiration-changing");
}

document.querySelector("#inspirationRefresh").addEventListener("click", showInspiration);
showInspiration();

document.querySelector("#footerYear").textContent = new Date().getFullYear();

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
  const mainCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

  document.querySelector("#summaryTotal").textContent = entries.length;
  document.querySelector("#summaryFavorites").textContent = favorites;
  document.querySelector("#summaryCategory").textContent = mainCategory;
  document.querySelector("#latestEntryTitle").textContent = sorted[0]?.title || "Belum ada catatan";
}

updateSummary();

const summaryObserver = new MutationObserver(updateSummary);
summaryObserver.observe(document.querySelector("#entriesGrid"), { childList: true, subtree: true });
