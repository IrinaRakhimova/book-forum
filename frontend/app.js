'use strict';
const $ = id => document.getElementById(id);
let currentUser = null;
let mode = 'login';
let page = 0;
let pageSize = 10;
let category = '';
let totalPages = 0;
let feedRequest = 0;
let currentView = 'discussions';
let selectedPost = null;
let detailRequest = 0;
let editingPostID = null;

function showView(view) {
  currentView = view === 'discussion' ? 'discussion' : view === 'profile' && currentUser ? 'profile' : 'discussions';
  if (currentView !== 'discussion') detailRequest++;
  $('forumView').hidden = currentView !== 'discussions';
  $('profile').hidden = currentView !== 'profile';
  $('discussion').hidden = currentView !== 'discussion';
  document.title = currentView === 'profile' ? 'Your profile — Literary Lions' : 'Literary Lions — Forum';
}


async function request(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  if (!response.ok) {
    const body = await response.text();
    let message = body;
    try { message = JSON.parse(body).error || body; } catch { /* Plain-text auth errors. */ }
    const error = new Error(message.trim() || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function action(text, handler) {
  const button = element('button', text);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}
function renderAccount() {
  $('account').replaceChildren();
  showView(currentView);
  if (selectedPost && currentView === 'discussion') renderDiscussion();
  if (currentUser) {
    $('username').textContent = currentUser.username;
    $('avatar').hidden = !currentUser.avatar_url;
    if (currentUser.avatar_url) $('avatar').src = currentUser.avatar_url;
    else $('avatar').removeAttribute('src');
    $('account').append(element('span', currentUser.username), action('Discussions', () => showView('discussions')), action('Your profile', () => showView('profile')), action('Sign out', logout));
  } else {
    $('account').append(action('Sign in', () => openAuth('login')), action('Register', () => openAuth('register')));
  }
}
async function loadProfile() {
  try {
    currentUser = await (await request('/api/me')).json();
  } catch (error) {
    if (error.status !== 401) throw error;
    currentUser = null;
  }
  renderAccount();
}
async function loadFeed() {
  const sequence = ++feedRequest;
  $('feed').textContent = 'Loading discussions…';
  $('previous').disabled = $('next').disabled = true;
  $('pageInfo').textContent = '';
  const query = new URLSearchParams({ page, size: pageSize });
  if (category) for (const id of category.split(',')) query.append('category', id.trim());
  try {
    const data = await (await request(`/api/posts?${query}`)).json();
    if (sequence !== feedRequest) return;
    totalPages = data.pagination.totalPages;
    $('feed').replaceChildren();
    for (const post of data.items || []) {
      const card = element('article', undefined, 'card');
      card.append(element('p', `User #${post.user_id} · ${post.created_at}`, 'meta'));
      const tags = element('div', undefined, 'categories');
      for (const id of post.category_ids || []) tags.append(element('span', `Category #${id}`));
      card.append(tags, element('h2', post.title), element('p', post.content, 'content'));
      const counts = element('div', undefined, 'counts');
      counts.append(element('span', `${post.like_count} likes`), element('span', `${post.dislike_count} dislikes`), element('span', `${post.comment_count} comments`));
      card.append(counts, action('Read discussion', () => openDiscussion(post.id)));
      $('feed').append(card);
    }
    if (!data.items?.length) $('feed').textContent = 'No discussions found.';
    $('pageInfo').textContent = totalPages ? `Page ${page + 1} of ${totalPages}` : 'No pages';
    $('previous').disabled = page === 0;
    $('next').disabled = page + 1 >= totalPages;
  } catch (error) {
    if (sequence === feedRequest) $('feed').textContent = `Could not load discussions: ${error.message}`;
  }
}
function openAuth(nextMode) {
  mode = nextMode;
  $('authForm').reset();
  $('authError').textContent = $('authMessage').textContent = '';
  updateAuth();
  $('authDialog').showModal();
}
function updateAuth() {
  const register = mode === 'register';
  $('authTitle').textContent = $('authSubmit').textContent = register ? 'Create account' : 'Sign in';
  $('usernameGroup').hidden = !register;
  $('authUsername').required = register;
  $('authUsername').disabled = !register;
  $('authPassword').minLength = register ? 6 : 1;
  $('authPassword').autocomplete = register ? 'new-password' : 'current-password';
  $('switchAuth').textContent = register ? 'Already a member? Sign in' : 'Create an account';
}
$('switchAuth').onclick = () => {
  mode = mode === 'login' ? 'register' : 'login';
  $('authError').textContent = $('authMessage').textContent = '';
  updateAuth();
};
$('closeAuth').onclick = () => $('authDialog').close();
$('authForm').onsubmit = async event => {
  event.preventDefault();
  $('authSubmit').disabled = $('switchAuth').disabled = true;
  $('authError').textContent = '';
  try {
    // Existing auth handlers accept URL-encoded forms and return redirects.
    await request(mode === 'register' ? '/register' : '/login', {
      method: 'POST', body: new URLSearchParams(new FormData($('authForm')))
    });
    if (mode === 'register') {
      mode = 'login';
      $('authPassword').value = '';
      updateAuth();
      $('authMessage').textContent = 'Account created. Sign in to continue.';
    } else {
      await loadProfile();
      if (!currentUser) throw new Error('Could not establish your session. Please sign in again.');
      $('authDialog').close();
      $('authForm').reset();
      $('notice').textContent = '';
    }
  } catch (error) { $('authError').textContent = error.message; }
  finally { $('authSubmit').disabled = $('switchAuth').disabled = false; }
};
async function logout() {
  try {
    await request('/logout', { method: 'POST' });
    currentUser = null;
    renderAccount();
    $('avatarForm').reset();
    $('avatarStatus').textContent = '';
    $('notice').textContent = 'You have signed out.';
  } catch (error) { $('notice').textContent = `Could not sign out: ${error.message}`; }
}
$('avatarForm').onsubmit = async event => {
  event.preventDefault();
  const file = $('avatarFile').files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { $('avatarStatus').textContent = 'Avatar must not exceed 2 MiB.'; return; }
  const button = event.submitter;
  button.disabled = true;
  $('avatarStatus').textContent = 'Uploading…';
  const body = new FormData();
  body.append('avatar', file);
  try {
    const data = await (await request('/api/me/avatar', { method: 'POST', body })).json();
    currentUser.avatar_url = data.avatar_url;
    renderAccount();
    $('avatarForm').reset();
    $('avatarStatus').textContent = 'Avatar updated.';
  } catch (error) {
    $('avatarStatus').textContent = error.message;
    if (error.status === 401) { currentUser = null; renderAccount(); $('notice').textContent = 'Your session has expired. Sign in again.'; }
  } finally { button.disabled = false; }
};
$('homeLink').onclick = event => { event.preventDefault(); showView('discussions'); };
$('backToDiscussions').onclick = () => showView('discussions');
$('filterForm').onsubmit = event => {
  event.preventDefault();
  const value = $('category').value.trim();
  if (value && value.split(',').some(id => !/^[0-9]+$/.test(id.trim()) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0)) {
    $('notice').textContent = 'Enter positive category IDs separated by commas.';
    return;
  }
  $('notice').textContent = '';
  category = value;
  pageSize = Number($('pageSize').value);
  page = 0;
  loadFeed();
};
$('reset').onclick = () => { $('category').value = category = ''; page = 0; loadFeed(); };
$('refresh').onclick = loadFeed;
$('previous').onclick = () => { if (page > 0) { page--; loadFeed(); } };
$('next').onclick = () => { if (page + 1 < totalPages) { page++; loadFeed(); } };
$('newPost').onclick = () => openPostEditor();
$('backFromDiscussion').onclick = () => showView('discussions');
$('closePost').onclick = $('cancelPost').onclick = () => $('postDialog').close();
$('postDialog').addEventListener('cancel', event => {
  if ($('savePost').disabled) event.preventDefault();
});

async function openDiscussion(id) {
  showView('discussion');
  selectedPost = null;
  const sequence = ++detailRequest;
  $('discussionContent').textContent = 'Loading discussion…';
  try {
    const post = await (await request(`/api/posts/${id}`)).json();
    if (sequence !== detailRequest) return;
    selectedPost = post;
    document.title = `${post.title} — Literary Lions`;
    renderDiscussion();
  } catch (error) {
    if (sequence === detailRequest) $('discussionContent').textContent = `Could not load discussion: ${error.message}`;
  }
}

function renderDiscussion() {
  const post = selectedPost;
  const card = element('article', undefined, 'card');
  card.append(element('p', `User #${post.user_id} · ${post.created_at}`, 'meta'), element('h1', post.title));
  if (post.updated_at) card.append(element('p', `Updated ${post.updated_at}`, 'meta'));
  const tags = element('div', undefined, 'categories');
  for (const category of post.categories || []) {
    const button = action(`${category.name} (#${category.id})`, () => {
      $('category').value = category.id;
      $('filterForm').requestSubmit();
      showView('discussions');
    });
    button.className = 'secondary';
    tags.append(button);
  }
  card.append(tags, element('p', post.content, 'content'));
  if (currentUser?.id === post.user_id && !post.is_deleted) card.append(action('Edit discussion', () => openPostEditor(post)));
  const comments = element('section', undefined, 'card');
  comments.append(element('h2', `Comments (${post.comments?.length || 0})`));
  for (const comment of post.comments || []) {
    const entry = element('article', undefined, 'comment');
    entry.append(element('p', `User #${comment.user_id} · ${comment.created_at}`, 'meta'), element('p', comment.content, 'content'));
    comments.append(entry);
  }
  if (!post.comments?.length) comments.append(element('p', 'No comments yet.', 'muted'));
  $('discussionContent').replaceChildren(card, comments);
}

function openPostEditor(post = null) {
  if (!currentUser) { openAuth('login'); return; }
  editingPostID = post?.id ?? null;
  $('postForm').reset();
  $('postFormTitle').textContent = post ? 'Edit discussion' : 'Start a discussion';
  $('savePost').textContent = post ? 'Save changes' : 'Publish discussion';
  $('postTitle').value = post?.title || '';
  $('postContent').value = post?.content || '';
  $('postCategories').value = (post?.categories || []).map(category => category.id).join(', ');
  $('postError').textContent = '';
  $('postDialog').showModal();
  $('postTitle').focus();
}

$('postForm').onsubmit = async event => {
  event.preventDefault();
  $('postError').textContent = '';
  const values = $('postCategories').value.split(',').map(value => value.trim());
  const ids = values.map(Number);
  if (values.some(value => !/^[0-9]+$/.test(value)) || ids.some(id => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length) {
    $('postError').textContent = 'Enter unique, positive category IDs separated by commas.';
    return;
  }
  const payload = { title: $('postTitle').value.trim(), content: $('postContent').value.trim(), category_ids: ids };
  if (payload.title.length < 2 || payload.content.length < 2) {
    $('postError').textContent = 'Title and discussion must each contain at least two characters.';
    return;
  }
  $('savePost').disabled = true;
  $('closePost').disabled = $('cancelPost').disabled = true;
  try {
    // Recheck the session before every write, including after a long editing session.
    await loadProfile();
    if (!currentUser) throw new Error('Please sign in before saving your discussion.');
    if (editingPostID && selectedPost?.user_id !== currentUser.id) throw new Error('You can only edit your own discussions.');
    const saved = await (await request(editingPostID ? `/api/posts/${editingPostID}` : '/api/posts', {
      method: editingPostID ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    })).json();
    $('postDialog').close();
    $('notice').textContent = editingPostID ? 'Discussion updated.' : 'Discussion published.';
    loadFeed();
    await openDiscussion(saved.id);
  } catch (error) { $('postError').textContent = error.message; }
  finally { $('savePost').disabled = $('closePost').disabled = $('cancelPost').disabled = false; }
};
renderAccount();
loadProfile().catch(error => { $('notice').textContent = `Could not check your session: ${error.message}`; });
loadFeed();
