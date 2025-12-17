let resources = [];
let fontScale = 1.0;
const MIN_FONT = 0.8;
const MAX_FONT = 1.8;

const container = document.getElementById("resourcesContainer");
const searchBar = document.getElementById("searchBar");
const categoryFilter = document.getElementById("categoryFilter");

/* ---------- FONT SIZE CONTROLS ---------- */
function adjustFontSize(change) {
  fontScale += change * 0.1;
  fontScale = Math.max(MIN_FONT, Math.min(MAX_FONT, fontScale));
  document.body.style.fontSize = fontScale + "em";
}
window.adjustFontSize = adjustFontSize;

/* ---------- LOAD JSON ---------- */
fetch("resources.json")
  .then(res => res.json())
  .then(data => {
    resources = data.map(r => ({
      ...r,
      categories: r.categories
        ? r.categories.split(",").map(c => c.trim())
        : []
    }));

    populateCategories();
    renderResources();
  })
  .catch(err => console.error("Error loading resources.json:", err));

/* ---------- POPULATE CATEGORY DROPDOWN ---------- */
function populateCategories() {
  const set = new Set();

  resources.forEach(r => {
    r.categories.forEach(cat => set.add(cat));
  });

  categoryFilter.innerHTML = `<option value="all">All Categories</option>`;

  [...set].sort().forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

/* ---------- RENDER RESOURCES ---------- */
function renderResources() {
  container.innerHTML = "";

  const searchText = searchBar.value.toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filtered = resources.filter(r => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchText) ||
      r.description.toLowerCase().includes(searchText) ||
      (r.organizationName || "").toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "all" ||
      r.categories.includes(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  filtered.forEach(r => {
    const card = document.createElement("div");
    card.className = "resourceCard";

    const title = document.createElement("h3");
    title.textContent = r.name;

    /* ----- CATEGORY TAGS ----- */
    const categoryWrap = document.createElement("div");
    categoryWrap.className = "category-wrap";

    r.categories.forEach(cat => {
      const tag = document.createElement("span");
      tag.className = "category-bubble";
      tag.textContent = cat;

      tag.addEventListener("click", e => {
        e.stopPropagation();
        categoryFilter.value = cat;
        renderResources();
      });

      categoryWrap.appendChild(tag);
    });

    /* ----- EXPANDED DETAILS (UPDATED ORDER) ----- */
    const details = document.createElement("div");
    details.className = "resourceDetails";
    details.innerHTML = `
      ${r.description
        ? `<p><strong>Description:</strong> ${r.description}</p>`
        : ""}

      ${r.organizationName
        ? `<p><strong>Organization:</strong> ${r.organizationName}</p>`
        : ""}

      ${r.definitionNotes
        ? `<p><strong>Definition / Notes:</strong> ${r.definitionNotes}</p>`
        : ""}

      ${r.yearFounded
        ? `<p><strong>Year Founded:</strong> ${r.yearFounded}</p>`
        : ""}

      ${r.website
        ? `<p><strong>Website:</strong> <a href="${r.website}" target="_blank">${r.website}</a></p>`
        : ""}

      ${r.address
        ? `<p><strong>Address:</strong> ${r.address}</p>`
        : ""}

      ${r.email
        ? `<p><strong>Email:</strong> <a href="mailto:${r.email}">${r.email}</a></p>`
        : ""}

      ${r.phone
        ? `<p><strong>Phone:</strong> ${r.phone}</p>`
        : ""}
    `;

    card.addEventListener("click", () => {
      details.style.display =
        details.style.display === "block" ? "none" : "block";
    });

    card.append(title, categoryWrap, details);
    container.appendChild(card);
  });
}

/* ---------- EVENT LISTENERS ---------- */
searchBar.addEventListener("input", renderResources);
categoryFilter.addEventListener("change", renderResources);
