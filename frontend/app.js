'use strict';
const $ = id => document.getElementById(id);
let currentUser = null;
let authMode = 'login';
let currentOwnerFilter = 'all';
let currentSort = 'latest';
let categoryIDs = [];
let searchQuery = '';
let page = 0;
let totalPages = 0;
let feedSequence = 0;
let searchTimer;

function icons() { if (window.lucide) lucide.createIcons(); }
function node(tag, text, className = '') {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  el.className = className;
  return el;
}
function button(text, handler) {
  const el = node('button', text, 'px-3 py-2 rounded-lg bg-apricot text-xs font-semibold');
  el.type = 'button';
  el.onclick = handler;
  return el;
}
async function request(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  if (!response.ok) {
    let message = await response.text();
    try { message = JSON.parse(message).error || message; } catch {}
    if (response.status >= 500) message = 'The server could not complete this request. Please try again.';
    const error = new Error(message.trim() || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response;
}
async function loadProfile() {
  try { currentUser = await (await request('/api/me')).json(); }
  catch (error) {
    if (error.status !== 401) throw error;
    currentUser = null;
  }
  renderHeader();
}
function renderHeader() {
  $('headerActions').replaceChildren();
  $('guestBanner').classList.toggle('hidden', !!currentUser);
  $('guestCalloutCard').classList.toggle('hidden', !!currentUser);
  $('memberFiltersBox').classList.toggle('hidden', !currentUser);
  if (currentUser) {
    $('headerActions').append(button(currentUser.username, openProfile), button('Start discussion', openNewPostModal), button('Sign out', handleLogout));
  } else {
    $('headerActions').append(button('Sign in', () => openAuthModal('login')), button('Register', () => openAuthModal('register')));
    currentOwnerFilter = 'all';
    showForumView();
  }
  icons();
}
function parseCategories(value) {
  if (!value.trim()) return [];
  const parts = value.split(',').map(s => s.trim());
  const ids = parts.map(Number);
  if (parts.some(s => !/^\d+$/.test(s)) || ids.some(id => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length) {
    throw new Error('Enter unique positive category IDs, separated by commas.');
  }
  return ids;
}
function applyCategoryFilter() {
  try { categoryIDs = parseCategories($('categoryFilter').value); page = 0; loadFeed(); }
  catch (error) { $('notice').textContent = error.message; }
}
function handleSearch(value) {
  searchQuery = value.trim(); page = 0;
  clearTimeout(searchTimer);
  feedSequence++;
  searchTimer = setTimeout(loadFeed, 250);
}
function setOwnerFilter(value) {
  currentOwnerFilter = value === 'created' && currentUser ? 'created' : 'all';
  page = 0; loadFeed();
}
function setSort(value) { currentSort = value; page = 0; loadFeed(); }
function resetFilter() {
  clearTimeout(searchTimer);
  searchQuery = ''; categoryIDs = []; currentOwnerFilter = 'all'; page = 0;
  $('searchInput').value = $('categoryFilter').value = '';
  loadFeed();
}
function changePage(delta) {
  const next = page + delta;
  if (next >= 0 && next < totalPages) { page = next; loadFeed(); }
}
async function loadFeed() {
  const sequence = ++feedSequence;
  $('feedContainer').textContent = 'Loading discussions…';
  $('notice').textContent = '';
  $('previousPage').disabled = $('nextPage').disabled = true;
  $('pageInfo').textContent = '';
  const query = new URLSearchParams({ page, size: 10, sort: currentSort === 'comments' ? 'comment_count' : 'created_at', order: 'desc' });
  if (searchQuery) query.set('title', searchQuery);
  for (const id of categoryIDs) query.append('category', id);
  if (currentOwnerFilter === 'created' && currentUser) query.set('user_id', currentUser.id);
  const active = !!(searchQuery || categoryIDs.length || currentOwnerFilter === 'created');
  $('filterBackBar').classList.toggle('hidden', !active);
  $('clearSearchBtn').classList.toggle('hidden', !searchQuery);
  $('activeFilterDescription').textContent = [searchQuery && `Title: ${searchQuery}`, categoryIDs.length && `Categories: ${categoryIDs.join(', ')}`, currentOwnerFilter === 'created' && 'Your discussions'].filter(Boolean).join(' · ');
  $('feedHeading').textContent = currentOwnerFilter === 'created' ? 'Your Discussions' : 'Discussions';
  for (const [id, selected] of [['sortLatestBtn', currentSort === 'latest'], ['sortCommentsBtn', currentSort === 'comments'], ['filter-all', currentOwnerFilter === 'all'], ['filter-created', currentOwnerFilter === 'created']]) $(id).classList.toggle('bg-apricot', selected);
  try {
    const data = await (await request(`/api/posts?${query}`)).json();
    if (sequence !== feedSequence) return;
    totalPages = data.pagination.totalPages;
    $('feedContainer').replaceChildren();
    for (const post of data.items || []) $('feedContainer').append(postCard(post));
    if (!data.items?.length) $('feedContainer').textContent = 'No discussions found.';
    $('pageInfo').textContent = totalPages ? `Page ${page + 1} of ${totalPages}` : 'No pages';
    $('previousPage').disabled = page === 0;
    $('nextPage').disabled = page + 1 >= totalPages;
  } catch (error) {
    if (sequence === feedSequence) $('feedContainer').textContent = `Could not load discussions: ${error.message}`;
  }
}
function postCard(post) {
  const card = node('article', undefined, 'discussion-card bg-card rounded-xl p-6 border border-plum/10 space-y-3');
  card.append(node('p', `User #${post.user_id} · ${post.created_at}`, 'text-xs text-plum/70'));
  const tags = node('div', undefined, 'flex flex-wrap gap-2');
  for (const id of post.category_ids || []) tags.append(button(`Category #${id}`, () => { $('categoryFilter').value = id; applyCategoryFilter(); }));
  card.append(tags, node('h2', post.title, 'font-serif text-2xl'), node('p', post.content, 'font-editorial whitespace-pre-wrap break-words'));
  card.append(node('p', `${post.like_count} likes · ${post.dislike_count} dislikes · ${post.comment_count} comments`, 'text-xs text-plum/70'));
  const details = node('div', undefined, 'space-y-3');
  const read = button('Read comments', async () => {
    if (!details.hidden && details.childNodes.length) { details.hidden = true; return; }
    details.hidden = false; details.textContent = 'Loading comments…'; read.disabled = true;
    try {
      const data = await (await request(`/api/posts/${post.id}`)).json();
      details.replaceChildren();
      const categories = node('div', undefined, 'flex flex-wrap gap-2');
      for (const category of data.categories || []) categories.append(button(`${category.name} (#${category.id})`, () => { $('categoryFilter').value = category.id; applyCategoryFilter(); }));
      details.append(categories);
      for (const comment of data.comments || []) {
        const entry = node('article', undefined, 'rounded-lg bg-peach/50 p-3 space-y-2');
        entry.append(node('p', `User #${comment.user_id} · ${comment.created_at}`, 'text-xs'), node('p', comment.content, 'font-editorial whitespace-pre-wrap break-words'));
        details.append(entry);
      }
      if (!data.comments?.length) details.append(node('p', 'No comments yet.', 'text-sm'));
    } catch (error) { details.textContent = error.message; }
    finally { read.disabled = false; }
  });
  card.append(read, details);
  return card;
}
function showForumView() { $('profileView').classList.add('hidden'); $('forumView').classList.remove('hidden'); }
function openProfile() {
  if (!currentUser) return;
  $('forumView').classList.add('hidden'); $('profileView').classList.remove('hidden');
  $('profileUsername').textContent = currentUser.username;
  $('profileAvatar').hidden = !currentUser.avatar_url;
  if (currentUser.avatar_url) $('profileAvatar').src = currentUser.avatar_url;
  else $('profileAvatar').removeAttribute('src');
}
async function uploadAvatar(event) {
  event.preventDefault();
  const file = $('editAvatarFile').files[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) { $('avatarStatus').textContent = 'Choose a JPEG or PNG image no larger than 2 MiB.'; return; }
  const submit = event.submitter; submit.disabled = true;
  const body = new FormData(); body.append('avatar', file);
  try {
    const result = await (await request('/api/me/avatar', { method: 'POST', body })).json();
    await loadProfile();
    if (!currentUser) throw new Error('Your session has expired. Please sign in again.');
    currentUser.avatar_url = result.avatar_url; openProfile();
    event.target.reset(); $('avatarStatus').textContent = 'Avatar updated.';
  } catch (error) { $('avatarStatus').textContent = error.message; }
  finally { submit.disabled = false; }
}
function openAuthModal(mode = 'login') {
  authMode = mode; $('authForm').reset(); $('authErrorBox').classList.add('hidden');
  updateAuthModalUI(); $('authModal').classList.remove('hidden');
}
function closeAuthModal() { if (!$('authSubmitBtn').disabled) $('authModal').classList.add('hidden'); }
function toggleAuthMode() { authMode = authMode === 'login' ? 'register' : 'login'; updateAuthModalUI(); }
function updateAuthModalUI() {
  const register = authMode === 'register';
  $('usernameFieldGroup').classList.toggle('hidden', !register);
  $('authUsername').required = register; $('authUsername').disabled = !register;
  $('authPassword').minLength = register ? 6 : 1;
  $('authPassword').autocomplete = register ? 'new-password' : 'current-password';
  $('authModalTitle').textContent = register ? 'Join the Literary Lions' : 'Welcome Back';
  $('authModalSubtitle').textContent = register ? 'Enter a unique email, username, and password.' : 'Enter your email and password to sign in.';
  $('authSubmitBtn').textContent = register ? 'Create Account' : 'Sign In';
  $('authSwitchPrompt').textContent = register ? 'Already a member?' : "Don't have an account yet?";
  $('authSwitchBtn').textContent = register ? 'Sign In' : 'Register';
}
async function handleAuthSubmit(event) {
  event.preventDefault(); $('authSubmitBtn').disabled = $('authSwitchBtn').disabled = true;
  const register = authMode === 'register';
  const body = new URLSearchParams({ email: $('authEmail').value.trim(), password: $('authPassword').value });
  if (register) body.set('username', $('authUsername').value.trim());
  try {
    await request(register ? '/register' : '/login', { method: 'POST', body });
    if (register) {
      authMode = 'login'; $('authPassword').value = ''; updateAuthModalUI();
      $('authErrorBox').textContent = 'Account created. Sign in to continue.'; $('authErrorBox').classList.remove('hidden');
    } else {
      await loadProfile(); if (!currentUser) throw new Error('Could not establish your session. Please sign in again.');
      $('authModal').classList.add('hidden'); $('authForm').reset(); page = 0; loadFeed();
    }
  } catch (error) { $('authErrorBox').textContent = error.message; $('authErrorBox').classList.remove('hidden'); }
  finally { $('authSubmitBtn').disabled = $('authSwitchBtn').disabled = false; }
}
async function handleLogout() {
  try {
    await request('/logout', { method: 'POST' }); currentUser = null;
    $('editAvatarFile').value = ''; $('avatarStatus').textContent = '';
    renderHeader(); page = 0; loadFeed();
  } catch (error) { $('notice').textContent = error.message; }
}
function openNewPostModal() {
  if (!currentUser) { openAuthModal('login'); return; }
  $('postError').textContent = ''; $('newPostModal').classList.remove('hidden');
}
// Keep the draft when closing or when a save fails.
function closeNewPostModal() {
  if (!$('newPostModal').querySelector('button[type="submit"]').disabled) $('newPostModal').classList.add('hidden');
}
async function handleCreatePost(event) {
  event.preventDefault();
  const submit = event.submitter;
  try {
    const ids = parseCategories($('postCategoryInput').value);
    if (!ids.length) throw new Error('At least one category is required.');
    const payload = { title: $('postTitleInput').value.trim(), content: $('postContentInput').value.trim(), category_ids: ids };
    if (payload.title.length < 2 || payload.content.length < 2) throw new Error('Title and content must each contain at least two characters.');
    submit.disabled = true; $('postError').textContent = '';
    await loadProfile();
    if (!currentUser) throw new Error('Please sign in before publishing.');
    await request('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    event.target.reset(); $('newPostModal').classList.add('hidden'); showForumView(); page = 0; await loadFeed();
  } catch (error) { $('postError').textContent = error.message; }
  finally { submit.disabled = false; }
}
renderHeader();
loadProfile().catch(error => { $('notice').textContent = `Could not check your session: ${error.message}`; });
loadFeed();
