'use strict';
const $ = id => document.getElementById(id);
let currentUser = null;
let mode = 'login';
let page = 0;
let category = '';
let totalPages = 0;
let feedRequest = 0;
let currentView = 'discussions';

function showView(view) {
  currentView = view === 'profile' && currentUser ? 'profile' : 'discussions';
  $('forumView').hidden = currentView !== 'discussions';
  $('profile').hidden = currentView !== 'profile';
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
  const query = new URLSearchParams({ page, size: 10 });
  if (category) query.set('category', category);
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
      card.append(counts);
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
$('filterForm').onsubmit = event => { event.preventDefault(); category = $('category').value; page = 0; loadFeed(); };
$('reset').onclick = () => { $('category').value = category = ''; page = 0; loadFeed(); };
$('refresh').onclick = loadFeed;
$('previous').onclick = () => { if (page > 0) { page--; loadFeed(); } };
$('next').onclick = () => { if (page + 1 < totalPages) { page++; loadFeed(); } };
renderAccount();
loadProfile().catch(error => { $('notice').textContent = `Could not check your session: ${error.message}`; });
loadFeed();
