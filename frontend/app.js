"use strict";

const $ = id => document.getElementById(id);
let currentUser = null;
let authMode = "login";
let page = 0;
let totalPages = 0;
let category = "";
let loading = false;

function button(label, action) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.className = "rounded-lg bg-apricot px-4 py-2 text-sm";
  element.addEventListener("click", action);
  return element;
}

async function request(path, options = {}) {
  const response = await fetch(path, options);
  if (!response.ok) {
    throw new Error((await response.text()).trim() || `Request failed (${response.status})`);
  }
  return response;
}

function renderSession() {
  $("headerActions").replaceChildren();
  $("profilePanel").hidden = !currentUser;
  if (currentUser) {
    $("sessionStatus").textContent = `Signed in as ${currentUser.username}`;
    $("profileUsername").textContent = currentUser.username;
    $("profileAvatar").hidden = !currentUser.avatar_url;
    if (currentUser.avatar_url) $("profileAvatar").src = currentUser.avatar_url;
    else $("profileAvatar").removeAttribute("src");
    $("headerActions").append(button("Sign out", logout));
  } else {
    $("sessionStatus").textContent = "Browse discussions as a guest, or sign in to manage your profile picture.";
    $("headerActions").append(
      button("Sign in", () => openAuth("login")),
      button("Register", () => openAuth("register"))
    );
  }
}

async function loadSession() {
  const response = await fetch("/api/me");
  if (response.status === 401) currentUser = null;
  else {
    if (!response.ok) throw new Error("Could not check your session. Please reload to try again.");
    currentUser = await response.json();
  }
  renderSession();
}

function updatePagination() {
  $("previousPage").disabled = loading || page === 0;
  $("nextPage").disabled = loading || page + 1 >= totalPages;
}

async function loadPosts() {
  loading = true;
  updatePagination();
  $("feedContainer").replaceChildren();
  $("feedStatus").textContent = "Loading discussions…";
  $("pageStatus").textContent = "";
  $("retryPosts").hidden = true;
  const params = new URLSearchParams({ page, size: 10 });
  if (category) params.set("category", category);
  try {
    const response = await request(`/api/posts?${params}`);
    const data = await response.json();
    const posts = data.items ?? [];
    totalPages = data.pagination.totalPages;
    $("feedStatus").textContent = posts.length ? "" : "No discussions found.";
    for (const post of posts) {
      const card = document.createElement("article");
      card.className = "discussion-card bg-card rounded-xl p-6 border border-plum/10 space-y-3";
      const title = document.createElement("h2");
      title.className = "font-serif text-2xl";
      title.textContent = post.title;
      const meta = document.createElement("p");
      meta.className = "text-xs text-plum/70";
      meta.textContent = `User ${post.user_id} · ${post.created_at}`;
      const content = document.createElement("p");
      content.className = "whitespace-pre-wrap break-words";
      content.textContent = post.content;
      const categories = document.createElement("p");
      categories.className = "text-xs";
      categories.textContent = `Category IDs: ${(post.category_ids ?? []).join(", ") || "None"}`;
      const counts = document.createElement("p");
      counts.className = "text-sm text-plum/70";
      counts.textContent = `${post.like_count} likes · ${post.dislike_count} dislikes · ${post.comment_count} comments`;
      card.append(title, meta, content, categories, counts);
      $("feedContainer").append(card);
    }
    $("pageStatus").textContent = totalPages ? `Page ${page + 1} of ${totalPages}` : "0 pages";
  } catch (error) {
    totalPages = 0;
    $("feedStatus").textContent = `Could not load discussions: ${error.message}`;
    $("retryPosts").hidden = false;
  } finally {
    loading = false;
    updatePagination();
  }
}

function openAuth(mode) {
  authMode = mode;
  const register = mode === "register";
  $("authTitle").textContent = register ? "Create an account" : "Sign in";
  $("authSubmit").textContent = register ? "Register" : "Sign in";
  $("switchAuth").textContent = register ? "Already registered? Sign in" : "Create an account";
  $("usernameGroup").hidden = !register;
  $("authUsername").required = register;
  $("authPassword").autocomplete = register ? "new-password" : "current-password";
  $("authPassword").value = "";
  $("authStatus").textContent = "";
  if (!$("authModal").open) $("authModal").showModal();
}

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("authSubmit").disabled = true;
  $("switchAuth").disabled = true;
  $("authStatus").textContent = "";
  const register = authMode === "register";
  const fields = new URLSearchParams({
    email: $("authEmail").value.trim(),
    password: $("authPassword").value,
  });
  if (register) fields.set("username", $("authUsername").value.trim());
  try {
    await request(register ? "/register" : "/login", { method: "POST", body: fields });
    if (register) {
      openAuth("login");
      $("authStatus").textContent = "Account created. Sign in with your email and password.";
    } else {
      await loadSession();
      if (!currentUser) throw new Error("No active session was created. Please sign in again.");
      $("authPassword").value = "";
      $("authModal").close();
    }
  } catch (error) {
    $("authStatus").textContent = error.message;
  } finally {
    $("authSubmit").disabled = false;
    $("switchAuth").disabled = false;
  }
});

async function logout() {
  try {
    await request("/logout", { method: "POST" });
    currentUser = null;
    $("avatarForm").reset();
    $("avatarStatus").textContent = "";
    renderSession();
  } catch (error) {
    $("sessionStatus").textContent = `Could not sign out: ${error.message}`;
  }
}

$("avatarForm").addEventListener("submit", async event => {
  event.preventDefault();
  const submit = event.submitter;
  submit.disabled = true;
  $("avatarStatus").textContent = "Uploading…";
  try {
    const file = $("avatarFile").files[0];
    if (!file || !["image/jpeg", "image/png"].includes(file.type)) throw new Error("Choose a JPEG or PNG image.");
    if (file.size > 2 * 1024 * 1024) throw new Error("The image must not exceed 2 MiB.");
    const body = new FormData();
    body.append("avatar", file);
    const response = await request("/api/me/avatar", { method: "POST", body });
    const data = await response.json();
    currentUser.avatar_url = data.avatar_url;
    renderSession();
    $("avatarForm").reset();
    $("avatarStatus").textContent = "Profile picture saved.";
  } catch (error) {
    $("avatarStatus").textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

$("closeAuth").addEventListener("click", () => $("authModal").close());
$("switchAuth").addEventListener("click", () => openAuth(authMode === "login" ? "register" : "login"));
$("categoryForm").addEventListener("submit", event => {
  event.preventDefault();
  if (loading) return;
  category = $("categoryId").value;
  page = 0;
  loadPosts();
});
$("clearCategory").addEventListener("click", () => {
  if (loading) return;
  $("categoryId").value = "";
  category = "";
  page = 0;
  loadPosts();
});
$("previousPage").addEventListener("click", () => { if (!loading && page > 0) { page--; loadPosts(); } });
$("nextPage").addEventListener("click", () => { if (!loading && page + 1 < totalPages) { page++; loadPosts(); } });
$("retryPosts").addEventListener("click", loadPosts);
renderSession();
loadSession().catch(error => { $("sessionStatus").textContent = error.message; });
loadPosts();
