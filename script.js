const STORAGE_KEY = "daily-log-vicko.entries";

const dialog = document.querySelector("#entryDialog");
const entryForm = document.querySelector("#entryForm");
const entriesGrid = document.querySelector("#entriesGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const entriesHeading = document.querySelector("#entriesHeading");
const entriesCount = document.querySelector("#entriesCount");
const allCount = document.querySelector("#allCount");
const favoriteCount = document.querySelector("#favoriteCount");
const toast = document.querySelector("#toast");

let entries = loadEntries();
let activeFilter = "all";
let toastTimer;

const seedEntries = [
  {
    id: crypto.randomUUID(),
    title: "Mulai membangun proyek baru",
    category: "Belajar",
    content: "Hari ini memulai aplikasi Daily Log untuk melatih HTML, CSS, dan JavaScript. Targetnya adalah membuat aplikasi yang benar-benar bisa digunakan setiap hari.",
    favorite: true,
    createdAt: new Date().toISOString()
  },
  {
    id: crypto.randomUUID(),
    title: "Refleksi sore",
    category: "Refleksi",
    content: "Belajar tidak harus selalu cepat. Yang terpenting adalah konsisten, memahami proses, dan berani mencoba hal yang sebelumnya terasa sulit.",
    favorite: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

if (entries.length === 0) {
  entries = seedEntries;
  saveEntries();
}

renderEntries();
updateDate();

function loadEntries() {
  try {
    const savedEntries = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedEntries) ? savedEntries : [];
  } catch {
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function updateDate() {
  const todayLabel = document.querySelector("#todayLabel");
  todayLabel.textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());
}

function escapeHTML(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(dateString));
}

function renderEntries() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  let visibleEntries = entries.filter((entry) => {
    const matchesSearch = !searchTerm ||
      entry.title.toLowerCase().includes(searchTerm) ||
      entry.content.toLowerCase().includes(searchTerm);
    const matchesCategory = category === "all" || entry.category === category;
    const matchesFavorite = activeFilter !== "favorite" || entry.favorite;

    return matchesSearch && matchesCategory && matchesFavorite;
  });

  visibleEntries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  allCount.textContent = entries.length;
  favoriteCount.textContent = entries.filter((entry) => entry.favorite).length;
  entriesCount.textContent = `${visibleEntries.length} catatan`;

  if (visibleEntries.length === 0) {
    entriesGrid.innerHTML = `
      <div class="empty-state">
        <div>
          <strong>Belum ada catatan</strong>
          Coba ubah pencarian atau buat catatan baru.
        </div>
      </div>
    `;
    return;
  }

  entriesGrid.innerHTML = visibleEntries.map((entry) => `
    <article class="entry-card">
      <div class="entry-card-header">
        <span class="entry-category">${escapeHTML(entry.category)}</span>
        <div class="entry-actions">
          <button class="icon-button favorite-button ${entry.favorite ? "active" : ""}"
            type="button" data-action="favorite" data-id="${entry.id}"
            aria-label="${entry.favorite ? "Hapus dari favorit" : "Tambah ke favorit"}">
            ${entry.favorite ? "★" : "☆"}
          </button>
          <button class="icon-button" type="button" data-action="edit" data-id="${entry.id}"
            aria-label="Edit catatan">✎</button>
          <button class="icon-button" type="button" data-action="delete" data-id="${entry.id}"
            aria-label="Hapus catatan">×</button>
        </div>
      </div>
      <h3>${escapeHTML(entry.title)}</h3>
      <p>${escapeHTML(entry.content)}</p>
      <time class="entry-date" datetime="${entry.createdAt}">${formatDate(entry.createdAt)}</time>
    </article>
  `).join("");
}

function openEntryDialog(entry = null) {
  document.querySelector("#entryId").value = entry?.id || "";
  document.querySelector("#entryTitle").value = entry?.title || "";
  document.querySelector("#entryCategory").value = entry?.category || "Personal";
  document.querySelector("#entryContent").value = entry?.content || "";
  document.querySelector("#dialogTitle").textContent = entry ? "Edit catatan" : "Catatan baru";

  dialog.showModal();
  document.querySelector("#entryTitle").focus();
}

function closeEntryDialog() {
  entryForm.reset();
  dialog.close();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

for (const button of document.querySelectorAll("#newEntryButton, #mobileNewButton")) {
  button.addEventListener("click", () => openEntryDialog());
}

document.querySelector("#closeDialogButton").addEventListener("click", closeEntryDialog);
document.querySelector("#cancelButton").addEventListener("click", closeEntryDialog);

entryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const id = document.querySelector("#entryId").value;
  const title = document.querySelector("#entryTitle").value.trim();
  const category = document.querySelector("#entryCategory").value;
  const content = document.querySelector("#entryContent").value.trim();

  if (!title || !content) {
    showToast("Judul dan cerita wajib diisi.");
    return;
  }

  if (id) {
    const entry = entries.find((item) => item.id === id);
    if (entry) {
      entry.title = title;
      entry.category = category;
      entry.content = content;
    }
    showToast("Catatan berhasil diperbarui.");
  } else {
    entries.push({
      id: crypto.randomUUID(),
      title,
      category,
      content,
      favorite: false,
      createdAt: new Date().toISOString()
    });
    showToast("Catatan berhasil disimpan.");
  }

  saveEntries();
  closeEntryDialog();
  renderEntries();
});

entriesGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const entry = entries.find((item) => item.id === id);
  if (!entry) return;

  if (button.dataset.action === "edit") {
    openEntryDialog(entry);
  }

  if (button.dataset.action === "favorite") {
    entry.favorite = !entry.favorite;
    saveEntries();
    renderEntries();
    showToast(entry.favorite ? "Ditambahkan ke favorit." : "Dihapus dari favorit.");
  }

  if (button.dataset.action === "delete") {
    if (confirm("Hapus catatan ini?")) {
      entries = entries.filter((item) => item.id !== id);
      saveEntries();
      renderEntries();
      showToast("Catatan berhasil dihapus.");
    }
  }
});

searchInput.addEventListener("input", renderEntries);
categoryFilter.addEventListener("change", renderEntries);

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    entriesHeading.textContent = activeFilter === "favorite" ? "Catatan favorit" : "Semua catatan";
    renderEntries();
  });
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeEntryDialog();
});
