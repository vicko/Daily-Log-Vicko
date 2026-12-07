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
const entryMood = document.querySelector("#entryMood");
const entryContent = document.querySelector("#entryContent");
const characterCount = document.querySelector("#characterCount");

const MOODS = {
  great: { emoji: "😄", label: "Senang" },
  calm: { emoji: "😌", label: "Tenang" },
  okay: { emoji: "🙂", label: "Biasa" },
  stressed: { emoji: "😵‍💫", label: "Berat" },
  tired: { emoji: "😴", label: "Lelah" }
};

let entries = loadEntries();
let activeFilter = "all";
let toastTimer;

const seedEntries = [
  {
    id: crypto.randomUUID(),
    title: "Mulai membangun proyek baru",
    category: "Belajar",
    content: "Hari ini memulai aplikasi Daily Log untuk melatih HTML, CSS, dan JavaScript. Targetnya adalah membuat aplikasi yang benar-benar bisa digunakan setiap hari.",
    mood: "great",
    favorite: true,
    createdAt: new Date().toISOString()
  },
  {
    id: crypto.randomUUID(),
    title: "Refleksi sore",
    category: "Refleksi",
    content: "Belajar tidak harus selalu cepat. Yang terpenting adalah konsisten, memahami proses, dan berani mencoba hal yang sebelumnya terasa sulit.",
    mood: "calm",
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
updateCharacterCount();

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
        <div><strong>Belum ada catatan</strong>Coba ubah pencarian atau buat catatan baru.</div>
      </div>
    `;
    return;
  }

  entriesGrid.innerHTML = visibleEntries.map((entry) => {
    const mood = MOODS[entry.mood] || MOODS.calm;
    return `
      <article class="entry-card">
        <div class="entry-card-header">
          <span class="entry-category">${escapeHTML(entry.category)}</span>
          <div class="entry-actions">
            <button class="icon-button favorite-button ${entry.favorite ? "active" : ""}"
              type="button" data-action="favorite" data-id="${entry.id}"
              aria-label="${entry.favorite ? "Hapus dari favorit" : "Tambah ke favorit"}">
              ${entry.favorite ? "★" : "☆"}
            </button>
            <button class="icon-button" type="button" data-action="edit" data-id="${entry.id}" aria-label="Edit catatan">✎</button>
            <button class="icon-button" type="button" data-action="delete" data-id="${entry.id}" aria-label="Hapus catatan">×</button>
          </div>
        </div>
        <h3>${escapeHTML(entry.title)}</h3>
        <p>${escapeHTML(entry.content)}</p>
        <div class="entry-meta">
          <time class="entry-date" datetime="${escapeHTML(entry.createdAt)}">${formatDate(entry.createdAt)}</time>
          <span class="entry-mood" title="Mood: ${mood.label}">${mood.emoji} <span>${mood.label}</span></span>
        </div>
      </article>
    `;
  }).join("");
}

function setMood(moodValue) {
  entryMood.value = MOODS[moodValue] ? moodValue : "calm";
  document.querySelectorAll(".mood-option").forEach((button) => {
    const selected = button.dataset.mood === entryMood.value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function updateCharacterCount() {
  characterCount.textContent = `${entryContent.value.length} / 1200`;
}

function openEntryDialog(entry = null) {
  document.querySelector("#entryId").value = entry?.id || "";
  document.querySelector("#entryTitle").value = entry?.title || "";
  document.querySelector("#entryCategory").value = entry?.category || "Personal";
  entryContent.value = entry?.content || "";
  setMood(entry?.mood || "calm");
  updateCharacterCount();
  document.querySelector("#dialogTitle").textContent = entry ? "Edit catatan" : "Catatan baru";
  dialog.showModal();
  document.querySelector("#entryTitle").focus();
}

function closeEntryDialog() {
  entryForm.reset();
  setMood("calm");
  updateCharacterCount();
  dialog.close();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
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
  const content = entryContent.value.trim();
  const mood = entryMood.value;

  if (!title || !content) {
    showToast("Judul dan cerita wajib diisi.");
    return;
  }

  if (id) {
    const entry = entries.find((item) => item.id === id);
    if (entry) Object.assign(entry, { title, category, content, mood });
    showToast("Catatan berhasil diperbarui.");
  } else {
    entries.push({
      id: crypto.randomUUID(),
      title,
      category,
      content,
      mood,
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

  const entry = entries.find((item) => item.id === button.dataset.id);
  if (!entry) return;

  if (button.dataset.action === "edit") openEntryDialog(entry);

  if (button.dataset.action === "favorite") {
    entry.favorite = !entry.favorite;
    saveEntries();
    renderEntries();
    showToast(entry.favorite ? "Ditambahkan ke favorit." : "Dihapus dari favorit.");
  }

  if (button.dataset.action === "delete" && confirm("Hapus catatan ini?")) {
    entries = entries.filter((item) => item.id !== entry.id);
    saveEntries();
    renderEntries();
    showToast("Catatan berhasil dihapus.");
  }
});

searchInput.addEventListener("input", renderEntries);
categoryFilter.addEventListener("change", renderEntries);
entryContent.addEventListener("input", updateCharacterCount);

document.querySelectorAll(".mood-option").forEach((button) => {
  button.addEventListener("click", () => setMood(button.dataset.mood));
});

document.querySelector("#promptButton").addEventListener("click", () => {
  const prompts = [
    "Apa hal kecil yang membuatku tersenyum hari ini?",
    "Apa tantangan yang kuhadapi, dan apa yang kupelajari darinya?",
    "Apa satu hal yang ingin kusyukuri hari ini?",
    "Momen apa hari ini yang ingin kuingat beberapa tahun lagi?",
    "Apa yang ingin kucoba atau perbaiki besok?"
  ];
  const prompt = prompts[Math.floor(Math.random() * prompts.length)];
  entryContent.value = entryContent.value.trim()
    ? `${entryContent.value.trim()}\n\n${prompt}\n`
    : `${prompt}\n`;
  updateCharacterCount();
  entryContent.focus();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  if (entries.length === 0) {
    showToast("Belum ada catatan untuk diekspor.");
    return;
  }

  const file = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  download.href = url;
  download.download = `daily-log-${new Date().toISOString().slice(0, 10)}.json`;
  download.click();
  URL.revokeObjectURL(url);
  showToast("Jurnal berhasil diekspor sebagai JSON.");
});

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

document.addEventListener("keydown", (event) => {
  const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (!typing && !dialog.open && event.key.toLowerCase() === "n") {
    event.preventDefault();
    openEntryDialog();
  }
});
