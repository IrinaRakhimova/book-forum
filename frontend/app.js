// Forum data comes from the API. Only the visual theme is stored locally.
let currentUser = null;
let posts = [];
let authMode = 'login';
let currentOwnerFilter = 'all';
let currentSort = 'created_at';
let page = 0;
let searchTimer;
let feedRequest = 0;
const commentPages = new Map();
const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const button = 'px-3 py-1.5 rounded-md bg-apricot text-plum text-xs font-semibold';

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  if (!response.ok) {
    const error = new Error(data?.error || data?.message || (typeof data === 'string' && data) || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}
const jsonOptions = (method, body) => ({method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
function requireLogin() {
  if (currentUser) return true;
  openAuthModal('login');
  return false;
}
function authorName(id) {
  return currentUser?.id === id ? currentUser.username : `User #${id}`;
}
function toggleDarkMode() {
  const dark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('ll_dark_mode', String(dark));
}

function renderHeader() {
  $('headerActions').innerHTML = `
    <button onclick="toggleDarkMode()" class="${button}">Theme</button>
    ${currentUser ? `
      <button onclick="openNewPostModal()" class="${button}">New discussion</button>
      <button onclick="openProfile()" class="${button}">${escapeHtml(currentUser.username)}</button>
      <button onclick="handleLogout()" class="${button}">Sign out</button>
    ` : `
      <button onclick="openAuthModal('login')" class="${button}">Sign in</button>
      <button onclick="openAuthModal('register')" class="${button}">Register</button>
    `}`;
  $('guestBanner').classList.toggle('hidden', !!currentUser);
  $('guestCalloutCard').classList.toggle('hidden', !!currentUser);
  $('memberFiltersBox').classList.toggle('hidden', !currentUser);
}
async function syncWithBackend() {
  try { currentUser = await request('/api/me'); }
  catch (error) {
    if (error.status !== 401) throw error;
    currentUser = null;
  }
  renderHeader();
}
function openAuthModal(mode = 'login') {
  authMode = mode;
  $('authErrorBox').classList.add('hidden');
  $('authModal').classList.remove('hidden');
  updateAuthModalUI();
}
function closeAuthModal() { $('authModal').classList.add('hidden'); }
function toggleAuthMode() { authMode = authMode === 'login' ? 'register' : 'login'; updateAuthModalUI(); }
function updateAuthModalUI() {
  const register = authMode === 'register';
  $('usernameFieldGroup').classList.toggle('hidden', !register);
  $('authUsername').required = register;
  $('authModalTitle').textContent = register ? 'Create an account' : 'Welcome back';
  $('authModalSubtitle').textContent = register ? 'Choose an email, username, and password.' : 'Enter your email and password.';
  $('authSubmitBtn').textContent = register ? 'Register' : 'Sign in';
  $('authSwitchPrompt').textContent = register ? 'Already a member?' : "Don't have an account yet?";
  $('authSwitchBtn').textContent = register ? 'Sign in' : 'Register';
}
async function handleAuthSubmit(event) {
  event.preventDefault();
  $('authErrorBox').classList.add('hidden');
  const fields = new URLSearchParams({email: $('authEmail').value.trim(), password: $('authPassword').value});
  if (authMode === 'register') fields.set('username', $('authUsername').value.trim());
  try {
    await request(`/${authMode}`, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: fields.toString()});
    if (authMode === 'register') {
      authMode = 'login';
      updateAuthModalUI();
      $('authModalSubtitle').textContent = 'Account created. Sign in to continue.';
      $('authPassword').value = '';
      return;
    }
    await syncWithBackend();
    closeAuthModal();
    $('authPassword').value = '';
    await fetchAndRenderFeed();
  } catch (error) {
    $('authErrorBox').textContent = error.message;
    $('authErrorBox').classList.remove('hidden');
  }
}
async function handleLogout() {
  try {
    await request('/logout', {method: 'POST'});
    currentUser = null;
    currentOwnerFilter = 'all';
    renderHeader();
    showForumView();
    await fetchAndRenderFeed();
  } catch (error) { alert(error.message); }
}
function openProfile() {
  if (!requireLogin()) return;
  $('forumView').classList.add('hidden');
  $('profileView').classList.remove('hidden');
  $('profileUsername').textContent = currentUser.username;
  $('profileAvatar').classList.toggle('hidden', !currentUser.avatar_url);
  $('profileAvatar').src = currentUser.avatar_url || '';
}
function showForumView() {
  $('profileView').classList.add('hidden');
  $('forumView').classList.remove('hidden');
}
async function uploadAvatar(event) {
  event.preventDefault();
  if (!requireLogin()) return;
  const file = $('avatarFile').files[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
    $('avatarStatus').textContent = 'Choose a JPEG or PNG up to 2 MiB.';
    return;
  }
  const body = new FormData();
  body.append('avatar', file);
  $('avatarStatus').textContent = 'Uploading…';
  try {
    await request('/api/me/avatar', {method: 'POST', body});
    await syncWithBackend();
    openProfile();
    $('avatarStatus').textContent = 'Avatar saved.';
    $('avatarFile').value = '';
  } catch (error) { $('avatarStatus').textContent = error.message; }
}

// Category names are loaded from post details; the API has no category-list route.
function renderCategories() {
  $('categoryNav').innerHTML = `
    <label for="categoryFilter" class="block text-xs mb-2">Category IDs (comma separated)</label>
    <input id="categoryFilter" class="w-full px-3 py-2 rounded-lg bg-card border border-plum/15" placeholder="e.g. 1, 2" onchange="page=0; fetchAndRenderFeed()" />
    <label for="authorFilter" class="block text-xs mt-3 mb-2">Author ID</label>
    <input id="authorFilter" type="number" min="1" class="w-full px-3 py-2 rounded-lg bg-card border border-plum/15" onchange="page=0; fetchAndRenderFeed()" />`;
}
function parseCategoryIDs(value) {
  const values = value.trim() ? value.split(',').map(value => Number(value.trim())) : [];
  if (values.some(id => !Number.isSafeInteger(id) || id <= 0)) throw new Error('Category IDs must be positive whole numbers separated by commas.');
  return [...new Set(values)];
}
function setOwnerFilter(value) {
  if (value !== 'all' && !requireLogin()) return;
  currentOwnerFilter = value;
  page = 0;
  fetchAndRenderFeed();
}
function setSort(value) {
  currentSort = value === 'trending' ? 'comment_count' : 'created_at';
  page = 0;
  fetchAndRenderFeed();
}
function handleSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { page = 0; fetchAndRenderFeed(); }, 250);
}
function resetFilter() {
  clearTimeout(searchTimer);
  $('searchInput').value = '';
  $('categoryFilter').value = '';
  $('authorFilter').value = '';
  currentOwnerFilter = 'all';
  page = 0;
  fetchAndRenderFeed();
}
function changePage(value) { page = value; fetchAndRenderFeed(); }
async function fetchAndRenderFeed() {
  const sequence = ++feedRequest;
  $('feedError').textContent = '';
  try {
    const query = new URLSearchParams({page, size: 10, sort: currentSort, order: 'desc'});
    if ($('searchInput').value.trim()) query.set('title', $('searchInput').value.trim());
    for (const id of parseCategoryIDs($('categoryFilter').value)) query.append('category', id);
    if (currentOwnerFilter === 'all' && $('authorFilter').value) query.set('user_id', $('authorFilter').value);
    if (currentOwnerFilter !== 'all') query.set('filter', currentOwnerFilter === 'created' ? 'mine' : 'liked');
    const data = await request(`/api/posts?${query}`);
    if (sequence !== feedRequest) return;
    posts = data.items || [];
    $('feedContainer').innerHTML = posts.map(renderPost).join('') || '<p>No discussions found.</p>';
    const pages = data.pagination.totalPages;
    $('pagination').innerHTML = `
      <button class="${button}" onclick="changePage(${page - 1})" ${page === 0 ? 'disabled' : ''}>Previous</button>
      <span>Page ${pages ? page + 1 : 0} of ${pages}</span>
      <button class="${button}" onclick="changePage(${page + 1})" ${page + 1 >= pages ? 'disabled' : ''}>Next</button>`;
    for (const filter of ['all', 'created', 'liked']) $('filter-' + filter).classList.toggle('bg-apricot', filter === currentOwnerFilter);
  } catch (error) {
    if (sequence !== feedRequest) return;
    $('feedError').textContent = error.message;
    $('feedContainer').innerHTML = '';
    $('pagination').innerHTML = '';
  }
}
function reactionButtons(kind, id, postID) {
  if (!currentUser) return '';
  return `<button class="${button}" onclick="react('${kind}',${id},true,${postID})">Like</button>
    <button class="${button}" onclick="react('${kind}',${id},false,${postID})">Dislike</button>
    <button class="${button}" onclick="react('${kind}',${id},null,${postID})">Remove reaction</button>`;
}
function renderPost(post) {
  return `<article class="discussion-card bg-card rounded-xl p-5 border border-plum/10 space-y-3">
    <p class="text-xs">${escapeHtml(authorName(post.user_id))} · ${escapeHtml(post.created_at)}</p>
    <h2 class="font-serif text-xl">${escapeHtml(post.title)}</h2>
    <p class="whitespace-pre-wrap break-words">${escapeHtml(post.content)}</p>
    <p class="text-xs">Categories: ${escapeHtml((post.category_ids || []).join(', '))} · ${post.like_count} likes · ${post.dislike_count} dislikes · ${post.comment_count} comments</p>
    <div class="flex flex-wrap gap-2">
      ${reactionButtons('posts', post.id, post.id)}
      <button class="${button}" onclick="toggleComments(${post.id})">Comments & categories</button>
      ${currentUser?.id === post.user_id && !post.is_deleted ? `<button class="${button}" onclick="editPost(${post.id})">Edit</button><button class="${button}" onclick="deletePost(${post.id})">Delete</button>` : ''}
    </div>
    <section id="comments-${post.id}" class="hidden space-y-3 border-t border-plum/15 pt-3"></section>
  </article>`;
}
async function toggleComments(postID) {
  const container = $('comments-' + postID);
  if (!container.classList.contains('hidden')) { container.classList.add('hidden'); return; }
  container.classList.remove('hidden');
  await loadComments(postID, 0);
}
async function loadComments(postID, commentPage = 0) {
  const container = $('comments-' + postID);
  container.textContent = 'Loading…';
  try {
    const [details, data] = await Promise.all([
      request(`/api/posts/${postID}`),
      request(`/api/posts/${postID}/comments?page=${commentPage}&size=10`)
    ]);
    if (!container.isConnected) return;
    commentPages.set(postID, commentPage);
    const pages = data.pagination.totalPages;
    container.innerHTML = `<p class="text-xs">Categories: ${escapeHtml((details.categories || []).map(category => category.name).join(', '))}</p>
      ${(data.items || []).map(comment => `<div class="bg-peach/50 p-3 rounded-lg space-y-2">
        <p class="text-xs">${escapeHtml(authorName(comment.user_id))}${comment.parent_comment_id ? ` · Reply to #${comment.parent_comment_id}` : ''} · Comment #${comment.id}</p>
        <p class="whitespace-pre-wrap break-words">${escapeHtml(comment.content)}</p>
        <p class="text-xs">${comment.like_count} likes · ${comment.dislike_count} dislikes</p>
        <div class="flex flex-wrap gap-2">${reactionButtons('comments', comment.id, postID)}
          ${currentUser ? `<button class="${button}" onclick="replyTo(${postID},${comment.id})">Reply</button>` : ''}
          ${currentUser?.id === comment.user_id && !comment.is_deleted ? `<button class="${button}" onclick="editComment(${postID},${comment.id})">Edit</button><button class="${button}" onclick="deleteComment(${postID},${comment.id})">Delete</button>` : ''}
        </div>
      </div>`).join('') || '<p>No comments yet.</p>'}
      <div class="flex gap-3 text-xs"><button onclick="loadComments(${postID},${commentPage - 1})" ${commentPage === 0 ? 'disabled' : ''}>Previous comments</button><span>${pages ? commentPage + 1 : 0} / ${pages}</span><button onclick="loadComments(${postID},${commentPage + 1})" ${commentPage + 1 >= pages ? 'disabled' : ''}>Next comments</button></div>
      ${currentUser && !details.is_deleted ? `<form onsubmit="addComment(event,${postID})" class="space-y-2">
        <label class="text-xs block" for="reply-parent-${postID}">Reply to comment ID (optional)</label>
        <input id="reply-parent-${postID}" name="parent" type="number" min="1" class="rounded bg-white/70 p-2" />
        <textarea name="content" required minlength="2" maxlength="5000" class="block w-full rounded bg-white/70 p-2" placeholder="Write a comment"></textarea>
        <button class="${button}">Send comment</button><p role="alert" class="comment-error text-sm text-red-900"></p>
      </form>` : ''}`;
  } catch (error) { container.textContent = error.message; }
}
function replyTo(postID, commentID) {
  const input = $('reply-parent-' + postID);
  if (!input) return;
  input.value = commentID;
  input.form.elements.content.focus();
}
async function addComment(event, postID) {
  event.preventDefault();
  if (!requireLogin()) return;
  const form = event.target;
  const body = {content: form.elements.content.value.trim()};
  if (form.elements.parent.value) body.parent_comment_id = Number(form.elements.parent.value);
  try {
    await request(`/api/posts/${postID}/comments`, jsonOptions('POST', body));
    await fetchAndRenderFeed();
    const container = $('comments-' + postID);
    if (container) {
      container.classList.remove('hidden');
      await loadComments(postID, 0);
    }
  } catch (error) { form.querySelector('.comment-error').textContent = error.message; }
}
async function react(kind, id, isLike, postID) {
  if (!requireLogin()) return;
  try {
    await request(`/api/${kind}/${id}/reaction`, isLike === null ? {method: 'DELETE'} : jsonOptions('PUT', {is_like: isLike}));
    if (kind === 'comments') await loadComments(postID, commentPages.get(postID) || 0);
    else await fetchAndRenderFeed();
  } catch (error) { alert(error.message); }
}
async function editComment(postID, id) {
  try {
    const comment = await request(`/api/comments/${id}`);
    const content = prompt('Edit comment', comment.content);
    if (content === null) return;
    await request(`/api/comments/${id}`, jsonOptions('PATCH', {content}));
    await loadComments(postID, commentPages.get(postID) || 0);
  } catch (error) { alert(error.message); }
}
async function deleteComment(postID, id) {
  if (!confirm('Delete this comment?')) return;
  try {
    await request(`/api/comments/${id}`, {method: 'DELETE'});
    await loadComments(postID, commentPages.get(postID) || 0);
  } catch (error) { alert(error.message); }
}
async function editPost(id) {
  const post = posts.find(post => post.id === id);
  const title = prompt('Discussion title', post.title);
  if (title === null) return;
  const content = prompt('Discussion content', post.content);
  if (content === null) return;
  try {
    await request(`/api/posts/${id}`, jsonOptions('PATCH', {title, content}));
    await fetchAndRenderFeed();
  } catch (error) { alert(error.message); }
}
async function deletePost(id) {
  if (!confirm('Delete this discussion?')) return;
  try {
    await request(`/api/posts/${id}`, {method: 'DELETE'});
    await fetchAndRenderFeed();
  } catch (error) { alert(error.message); }
}
function openNewPostModal() {
  if (!requireLogin()) return;
  $('postError').textContent = '';
  $('newPostModal').classList.remove('hidden');
}
function closeNewPostModal() { $('newPostModal').classList.add('hidden'); }
async function handleCreatePost(event) {
  event.preventDefault();
  if (!requireLogin()) return;
  try {
    const categoryIDs = parseCategoryIDs($('postCategoryInput').value);
    if (!categoryIDs.length) throw new Error('Choose at least one category.');
    await request('/api/posts', jsonOptions('POST', {
      title: $('postTitleInput').value.trim(), content: $('postContentInput').value.trim(), category_ids: categoryIDs
    }));
    event.target.reset();
    closeNewPostModal();
    page = 0;
    await fetchAndRenderFeed();
  } catch (error) { $('postError').textContent = error.message; }
}
document.addEventListener('DOMContentLoaded', async () => {
  document.body.classList.toggle('dark-mode', localStorage.getItem('ll_dark_mode') === 'true');
  renderCategories();
  renderHeader();
  try { await syncWithBackend(); } catch (error) { alert(error.message); }
  await fetchAndRenderFeed();
  if (window.lucide) lucide.createIcons();
});
