const API_BASE = CONFIG.API_BASE;

const form = document.getElementById("bookmarkForm");
const titleInput = document.getElementById("title");
const urlInput = document.getElementById("url");
const list = document.getElementById("bookmarkList");

let editingId = null;

// Fetch existing bookmarks
async function fetchBookmarks() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    displayBookmarks(data);
  } catch (err) {
    console.error("Error fetching bookmarks:", err);
    list.innerHTML =
      "<p style='color:red'>Failed to fetch bookmarks (CORS or expired key)</p>";
  }
}

function displayBookmarks(bookmarks) {
  list.innerHTML = "";

  if (bookmarks.length === 0) {
    list.innerHTML = "<p>No bookmarks yet.</p>";
    return;
  }

  bookmarks.forEach((b) => {
    const div = document.createElement("div");
    div.className = "bookmark-item";
    div.innerHTML = `
      <a href="${b.url}" target="_blank">${b.title}</a>
      <div class="actions">
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;

    div.querySelector(".edit").addEventListener("click", () => startEdit(b));
    div
      .querySelector(".delete")
      .addEventListener("click", () => deleteBookmark(b._id));
    list.appendChild(div);
  });
}

// Add or update a bookmark
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const url = urlInput.value.trim();

  if (!title || !url) return alert("Please fill both fields");

  const bookmark = { title, url };

  try {
    if (editingId) {
      await fetch(`${API_BASE}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookmark),
      });
      editingId = null;
      document.getElementById("submitBtn").innerText = "Add Bookmark";
    } else {
      await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookmark),
      });
    }

    titleInput.value = "";
    urlInput.value = "";
    fetchBookmarks();
  } catch (err) {
    console.error("Error saving bookmark:", err);
  }
});

function startEdit(bookmark) {
  titleInput.value = bookmark.title;
  urlInput.value = bookmark.url;
  editingId = bookmark._id;
  document.getElementById("submitBtn").innerText = "Update Bookmark";
}

async function deleteBookmark(id) {
  try {
    await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    fetchBookmarks();
  } catch (err) {
    console.error("Error deleting:", err);
  }
}

// Initial load
fetchBookmarks();
