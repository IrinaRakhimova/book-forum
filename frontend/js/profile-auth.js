async function openProfile(username, defaultTab = "posts") {
  currentProfileUser = username;
  document.getElementById("forumView").classList.add("hidden");
  document.getElementById("profileView").classList.remove("hidden");
  const screenInd = document.getElementById("screenIndicator");
  const feedEl = document.getElementById("feedContainer");
    if (feedEl) feedEl.innerHTML = "";
  if (screenInd) screenInd.textContent = "SCREEN 3: MEMBER PROFILE & ARCHIVE";

  const targetUN = username.trim().toLowerCase();
  const cachedAvatar = localStorage.getItem(`ll_avatar_${targetUN}`);
  const cachedBio = localStorage.getItem(`ll_bio_${targetUN}`);
  const cachedBook = localStorage.getItem(`ll_book_${targetUN}`);

  const isViewingSelf = Boolean(currentUser && currentUser.username.trim().toLowerCase() === targetUN);
  const prof = memberDirectory[username] || {
    username,
    rank: isViewingSelf ? "Literary Lion" : "Club Member",
    avatar: cachedAvatar || (isViewingSelf ? currentUser?.avatar : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"),
    bio: cachedBio || (isViewingSelf ? (currentUser?.bio || "Passionate reader and member of the Literary Lions.") : "Member of the Literary Lions archive."),
    currentBook: cachedBook || (isViewingSelf ? (currentUser?.currentBook || "Dune — Frank Herbert") : "Dune — Frank Herbert")
  };

  if (isViewingSelf && currentUser) {
    prof.avatar = cachedAvatar || currentUser.avatar;
    prof.bio = cachedBio || currentUser.bio || prof.bio;
    prof.currentBook = cachedBook || currentUser.currentBook || prof.currentBook;
  }

  document.getElementById("profileAvatar").src = prof.avatar;
  document.getElementById("profileUsername").textContent = prof.username;
  document.getElementById("profileRankBadge").textContent = prof.rank;
  document.getElementById("profileBio").textContent = prof.bio;

  const currentBookEl = document.getElementById("profileCurrentBook");
  if (currentBookEl) {
    currentBookEl.innerHTML = `
      <button onclick="filterByBook('${prof.currentBook.replace(/'/g, "\\'")}')" class="hover:underline text-plum font-semibold inline-flex items-center gap-1">
        <span>${escapeHtml(prof.currentBook)}</span>
        <i data-lucide="external-link" class="w-3 h-3 opacity-60"></i>
      </button>
    `;
  }

  const editTabBtn = document.getElementById("profTab-edit");
  const editTabContent = document.getElementById("profileTabContent-edit");
  if (editTabBtn) {
    if (isViewingSelf) {
      editTabBtn.classList.remove("hidden");
    } else {
      editTabBtn.classList.add("hidden");
      if (defaultTab === "edit") defaultTab = "posts";
    }
  }
  if (editTabContent && !isViewingSelf) {
    editTabContent.classList.add("hidden");
  }

  let dmBtn = document.getElementById("profileSendDmBtn");
  const rankBadge = document.getElementById("profileRankBadge");
  if (rankBadge && !dmBtn) {
    dmBtn = document.createElement("button");
    dmBtn.id = "profileSendDmBtn";
    rankBadge.parentNode.appendChild(dmBtn);
  }
  if (dmBtn) {
    if (!isViewingSelf) {
      dmBtn.className = "ml-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum text-peach hover:bg-plum/90 text-xs font-semibold transition shadow-xs";
      dmBtn.innerHTML = `<i data-lucide="mail" class="w-3.5 h-3.5"></i><span>Message @${escapeHtml(prof.username)}</span>`;
      dmBtn.onclick = () => openMessagesWithUser(prof.username);
    } else {
      dmBtn.className = "hidden";
    }
  }

  if (isViewingSelf) {
    document.getElementById("editAvatarPreview").src = prof.avatar;
    document.getElementById("editAvatarInput").value = prof.avatar;
    document.getElementById("editBookInput").value = prof.currentBook;
    document.getElementById("editBioInput").value = prof.bio;
  }

  stickyFilterState = { tag: "all", book: "all", visibility: "all" };
  renderStickyNotes();
  await switchProfileTab(defaultTab);
  lucide.createIcons();
}

function showForumView() {
  document.getElementById("profileView").classList.add("hidden");
  document.getElementById("forumView").classList.remove("hidden");
  renderHeader();
  fetchAndRenderFeed();
}

async function switchProfileTab(tabName) {
  const isViewingSelf = Boolean(currentUser && currentProfileUser === currentUser.username);
  if (tabName === "edit" && !isViewingSelf) {
    tabName = "posts";
  }

  ["posts", "liked", "shelf", "edit"].forEach(t => {
    const btn = document.getElementById(`profTab-${t}`);
    const content = document.getElementById(`profileTabContent-${t}`);
    if (!btn || !content) return;
    if (t === "edit" && !isViewingSelf) {
      btn.classList.add("hidden");
      content.classList.add("hidden");
      return;
    }
    if (t === tabName) {
      btn.className = "px-4 py-2 rounded-lg text-xs font-semibold bg-apricot text-plum transition";
      content.classList.remove("hidden");
    } else {
      btn.className = "px-4 py-2 rounded-lg text-xs font-semibold text-plum/70 hover:bg-apricot/40 transition";
      content.classList.add("hidden");
    }
  });

  await renderProfilePosts();
  await renderProfileLikedPosts();
  renderStickyNotes();

  // Remove duplicate post cards from whichever profile tab is currently hidden
  const postsContainer = document.getElementById("profilePostsList") || document.getElementById("profileTabContent-posts");
  const likedContainer = document.getElementById("profileLikedList") || document.getElementById("profileTabContent-liked");
  if (tabName !== "posts" && postsContainer) postsContainer.innerHTML = "";
  if (tabName !== "liked" && likedContainer) likedContainer.innerHTML = "";

  // Populate any comment drawers that are already open on the active tab
  expandedPostIds.forEach(pid => {
    loadCommentsForPost(pid);
  });
}

function updateProfileStatCounters(postsCount, likedCount, notesCount) {
  const pEl = document.getElementById("profilePostsCount") || document.getElementById("statPostsCount");
  const lEl = document.getElementById("profileLikedCount") || document.getElementById("statLikedCount");
  const nEl = document.getElementById("profileNotesCount") || document.getElementById("statNotesCount");
  if (pEl && postsCount !== null) pEl.textContent = postsCount;
  if (lEl && likedCount !== null) lEl.textContent = likedCount;
  if (nEl && notesCount !== null) nEl.textContent = notesCount;

  const profileView = document.getElementById("profileView");
  if (profileView) {
    profileView.querySelectorAll("div").forEach(div => {
      if (div.children.length === 2) {
        const label = div.children[1].textContent.trim().toUpperCase();
        if (label === "POSTS" && postsCount !== null) div.children[0].textContent = postsCount;
        if (label === "LIKED" && likedCount !== null) div.children[0].textContent = likedCount;
        if (label === "NOTES" && notesCount !== null) div.children[0].textContent = notesCount;
      }
    });
  }
}

async function renderProfilePosts() {
  const container = document.getElementById("profilePostsList") || document.getElementById("profileTabContent-posts");
  if (!container) return;

  const isViewingSelf = Boolean(currentUser && currentProfileUser === currentUser.username);
  let backendMinePosts = [];

  if (isViewingSelf) {
    try {
      const res = await fetch("/api/posts?filter=mine&size=50");
      if (res.ok) {
        const data = await res.json();
        backendMinePosts = (data.items || []).map(p => enrichPostObject(p));
        backendMinePosts.forEach(p => {
          if (p && p.id) backendPostIds.add(Number(p.id));
          myCreatedPostIds.add(p.id);
        });
        if (!currentUser.id && backendMinePosts.length > 0) {
          currentUser.id = backendMinePosts[0].user_id;
        }
      }
    } catch (e) {}
  }

  const localMatches = [...localCreatedPosts, ...posts].filter(p => {
      if (deletedPostIds.has(p.id)) return false;
      if (isViewingSelf) {
        return isPostOwnedByCurrentUser(p) || myCreatedPostIds.has(p.id);
      }
      return (p.username || "").trim().toLowerCase() === currentProfileUser.trim().toLowerCase();
    });

  const combined = [...backendMinePosts, ...localMatches].filter(p => !deletedPostIds.has(p.id));
  const uniquePosts = Array.from(new Map(combined.map(p => [p.id, enrichPostObject(p)])).values());
  uniquePosts.sort((a, b) => (b.id || 0) - (a.id || 0));

  updateProfileStatCounters(uniquePosts.length, null, null);

  if (uniquePosts.length === 0) {
    container.innerHTML = `
      <div class="bg-card rounded-xl p-8 text-center border border-plum/10">
        <p class="text-xs text-plum/60 italic">No published discussions yet for @${escapeHtml(currentProfileUser)}.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="space-y-4">
      ${uniquePosts.map(post => renderPostCardHTML(post)).join("")}
    </div>
  `;
  lucide.createIcons();
  expandedPostIds.forEach(pid => {
      loadCommentsForPost(pid);
    });
}

async function renderProfileLikedPosts() {
  const container = document.getElementById("profileLikedList") || document.getElementById("profileTabContent-liked");
  if (!container) return;

  let backendLikedPosts = [];
  if (currentUser && currentProfileUser === currentUser.username) {
    try {
      const res = await fetch("/api/posts?filter=liked&size=50");
      if (res.ok) {
        const data = await res.json();
        backendLikedPosts = (data.items || []).map(p => {
          if (p && p.id) backendPostIds.add(Number(p.id));
          p.user_liked = true;
          return enrichPostObject(p);
        });
      }
    } catch (e) {}
  }

  const localLiked = posts.filter(p => !deletedPostIds.has(p.id) && (p.user_liked || (localPostLikesStore[p.id] && localPostLikesStore[p.id].user_liked)));
  const combined = [...backendLikedPosts, ...localLiked];
  const uniqueLiked = Array.from(new Map(combined.map(p => [p.id, enrichPostObject(p)])).values());

  updateProfileStatCounters(null, uniqueLiked.length, null);

  if (uniqueLiked.length === 0) {
    container.innerHTML = `
      <div class="bg-card rounded-xl p-8 text-center border border-plum/10">
        <p class="text-xs text-plum/60 italic">No liked discussions yet.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="space-y-4">
      ${uniqueLiked.map(post => renderPostCardHTML(post)).join("")}
    </div>
  `;
  lucide.createIcons();

  expandedPostIds.forEach(pid => {
      loadCommentsForPost(pid);
    });
}

function renderStickyNotes() {
  const grid = document.getElementById("stickyNotesGrid");
  if (!grid) return;

  const isViewingSelf = Boolean(currentUser && currentProfileUser === currentUser.username);
  const shelfContainer = document.getElementById("profileTabContent-shelf");
  if (shelfContainer) {
    shelfContainer.querySelectorAll("button").forEach(btn => {
      if (btn.getAttribute("onclick")?.includes("addStickyNotePrompt")) {
        if (isViewingSelf) btn.classList.remove("hidden");
        else btn.classList.add("hidden");
      }
    });
  }

  const currentUN = currentUser ? currentUser.username.trim().toLowerCase() : "";
  const profileUN = (currentProfileUser || "").trim().toLowerCase();

    let accessibleNotes = stickyNotes.filter(n => {
      const noteAuthor = (n.author || "").trim().toLowerCase();
      if (isViewingSelf) {
        return noteAuthor === currentUN || (noteAuthor === "" && isViewingSelf);
      }
      return noteAuthor === profileUN && !n.isPrivate;
    });

  updateProfileStatCounters(null, null, accessibleNotes.length);

  let toolbar = document.getElementById("stickyNotesToolbar");
  if (!toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "stickyNotesToolbar";
    toolbar.className = "mb-4 p-3.5 rounded-xl bg-card border border-plum/10 flex flex-wrap items-center justify-between gap-3";
    grid.parentNode.insertBefore(toolbar, grid);
  }

  const tagMap = new Map();
  STICKY_COLOR_KEYS.forEach(k => {
    tagMap.set(STICKY_COLORS[k].defaultTag, k);
  });
  accessibleNotes.forEach(n => {
    const tName = (n.tag || "Reading Note").trim();
    if (!tagMap.has(tName)) {
      tagMap.set(tName, n.color || "amber");
    }
  });

  const uniqueBooks = Array.from(new Set(accessibleNotes.map(n => (n.book || "").split("(")[0].trim()).filter(Boolean)));

  toolbar.innerHTML = `
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-[11px] font-bold text-plum/70 uppercase tracking-wider">Filter by Tag:</span>
      <button
        type="button"
        onclick="setStickyTagFilter('all')"
        class="px-3 py-1 rounded-md text-xs font-semibold transition ${stickyFilterState.tag === 'all' ? 'bg-plum text-peach' : 'bg-apricot/50 text-plum hover:bg-apricot'}"
      >
        All Tags
      </button>
      ${Array.from(tagMap.entries()).map(([tagName, colorKey]) => {
        const cTheme = STICKY_COLORS[colorKey] || STICKY_COLORS.amber;
        const bgClr = isDarkMode ? cTheme.darkBg : cTheme.bg;
        const borderClr = isDarkMode ? cTheme.darkBorder : cTheme.border;
        const textClr = isDarkMode ? cTheme.darkText : cTheme.text;
        const isActive = stickyFilterState.tag === tagName;
        return `
          <button
            type="button"
            onclick="setStickyTagFilter('${tagName.replace(/'/g, "\\'")}')"
            style="background-color: ${bgClr}; border-color: ${borderClr}; color: ${textClr};"
            class="px-2.5 py-1 rounded-md text-[11px] font-semibold border transition ${isActive ? 'ring-2 ring-plum scale-105 font-bold' : 'opacity-85 hover:opacity-100'}"
          >
            ${escapeHtml(tagName)}
          </button>
        `;
      }).join("")}
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <select onchange="setStickyBookFilter(this.value)" class="px-2.5 py-1 rounded-lg bg-white border border-plum/15 text-xs text-plum focus:outline-none">
        <option value="all">All Books (${uniqueBooks.length})</option>
        ${uniqueBooks.map(b => `<option value="${escapeHtml(b)}" ${stickyFilterState.book === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join("")}
      </select>

      ${isViewingSelf ? `
        <select onchange="setStickyVisibilityFilter(this.value)" class="px-2.5 py-1 rounded-lg bg-white border border-plum/15 text-xs text-plum focus:outline-none">
          <option value="all" ${stickyFilterState.visibility === 'all' ? 'selected' : ''}>All (Public & Private)</option>
          <option value="public" ${stickyFilterState.visibility === 'public' ? 'selected' : ''}>🌐 Public Only</option>
          <option value="private" ${stickyFilterState.visibility === 'private' ? 'selected' : ''}>🔒 Private Only</option>
        </select>
      ` : ""}
    </div>
  `;

  let displayedNotes = accessibleNotes.filter(n => {
    if (stickyFilterState.tag !== "all" && (n.tag || "Reading Note") !== stickyFilterState.tag) return false;
    if (stickyFilterState.book !== "all" && !(n.book || "").includes(stickyFilterState.book)) return false;
    if (stickyFilterState.visibility === "public" && n.isPrivate) return false;
    if (stickyFilterState.visibility === "private" && !n.isPrivate) return false;
    return true;
  });

  if (displayedNotes.length === 0) {
    grid.innerHTML = `<p class="text-xs text-plum/60 italic col-span-full py-6 text-center">No sticky notes match the "${escapeHtml(stickyFilterState.tag)}" filter.</p>`;
    return;
  }

  grid.innerHTML = displayedNotes.map(n => {
    const colorKey = STICKY_COLORS[n.color] ? n.color : "apricot";
    const theme = STICKY_COLORS[colorKey];
    const bgClr = isDarkMode ? theme.darkBg : theme.bg;
    const borderClr = isDarkMode ? theme.darkBorder : theme.border;
    const textClr = isDarkMode ? theme.darkText : theme.text;
    const badgeBg = isDarkMode ? theme.darkBadgeBg : theme.badgeBg;
    const badgeText = isDarkMode ? theme.darkBadgeText : theme.badgeText;

    const currentUN = currentUser ? currentUser.username.trim().toLowerCase() : "";
    const noteAuthor = (n.author || "").trim().toLowerCase();
    const isViewingSelf = Boolean(currentUser && currentProfileUser && currentProfileUser.trim().toLowerCase() === currentUN);
    const isOwner = Boolean(currentUser && (noteAuthor === currentUN || (isViewingSelf && (noteAuthor === "" || noteAuthor === "clara_m"))));
    const cleanBookName = (n.book || "Dune — Frank Herbert").split("(")[0].trim();

    return `
      <div
        style="background-color: ${bgClr}; border-color: ${borderClr}; color: ${textClr};"
        class="p-4 rounded-xl border-2 shadow-sm flex flex-col justify-between relative transition hover:-translate-y-1"
      >
        <div>
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <div class="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onclick="setStickyTagFilter('${(n.tag || 'Reading Note').replace(/'/g, "\\'")}')"
                style="background-color: ${badgeBg}; color: ${badgeText};"
                class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider hover:opacity-85 transition"
              >
                ${escapeHtml(n.tag || "Reading Note")}
              </button>
              <span class="inline-flex items-center gap-1 text-[10px] font-semibold opacity-75">
                <i data-lucide="${n.isPrivate ? 'lock' : 'globe'}" class="w-3 h-3"></i>
                <span>${n.isPrivate ? "Private" : "Public"}</span>
              </span>
            </div>

            ${isOwner ? `
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  onclick="cycleStickyColor(${n.id})"
                  title="Cycle Tag & Color Theme"
                  class="p-1 rounded hover:bg-black/10 transition"
                >
                  <i data-lucide="palette" class="w-3.5 h-3.5"></i>
                </button>
                <button
                  type="button"
                  onclick="toggleStickyPrivacy(${n.id})"
                  title="Toggle Public / Private"
                  class="p-1 rounded hover:bg-black/10 transition"
                >
                  <i data-lucide="${n.isPrivate ? 'lock' : 'unlock'}" class="w-3.5 h-3.5"></i>
                </button>
                <button
                  type="button"
                  onclick="deleteStickyNote(${n.id})"
                  title="Delete Sticky Note"
                  class="p-1 rounded hover:bg-red-500/20 text-red-500 transition"
                >
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            ` : ""}
          </div>

          <p class="font-editorial text-sm leading-relaxed mb-3">"${escapeHtml(n.note)}"</p>
        </div>

        <div class="flex items-center justify-between text-[11px] font-semibold pt-2 border-t border-current/15">
          <button
            type="button"
            onclick="filterByBook('${cleanBookName.replace(/'/g, "\\'")}')"
            class="hover:underline inline-flex items-center gap-1 text-left"
          >
            <i data-lucide="book-open" class="w-3 h-3"></i>
            <span>${escapeHtml(n.book)}</span>
          </button>
          <button
            type="button"
            onclick="openProfile('${(n.author || 'clara_m').replace(/'/g, "\\'")}')"
            class="hover:underline"
          >
            @${escapeHtml(n.author)}
          </button>
        </div>
      </div>
    `;
  }).join("");

  lucide.createIcons();
}

function setStickyTagFilter(tag) {
  stickyFilterState.tag = tag;
  renderStickyNotes();
}

function setStickyBookFilter(book) {
  stickyFilterState.book = book;
  renderStickyNotes();
}

function setStickyVisibilityFilter(vis) {
  stickyFilterState.visibility = vis;
  renderStickyNotes();
}

function addStickyNotePrompt() {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  selectedStickyColor = "amber";
  const modal = document.getElementById("stickyNoteModal");
  if (modal) {
    modal.classList.remove("hidden");
    selectStickyModalColor("amber", STICKY_COLORS.amber.defaultTag);
    lucide.createIcons();
  }
}

function closeStickyNoteModal() {
  const modal = document.getElementById("stickyNoteModal");
  if (modal) modal.classList.add("hidden");
}

function selectStickyModalColor(colorKey, presetTag = null) {
  selectedStickyColor = colorKey;
  if (presetTag) {
    const tagInput = document.getElementById("stickyTagInput");
    if (tagInput) tagInput.value = presetTag;
  }
  STICKY_COLOR_KEYS.forEach(k => {
    const btn = document.getElementById(`sticky-swatch-${k}`);
    if (!btn) return;
    if (k === colorKey) {
      btn.className = "px-2.5 py-1 rounded-lg border-2 text-[11px] font-bold transition transform ring-2 ring-plum scale-105";
    } else {
      btn.className = "px-2.5 py-1 rounded-lg border-2 text-[11px] font-bold transition transform hover:scale-105 opacity-75";
    }
  });
}

function handleCreateStickyNote(event) {
  event.preventDefault();
  if (!currentUser) return;

  const book = document.getElementById("stickyBookInput").value.trim();
  const tag = document.getElementById("stickyTagInput").value.trim() || STICKY_COLORS[selectedStickyColor]?.defaultTag || "Key Quote";
  const vis = document.getElementById("stickyVisibilitySelect").value;
  const note = document.getElementById("stickyTextInput").value.trim();

  if (!book || !note) return;

  stickyNotes.unshift({
    id: Date.now(),
    book,
    tag,
    color: selectedStickyColor || "amber",
    isPrivate: vis === "private",
    note,
    author: currentUser.username
  });

  saveStickyNotesStore();
  document.getElementById("stickyBookInput").value = "";
  document.getElementById("stickyTagInput").value = "Key Quote";
  document.getElementById("stickyTextInput").value = "";
  closeStickyNoteModal();
  renderStickyNotes();
}

function cycleStickyColor(noteId) {
  const note = stickyNotes.find(n => n.id === noteId);
  if (!note || !currentUser || note.author !== currentUser.username) return;
  const idx = STICKY_COLOR_KEYS.indexOf(note.color || "amber");
  const nextKey = STICKY_COLOR_KEYS[(idx + 1) % STICKY_COLOR_KEYS.length];
  const prevDefaultTag = STICKY_COLORS[note.color]?.defaultTag;
  note.color = nextKey;
  if (!note.tag || note.tag === prevDefaultTag) {
    note.tag = STICKY_COLORS[nextKey].defaultTag;
  }
  saveStickyNotesStore();
  renderStickyNotes();
}

function toggleStickyPrivacy(noteId) {
  const note = stickyNotes.find(n => n.id === noteId);
  if (!note || !currentUser || note.author !== currentUser.username) return;
  note.isPrivate = !note.isPrivate;
  saveStickyNotesStore();
  renderStickyNotes();
}

function deleteStickyNote(noteId) {
  const note = stickyNotes.find(n => n.id === noteId);
  if (!note || !currentUser || note.author !== currentUser.username) return;
  if (!confirm("Delete this sticky note from your reading shelf?")) return;
  stickyNotes = stickyNotes.filter(n => n.id !== noteId);
  saveStickyNotesStore();
  renderStickyNotes();
}

// ==========================================
// PRIVATE MESSAGES (DIRECT MESSAGING)
// ==========================================
const BOT_AUTO_REPLY_PHRASES = [
  "That's a sharp observation! I was just annotating a passage in",
  "Completely agree. Feel free to check my public sticky notes on my profile",
  "Fascinating point! We should start a dedicated thread on the main feed comparing"
];

function getAllNormalizedDmMessages() {
  try {
    const raw = localStorage.getItem("ll_private_messages");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        privateMessagesStore = parsed;
      }
    }
  } catch (e) {}

  const flat = [];
  const seen = new Set();

  Object.values(privateMessagesStore || {}).forEach(arr => {
    if (!Array.isArray(arr)) return;
    arr.forEach(m => {
      if (!m || typeof m !== "object") return;
      const text = String(m.text ?? m.content ?? "").trim();
      if (!text) return;

      // Strip out old automated bot replies
      if (BOT_AUTO_REPLY_PHRASES.some(phrase => text.includes(phrase))) return;

      const from = String(m.from ?? m.sender ?? "").trim();
      const to = String(m.to ?? m.recipient ?? "").trim();
      if (!from || !to) return;

      // Ignore accidental self-messages or broken User # placeholders
      if (from.toLowerCase() === to.toLowerCase()) return;
      if (from.startsWith("User #") || to.startsWith("User #")) return;

      const id = Number(m.id) || 0;
      const dedupKey = `${id}|${from.toLowerCase()}|${to.toLowerCase()}|${text}`;
      if (seen.has(dedupKey)) return;
      seen.add(dedupKey);

      flat.push({
        id: id || Date.now(),
        from,
        to,
        text,
        time: m.time || m.created_at || "Just now",
        // Seed DMs to "SELF" don't inflate unread count; real DMs stay unread until recipient reads them
        read: to === "SELF" ? true : Boolean(m.read ?? m.is_read ?? false)
      });
    });
  });

  flat.sort((a, b) => (a.id || 0) - (b.id || 0));
  return flat;
}

function saveFlatDmMessages(flatList) {
  const grouped = {};
  flatList.forEach(m => {
    const key = m.to === "SELF" ? m.from : `${[m.from.toLowerCase(), m.to.toLowerCase()].sort().join("__")}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(m);
  });
  privateMessagesStore = grouped;
  savePrivateMessagesStore();
}

function getUnifiedDmThreads() {
  if (!currentUser || !currentUser.username) return {};
  const myLower = currentUser.username.trim().toLowerCase();
  const allMsgs = getAllNormalizedDmMessages();
  const threads = {};

  allMsgs.forEach(m => {
    const fromLower = m.from.toLowerCase();
    const toLower = m.to.toLowerCase();

    let partnerName = null;
    if (fromLower === myLower && toLower !== myLower && toLower !== "self") {
      partnerName = m.to;
    } else if (toLower === myLower && fromLower !== myLower) {
      partnerName = m.from;
    } else if (toLower === "self" && fromLower !== myLower) {
      partnerName = m.from;
    }

    if (!partnerName) return;
    const pLower = partnerName.trim().toLowerCase();
    if (!pLower || pLower === myLower) return;

    if (!threads[pLower]) {
      threads[pLower] = {
        partnerKey: pLower,
        displayName: memberDirectory[pLower]?.username || partnerName.trim(),
        messages: []
      };
    }
    threads[pLower].messages.push(m);
  });

  return threads;
}

function getUnreadDmCount() {
  if (!currentUser || !currentUser.username) return 0;
  const myLower = currentUser.username.trim().toLowerCase();
  const allMsgs = getAllNormalizedDmMessages();
  let count = 0;

  allMsgs.forEach(m => {
    if (m.to.toLowerCase() === myLower && m.from.toLowerCase() !== myLower && !m.read) {
      count++;
    }
  });
  return count;
}

function markPartnerMessagesRead(partnerUsername) {
  if (!currentUser || !partnerUsername) return;
  const myLower = currentUser.username.trim().toLowerCase();
  const pLower = partnerUsername.trim().toLowerCase();
  const allMsgs = getAllNormalizedDmMessages();
  let changed = false;

  allMsgs.forEach(m => {
    if (m.from.toLowerCase() === pLower && m.to.toLowerCase() === myLower && !m.read) {
      m.read = true;
      changed = true;
    }
  });

  if (changed) {
    saveFlatDmMessages(allMsgs);
  }
}

async function fetchBackendMessages() {
  if (!currentUser) return;
  try {
    const res = await fetch("/api/messages");
    if (!res.ok) return;
    const apiMsgs = await res.json();
    if (!Array.isArray(apiMsgs) || apiMsgs.length === 0) return;

    const currentFlat = getAllNormalizedDmMessages();
    const existingKeys = new Set(
      currentFlat.map(m => `${m.from.toLowerCase()}|${m.to.toLowerCase()}|${m.text}`)
    );

    let added = false;
    apiMsgs.forEach(m => {
      const from = String(m.from ?? m.sender ?? "").trim();
      const to = String(m.to ?? m.recipient ?? "").trim();
      const text = String(m.text ?? m.content ?? "").trim();
      if (!from || !to || !text) return;
      if (BOT_AUTO_REPLY_PHRASES.some(p => text.includes(p))) return;

      const key = `${from.toLowerCase()}|${to.toLowerCase()}|${text}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        currentFlat.push({
          id: Number(m.id) || Date.now(),
          from,
          to,
          text,
          time: m.time || m.created_at || "Just now",
          read: Boolean(m.read ?? m.is_read ?? false)
        });
        added = true;
      }
    });

    if (added) {
      saveFlatDmMessages(currentFlat);
      const modal = document.getElementById("messagesModal");
      if (modal && !modal.classList.contains("hidden")) {
        renderDmModal();
      }
      renderHeader();
    }
  } catch (e) {}
}

function openMessagesModal(partnerUsername = null) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const myLower = currentUser.username.trim().toLowerCase();
  const threads = getUnifiedDmThreads();

  if (partnerUsername && partnerUsername.trim().toLowerCase() !== myLower) {
    activeDmPartner = partnerUsername.trim();
    // Opened directly via "Message @user" -> mark their incoming messages read
    markPartnerMessagesRead(activeDmPartner);
  } else {
    // Opened via top header "Messages" button -> pick partner with unread messages first, or most recent
    const sortedKeys = Object.keys(threads).sort((a, b) => {
      const unreadA = threads[a].messages.filter(m => m.to.toLowerCase() === myLower && !m.read).length;
      const unreadB = threads[b].messages.filter(m => m.to.toLowerCase() === myLower && !m.read).length;
      if (unreadA !== unreadB) return unreadB - unreadA;
      const lastA = threads[a].messages[threads[a].messages.length - 1]?.id || 0;
      const lastB = threads[b].messages[threads[b].messages.length - 1]?.id || 0;
      return lastB - lastA;
    });

    if (!activeDmPartner || activeDmPartner.trim().toLowerCase() === myLower || sortedKeys.length > 0) {
      const topKey = sortedKeys[0];
      activeDmPartner = topKey ? threads[topKey].displayName : "clara_m";
    }
  }

  const modal = document.getElementById("messagesModal");
  if (!modal) return;
  modal.classList.remove("hidden");

  renderDmModal();
  renderHeader();
}

function openMessagesWithUser(username) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  openMessagesModal(username);
}

function closeMessagesModal() {
  if (currentUser && activeDmPartner) {
    markPartnerMessagesRead(activeDmPartner);
  }
  const modal = document.getElementById("messagesModal");
  if (modal) modal.classList.add("hidden");
  renderHeader();
}

function selectDmConversation(username) {
  if (!username || !currentUser) return;
  if (username.trim().toLowerCase() === currentUser.username.trim().toLowerCase()) return;

  activeDmPartner = username.trim();
  markPartnerMessagesRead(activeDmPartner);
  renderDmModal();
  renderHeader();
}

function renderDmModal() {
  const threadsList = document.getElementById("dmThreadsList");
  const headerEl = document.getElementById("dmActiveHeader");
  const messagesEl = document.getElementById("dmMessagesContainer");
  if (!threadsList || !headerEl || !messagesEl || !currentUser) return;

  const myLower = currentUser.username.trim().toLowerCase();
  const threads = getUnifiedDmThreads();

  // Never allow currentUser to be activeDmPartner
  if (!activeDmPartner || activeDmPartner.trim().toLowerCase() === myLower) {
    const firstKey = Object.keys(threads)[0];
    activeDmPartner = firstKey ? threads[firstKey].displayName : "clara_m";
  }

  const activePLower = activeDmPartner.trim().toLowerCase();
  if (!threads[activePLower]) {
    threads[activePLower] = {
      partnerKey: activePLower,
      displayName: activeDmPartner.trim(),
      messages: []
    };
  }

  // Sort sidebar partners: unread threads first, then most recent message first
  const sortedPartnerKeys = Object.keys(threads)
    .filter(k => k !== myLower)
    .sort((a, b) => {
      const unreadA = threads[a].messages.filter(m => m.to.toLowerCase() === myLower && !m.read).length;
      const unreadB = threads[b].messages.filter(m => m.to.toLowerCase() === myLower && !m.read).length;
      if (unreadA !== unreadB) return unreadB - unreadA;
      const lastA = threads[a].messages[threads[a].messages.length - 1]?.id || 0;
      const lastB = threads[b].messages[threads[b].messages.length - 1]?.id || 0;
      return lastB - lastA;
    });

  // Keep the dropdown synced with all available partners (excluding self)
  const selectEl = document.getElementById("dmMemberSelect");
  if (selectEl) {
    const allSelectUsers = Array.from(
      new Set([...sortedPartnerKeys.map(k => threads[k].displayName), ...Object.keys(memberDirectory)])
    ).filter(u => u.trim().toLowerCase() !== myLower);

    selectEl.innerHTML = allSelectUsers
      .map(u => {
        const rank = memberDirectory[u]?.rank || "Club Member";
        const isSel = u.trim().toLowerCase() === activePLower ? "selected" : "";
        return `<option value="${escapeHtml(u)}" ${isSel}>@${escapeHtml(u)} — ${escapeHtml(rank)}</option>`;
      })
      .join("");
  }

  threadsList.innerHTML = sortedPartnerKeys.map(pKey => {
    const thread = threads[pKey];
    const partner = thread.displayName;
    const cachedAvatar = localStorage.getItem(`ll_avatar_${pKey}`);
    const dirEntry = memberDirectory[partner] || memberDirectory[pKey] || {};
    const partnerAvatar =
      cachedAvatar ||
      dirEntry.avatar ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80";

    const msgs = thread.messages;
    const lastMsg = msgs[msgs.length - 1];
    const unread = msgs.filter(m => m.to.toLowerCase() === myLower && m.from.toLowerCase() === pKey && !m.read).length;
    const isActive = pKey === activePLower;

    return `
      <button
        type="button"
        onclick="selectDmConversation('${partner.replace(/'/g, "\\'")}')"
        class="w-full p-3 text-left flex items-center gap-2.5 transition ${isActive ? 'bg-apricot/65 font-semibold' : 'hover:bg-apricot/30'}"
      >
        <img src="${partnerAvatar}" alt="${escapeHtml(partner)}" class="w-9 h-9 rounded-full object-cover shrink-0" />
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-plum truncate">@${escapeHtml(partner)}</span>
            ${unread > 0 ? `<span class="w-5 h-5 flex items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-bold shrink-0">${unread}</span>` : ""}
          </div>
          <p class="text-[11px] text-plum/65 truncate">${escapeHtml(lastMsg ? lastMsg.text : `Start a chat with @${partner}`)}</p>
        </div>
      </button>
    `;
  }).join("");

  const activeThread = threads[activePLower];
  const activeDisplayName = activeThread.displayName;
  const cachedActiveAvatar = localStorage.getItem(`ll_avatar_${activePLower}`);
  const activeDir = memberDirectory[activeDisplayName] || memberDirectory[activePLower] || {};
  const activeAvatar =
    cachedActiveAvatar ||
    activeDir.avatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80";
  const activeRank = activeDir.rank || "Literary Lion";
  const activeBook = localStorage.getItem(`ll_book_${activePLower}`) || activeDir.currentBook || "Dune — Frank Herbert";

  headerEl.innerHTML = `
    <div class="flex items-center gap-2.5">
      <img src="${activeAvatar}" alt="${escapeHtml(activeDisplayName)}" class="w-8 h-8 rounded-full object-cover" />
      <div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold text-plum">@${escapeHtml(activeDisplayName)}</span>
          <span class="px-2 py-0.2 rounded bg-apricot/70 text-plum text-[10px] font-semibold">${escapeHtml(activeRank)}</span>
        </div>
        <p class="text-[10px] text-plum/60">Currently Reading: ${escapeHtml(activeBook)}</p>
      </div>
    </div>
    <button
      type="button"
      onclick="closeMessagesModal(); openProfile('${activeDisplayName.replace(/'/g, "\\'")}');"
      class="px-2.5 py-1 rounded-lg border border-plum/20 hover:bg-apricot/40 text-[11px] font-semibold text-plum transition"
    >
      View Profile
    </button>
  `;

  const activeMsgs = activeThread.messages || [];
  if (activeMsgs.length === 0) {
    messagesEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-6 text-plum/55">
        <p class="font-serif text-base text-plum mb-1">Begin correspondence with @${escapeHtml(activeDisplayName)}</p>
        <p class="text-xs">Ask about "${escapeHtml(activeBook)}" or share a book recommendation.</p>
      </div>
    `;
  } else {
    messagesEl.innerHTML = activeMsgs.map(m => {
      const isMe = m.from.toLowerCase() === myLower;
      return `
        <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
          <div class="max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${isMe ? 'bg-plum text-peach rounded-br-xs' : 'bg-apricot/60 text-plum rounded-bl-xs'}">
            ${escapeHtml(m.text)}
          </div>
          <span class="text-[10px] text-plum/45 mt-1 px-1">${isMe ? 'You' : '@' + escapeHtml(m.from)} • ${escapeHtml(m.time)}</span>
        </div>
      `;
    }).join("");
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  lucide.createIcons();
}

async function handleSendPrivateMessage(event) {
  event.preventDefault();
  if (!currentUser || !activeDmPartner) return;

  const input = document.getElementById("dmMessageInput");
  const text = input ? input.value.trim() : "";
  if (!text) return;

  const myName = currentUser.username.trim();
  const targetPartner = activeDmPartner.trim();
  if (myName.toLowerCase() === targetPartner.toLowerCase()) return;

  if (input) input.value = "";

  // Mark any incoming messages from this partner as read since we are replying
  markPartnerMessagesRead(targetPartner);

  const allMsgs = getAllNormalizedDmMessages();
  allMsgs.push({
    id: Date.now(),
    from: myName,
    to: targetPartner,
    text,
    time: "Just now",
    // Set read: false so the RECIPIENT gets the red notification ball when they view/log in!
    read: false
  });

  saveFlatDmMessages(allMsgs);
  renderDmModal();
  renderHeader();

  try {
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: targetPartner,
        recipient: targetPartner,
        text: text,
        content: text
      })
    });
  } catch (e) {}
}

// Live sync across tabs & backend polling for unread badge notifications
window.addEventListener("storage", (e) => {
  if (e.key === "ll_private_messages" && currentUser) {
    const modal = document.getElementById("messagesModal");
    if (modal && !modal.classList.contains("hidden")) {
      renderDmModal();
    }
    renderHeader();
  }
});

setInterval(() => {
  if (currentUser) {
    fetchBackendMessages();
  }
}, 4000);

// ==========================================
// OWASP AVATAR UPLOAD, CROPPER & PROFILE SAVE
// ==========================================
let currentCropperImage = null;
let cropCanvasOffset = { x: 0, y: 0, scale: 1 };
let isDragging = false;
let dragStart = { x: 0, y: 0 };

async function handleAvatarFileSelect(event) {
  if (!currentUser || currentProfileUser !== currentUser.username) {
    alert("You can only edit your own profile picture.");
    return;
  }
  const file = event.target.files[0];
  if (!file) return;

  const errBox = document.getElementById("cropModalErrorBox") || document.getElementById("avatarValidationErrorBox");
  if (errBox) errBox.classList.add("hidden");

  const check = await validateImageMagicBytes(file);
  if (!check.valid) {
    if (errBox) {
      errBox.textContent = check.error;
      errBox.classList.remove("hidden");
    } else {
      alert(check.error);
    }
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      currentCropperImage = img;
      cropCanvasOffset = { x: 0, y: 0, scale: Math.max(192 / img.width, 192 / img.height) };
      openCropModal();
      drawCropCanvas();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function openCropModal() {
  const modal = document.getElementById("cropModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  setupCropCanvasListeners();
  lucide.createIcons();
}

function closeCropModal() {
  const modal = document.getElementById("cropModal");
  if (modal) modal.classList.add("hidden");
  currentCropperImage = null;
}

function setupCropCanvasListeners() {
  const canvas = document.getElementById("cropCanvas");
  if (canvas && !canvas._initialized) {
    canvas._initialized = true;
    canvas.addEventListener("mousedown", (e) => {
      isDragging = true;
      dragStart = { x: e.clientX - cropCanvasOffset.x, y: e.clientY - cropCanvasOffset.y };
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDragging || !currentCropperImage) return;
      cropCanvasOffset.x = e.clientX - dragStart.x;
      cropCanvasOffset.y = e.clientY - dragStart.y;
      drawCropCanvas();
    });
    window.addEventListener("mouseup", () => { isDragging = false; });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      cropCanvasOffset.scale *= zoomFactor;
      drawCropCanvas();
    });
  }
}

function drawCropCanvas() {
  const canvas = document.getElementById("cropCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!currentCropperImage) return;

  ctx.save();
  ctx.translate(canvas.width / 2 + cropCanvasOffset.x, canvas.height / 2 + cropCanvasOffset.y);
  ctx.scale(cropCanvasOffset.scale, cropCanvasOffset.scale);
  ctx.drawImage(currentCropperImage, -currentCropperImage.width / 2, -currentCropperImage.height / 2);
  ctx.restore();
}

async function confirmCropAndUpload() {
  if (!currentUser || currentProfileUser !== currentUser.username) return;
  const canvas = document.getElementById("cropCanvas");
  if (!canvas) return;
  const errBox = document.getElementById("cropModalErrorBox") || document.getElementById("avatarValidationErrorBox");
  if (errBox) errBox.classList.add("hidden");

  // Export as PNG to match profile_handler.go Content-Type: image/png
  const croppedDataUrl = canvas.toDataURL("image/png");

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const formData = new FormData();
    formData.append("avatar", blob, "avatar.png");
    try {
      const res = await fetch("/api/me/avatar", { method: "POST", body: formData });
      if (!res.ok) {
        let errMsg = "Server rejected avatar upload.";
        try {
          const errData = await res.json();
          errMsg = errData.error || errData.message || errMsg;
        } catch (_) {
          const txt = await res.text();
          if (txt) errMsg = txt;
        }
        if (errBox) {
          errBox.textContent = errMsg;
          errBox.classList.remove("hidden");
        } else {
          alert(errMsg);
        }
        return;
      }

      const data = await res.json();
      const finalUrl = data.avatar_url || (data.avatar ? `/avatars/${data.avatar}` : croppedDataUrl);
      applyUpdatedAvatar(finalUrl);
      closeCropModal();

      const toast = document.getElementById("profileSaveToast");
      if (toast) {
        toast.textContent = "Avatar updated successfully!";
        toast.classList.remove("hidden");
        setTimeout(() => toast.classList.add("hidden"), 2500);
      }
    } catch (e) {
      applyUpdatedAvatar(croppedDataUrl);
      closeCropModal();
    }
  }, "image/png");
}

function applyUpdatedAvatar(newAvatarUrl) {
  if (!currentUser || currentProfileUser !== currentUser.username) return;
  const preview = document.getElementById("editAvatarPreview");
  const input = document.getElementById("editAvatarInput");
  const avatarImg = document.getElementById("profileAvatar");

  if (preview) preview.src = newAvatarUrl;
  if (input) input.value = newAvatarUrl;
  if (avatarImg) avatarImg.src = newAvatarUrl;

  currentUser.avatar = newAvatarUrl;
  // Normalize username key to lowercase for reliable persistence across sessions
  localStorage.setItem(`ll_avatar_${currentUser.username.trim().toLowerCase()}`, newAvatarUrl);
  renderHeader();
}

async function saveProfileChanges(event) {
  event.preventDefault();
  if (!currentUser || currentProfileUser !== currentUser.username) {
    alert("You can only edit your own profile.");
    return;
  }

  const avatarUrlInput = document.getElementById("editAvatarInput");
  const bookInput = document.getElementById("editBookInput");
  const bioInput = document.getElementById("editBioInput");
  const avatarErrBox = document.getElementById("avatarValidationErrorBox");

  if (avatarErrBox) avatarErrBox.classList.add("hidden");

  const avatarUrl = avatarUrlInput ? avatarUrlInput.value.trim() : "";
  const book = bookInput ? bookInput.value.trim() : "";
  const bio = bioInput ? bioInput.value.trim() : "";

  const urlCheck = await verifyImageUrlLoads(avatarUrl);
  if (!urlCheck.valid) {
    if (avatarErrBox) {
      avatarErrBox.textContent = urlCheck.error;
      avatarErrBox.classList.remove("hidden");
    } else {
      alert(urlCheck.error);
    }
    return;
  }

  applyUpdatedAvatar(avatarUrl);
  document.getElementById("profileCurrentBook").textContent = book;
  document.getElementById("profileBio").textContent = bio;

  currentUser.currentBook = book;
  currentUser.bio = bio;

  const unLower = currentUser.username.trim().toLowerCase();
  localStorage.setItem(`ll_book_${unLower}`, book);
  localStorage.setItem(`ll_bio_${unLower}`, bio);

  const toast = document.getElementById("profileSaveToast");
  if (toast) {
    toast.textContent = "Profile updated successfully!";
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  }
}

// ==========================================
// AUTHENTICATION, SESSION SYNC & BOOTSTRAP
// ==========================================
function openAuthModal(mode = "login") {
  authMode = mode;
  const errorBox = document.getElementById("authErrorBox");
  if (errorBox) errorBox.classList.add("hidden");
  document.getElementById("authModal").classList.remove("hidden");
  updateAuthModalUI();
}

function closeAuthModal() {
  document.getElementById("authModal").classList.add("hidden");
}

function toggleAuthMode() {
  authMode = authMode === "login" ? "register" : "login";
  updateAuthModalUI();
}

function updateAuthModalUI() {
  const title = document.getElementById("authModalTitle");
  const sub = document.getElementById("authModalSubtitle");
  const userGroup = document.getElementById("usernameFieldGroup");
  const submitBtn = document.getElementById("authSubmitBtn");
  const promptText = document.getElementById("authSwitchPrompt");
  const switchBtn = document.getElementById("authSwitchBtn");

  if (authMode === "register") {
    title.textContent = "Join the Literary Lions";
    sub.textContent = "Specify a unique email, username, and password to join.";
    userGroup.classList.remove("hidden");
    submitBtn.textContent = "Create Account";
    promptText.textContent = "Already a member?";
    switchBtn.textContent = "Sign In";
  } else {
    title.textContent = "Welcome Back";
    sub.textContent = "Enter your email and password to sign in.";
    userGroup.classList.add("hidden");
    submitBtn.textContent = "Sign In";
    promptText.textContent = "Don't have an account yet?";
    switchBtn.textContent = "Register";
  }
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const usernameInput = document.getElementById("authUsername").value.trim();
  const errorBox = document.getElementById("authErrorBox");
  if (errorBox) errorBox.classList.add("hidden");

  // Matches RegisterAuthRoutes in routes.go: /register and /login
  const endpoint = authMode === "register" ? "/register" : "/login";

  const formData = new URLSearchParams();
  formData.append("email", email);
  formData.append("password", password);
  if (authMode === "register") {
    formData.append("username", usernameInput);
  }

  let res;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString()
    });
  } catch (networkErr) {
    if (errorBox) {
      errorBox.textContent = "Could not reach backend server. Check that the API container is running.";
      errorBox.classList.remove("hidden");
    }
    return;
  }

  if (res.ok || res.redirected) {
    closeAuthModal();
    await syncWithBackend();
    renderHeader();
    await fetchAndRenderFeed();
  } else {
    let msg = "Authentication failed.";
    try {
      const data = await res.json();
      msg = data.error || data.message || msg;
    } catch (_) {
      const txt = await res.text();
      if (txt) msg = txt;
    }
    if (errorBox) {
      errorBox.textContent = msg;
      errorBox.classList.remove("hidden");
    }
  }
}

async function handleLogout() {
  try {
    await fetch("/logout", { method: "POST" });
  } catch (e) {}
  currentUser = null;
  myCreatedPostIds.clear();
  currentOwnerFilter = "all";
  localCreatedPosts = [];
  localStorage.removeItem("ll_created_posts");

  // Reload comments from localStorage instead of wiping them to {}
  try {
    localCommentsStore = JSON.parse(localStorage.getItem("ll_comments_store_v2") || "{}");
  } catch (e) {
    localCommentsStore = {};
  }

  showForumView();
}

function toggleDemoSession() {
  if (currentUser) {
    currentUser = null;
    currentOwnerFilter = "all";
    showForumView();
  } else {
    currentUser = {
      id: 1,
      username: "alice",
      email: "alice@example.com",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
      bio: "Resident Scholar & Go archivist."
    };
  }
  renderHeader();
  fetchAndRenderFeed();
}

async function syncWithBackend() {
  try {
    const meRes = await fetch("/api/me");
    if (meRes.ok) {
      const user = await meRes.json();
      const unLower = (user.username || "").trim().toLowerCase();

      const backendAvatar = user.avatar_url || null;

      currentUser = {
        id: user.id || user.user_id || null,
        username: user.username,
        email: user.email || "reader@literarylions.org",
        // FIX: Check localStorage first for instant persistence, then backend URL, then default
        avatar:
          localStorage.getItem(`ll_avatar_${unLower}`) ||
          backendAvatar ||
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
        bio:
          localStorage.getItem(`ll_bio_${unLower}`) ||
          "Passionate reader and member of the Literary Lions.",
        currentBook:
          localStorage.getItem(`ll_book_${unLower}`) ||
          "Dune — Frank Herbert"
      };

      if (!stickyNotes.some(n => n.author === currentUser.username)) {
        stickyNotes.unshift({
          id: Date.now(),
          book: "Echoes of Eternity — Aaron Dembski-Bowden (p. 310)",
          tag: "Personal Draft",
          color: "apricot",
          isPrivate: true,
          note: "Private reading note: Compare Sanguinius's speech at the Delphic Battlement with Hector outside the Scaean Gates in Iliad Book VI.",
          author: currentUser.username
        });
        saveStickyNotesStore();
      }

      try {
        const mineRes = await fetch("/api/posts?filter=mine&size=50");
        if (mineRes.ok) {
          const mineData = await mineRes.json();
          const mineItems = mineData.items || [];
          mineItems.forEach(p => {
            if (p && p.id) backendPostIds.add(Number(p.id));
          });
          myCreatedPostIds = new Set(mineItems.map(p => p.id));
          if (!currentUser.id && mineItems.length > 0) {
            currentUser.id = mineItems[0].user_id;
          }
        }
      } catch (e) {}
    } else {
      currentUser = null;
      myCreatedPostIds.clear();
    }
  } catch (e) {
    currentUser = null;
    myCreatedPostIds.clear();
  }
}

function renderHeader() {
  const actionsEl = document.getElementById("headerActions");
  const guestBanner = document.getElementById("guestBanner");
  const guestCard = document.getElementById("guestCalloutCard");
  const memberFiltersBox = document.getElementById("memberFiltersBox");
  const screenIndicator = document.getElementById("screenIndicator");
  if (!actionsEl) return;

  const darkModeBtnHtml = `
    <button
      type="button"
      onclick="toggleDarkMode()"
      title="${isDarkMode ? 'Switch to Warm Parchment Light Mode' : 'Switch to Midnight Archive Dark Mode'}"
      class="px-2.5 py-2 rounded-md bg-apricot/60 hover:bg-apricot text-plum text-xs font-semibold flex items-center gap-1.5 transition"
    >
      <i data-lucide="${isDarkMode ? 'sun' : 'moon'}" class="w-3.5 h-3.5"></i>
      <span class="hidden md:inline">${isDarkMode ? 'Light' : 'Dark'}</span>
    </button>
  `;

  if (!currentUser) {
    if (screenIndicator) screenIndicator.textContent = "SCREEN 1: PUBLIC FORUM HOME (GUEST)";
    if (guestBanner) guestBanner.classList.remove("hidden");
    if (guestCard) guestCard.classList.remove("hidden");
    if (memberFiltersBox) memberFiltersBox.classList.add("hidden");

    actionsEl.innerHTML = `
      ${darkModeBtnHtml}
      <button onclick="openAuthModal('login')" class="px-3.5 py-2 text-xs font-semibold text-plum hover:text-plum/70 transition">
        Sign In
      </button>
      <button onclick="openAuthModal('register')" class="px-4 py-2 rounded-md bg-apricot hover:bg-apricot/80 text-plum text-xs font-semibold transition shadow-sm">
        Register
      </button>
    `;
  } else {
    if (screenIndicator) screenIndicator.textContent = "SCREEN 2: LOGGED IN MEMBER VIEW";
    if (guestBanner) guestBanner.classList.add("hidden");
    if (guestCard) guestCard.classList.add("hidden");
    if (memberFiltersBox) memberFiltersBox.classList.remove("hidden");

    const unreadCount = getUnreadDmCount();

    actionsEl.innerHTML = `
      ${darkModeBtnHtml}
      <button onclick="openNewPostModal()" class="px-3.5 py-2 rounded-md bg-plum text-peach hover:bg-plum/90 text-xs font-semibold flex items-center gap-1.5 transition">
        <i data-lucide="plus" class="w-3.5 h-3.5"></i>
        <span>New Discussion</span>
      </button>

      <button onclick="openMessagesModal()" title="Private Messages" class="relative px-3 py-2 rounded-md bg-apricot/70 hover:bg-apricot text-plum text-xs font-semibold flex items-center gap-1.5 transition">
              <i data-lucide="mail" class="w-3.5 h-3.5"></i>
              <span class="hidden sm:inline">Messages</span>
              ${unreadCount > 0 ? `<span class="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-bold shadow-xs">${unreadCount}</span>` : ""}
            </button>

      <button onclick="openProfile('${currentUser.username}')" class="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-apricot/70 hover:bg-apricot text-plum text-xs font-semibold transition">
        <img src="${currentUser.avatar}" alt="${escapeHtml(currentUser.username)}" class="w-6 h-6 rounded-full object-cover" />
        <span>${escapeHtml(currentUser.username)}</span>
      </button>
      <button onclick="handleLogout()" title="Sign Out" class="p-2 text-plum/60 hover:text-plum transition">
        <i data-lucide="log-out" class="w-4 h-4"></i>
      </button>
    `;
    updateMemberFilterStyles();
  }
  lucide.createIcons();
}

document.addEventListener("DOMContentLoaded", async () => {
  injectDynamicStylesAndTheme();
  applyDarkModeState();
  injectDynamicModalsAndHooks();
  await syncWithBackend();
  renderHeader();
  renderCategories();
  injectAdvancedSearchUI();
  await fetchAndRenderFeed();
  lucide.createIcons();
});
