// ==========================================
// PART 5: COMMENTS, THREADS, NEWLINES & AUTHOR BADGES
// ==========================================
async function toggleComments(postId, forceOpen = false) {
  const box = document.getElementById(`commentsBox-${postId}`);
  const card = document.getElementById(`post-card-${postId}`);
  const toggleBtn = document.getElementById(`comment-toggle-btn-${postId}`);
  if (!box) return;

  const isCurrentlyHidden = box.classList.contains("hidden");
  const shouldOpen = forceOpen ? true : isCurrentlyHidden;

  if (shouldOpen) {
    expandedPostIds.add(postId);
    box.classList.remove("hidden");
    box.classList.add("comments-drawer-open");
    if (card) card.classList.add("post-expanded");
    if (toggleBtn) {
      toggleBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition bg-plum text-peach shadow-xs";
    }
    await loadCommentsForPost(postId);
  } else {
    expandedPostIds.delete(postId);
    if (card) card.classList.remove("post-expanded");
    if (toggleBtn) {
      toggleBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition text-plum/70 hover:text-plum hover:bg-apricot/40";
    }
    box.animate([
      { opacity: 1, transform: "translateY(0) scale(1)" },
      { opacity: 0, transform: "translateY(-6px) scale(0.99)" }
    ], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).onfinish = () => {
      box.classList.add("hidden");
      box.classList.remove("comments-drawer-open");
    };
  }
}

async function loadCommentsForPost(postId) {
  const box = document.getElementById(`commentsBox-${postId}`);
  const parentPost = posts.find(p => p.id === postId) || {};
  const postAuthorName = parentPost.username || `User #${parentPost.user_id || 1}`;
  const postAuthorAvatar = parentPost.avatar_url || memberDirectory[postAuthorName]?.avatar || (currentUser && parentPost.user_id === currentUser.id ? currentUser.avatar : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80");

  if (!localCommentsStore[postId]) {
    localCommentsStore[postId] = [];
  }

  if (isRealBackendPost(postId)) {
    try {
      let apiComments = [];
      const commentsRes = await fetch(`/api/posts/${postId}/comments`);
      if (commentsRes.ok) {
        const cData = await commentsRes.json();
        apiComments = Array.isArray(cData) ? cData : (cData.items || cData.comments || []);
        apiComments.forEach(c => {
          if (c && c.id) backendCommentIds.add(Number(c.id));
        });
      }

      if (apiComments.length > 0) {
        const existingIds = new Set(apiComments.map(c => c.id));
        localCommentsStore[postId].forEach(localC => {
          if (!existingIds.has(localC.id)) {
            apiComments.push(localC);
          } else {
            const target = apiComments.find(ac => ac.id === localC.id);
            if (target && localC.replies && localC.replies.length > 0) {
              target.replies = localC.replies;
            }
            if (target && localC.isLiked !== undefined) target.isLiked = localC.isLiked;
            if (target && localC.isDisliked !== undefined) target.isDisliked = localC.isDisliked;
            if (target && localC.author_liked !== undefined) target.author_liked = localC.author_liked;
            if (target && localC.author_disliked !== undefined) target.author_disliked = localC.author_disliked;
            if (target && localC.like_count !== undefined) target.like_count = localC.like_count;
            if (target && localC.dislike_count !== undefined) target.dislike_count = localC.dislike_count;
          }
        });
        localCommentsStore[postId] = apiComments;
      }
    } catch (e) {}
  }

  if (!document.getElementById(`commentFilterBar-${postId}`)) {
    box.innerHTML = `
      <div id="commentFilterBar-${postId}" class="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-plum/10 text-[11px]">
        <span class="font-semibold text-plum/70">Sort Comments:</span>
        <div class="flex flex-wrap items-center gap-1">
          <button onclick="setCommentSort(${postId}, 'newest')" id="csort-${postId}-newest" class="px-2.5 py-1 rounded-md font-semibold bg-apricot text-plum transition">Newest</button>
          <button onclick="setCommentSort(${postId}, 'oldest')" id="csort-${postId}-oldest" class="px-2.5 py-1 rounded-md font-medium text-plum/70 hover:bg-apricot/40 transition">Oldest</button>
          <button onclick="setCommentSort(${postId}, 'most_liked')" id="csort-${postId}-most_liked" class="px-2.5 py-1 rounded-md font-medium text-plum/70 hover:bg-apricot/40 transition">Most Liked</button>
          <button onclick="setCommentSort(${postId}, 'liked_by_author')" id="csort-${postId}-liked_by_author" class="px-2.5 py-1 rounded-md font-medium text-plum/70 hover:bg-apricot/40 transition">Liked by Author</button>
          <button onclick="setCommentSort(${postId}, 'most_replies')" id="csort-${postId}-most_replies" class="px-2.5 py-1 rounded-md font-medium text-plum/70 hover:bg-apricot/40 transition">Most Replies</button>
        </div>
      </div>

      <div id="commentList-${postId}" class="space-y-3"></div>

      <form onsubmit="handleReply(event, ${postId})" class="flex gap-2 pt-2">
        <input
          type="text"
          id="replyInput-${postId}"
          placeholder="${currentUser ? 'Write a comment...' : 'Sign in to comment...'}"
          class="flex-1 px-3 py-2 rounded-lg bg-white/80 border border-plum/15 text-xs text-plum focus:outline-none"
        />
        <button type="submit" class="px-4 py-2 rounded-lg bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition">
          Reply
        </button>
      </form>
    `;
  }

  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatar, postAuthorName);
}

function setCommentSort(postId, sortType) {
  activeCommentSort = sortType;
  ["newest", "oldest", "most_liked", "liked_by_author", "most_replies"].forEach(t => {
    const btn = document.getElementById(`csort-${postId}-${t}`);
    if (!btn) return;
    if (t === sortType) {
      btn.className = "px-2.5 py-1 rounded-md font-semibold bg-apricot text-plum transition";
    } else {
      btn.className = "px-2.5 py-1 rounded-md font-medium text-plum/70 hover:bg-apricot/40 transition";
    }
  });
  loadCommentsForPost(postId);
}

function renderSortedAndNestedComments(postId, comments, postAuthorAvatar, postAuthorName) {
  const listEl = document.getElementById(`commentList-${postId}`);
  if (!listEl) return;

  if (!comments || comments.length === 0) {
    listEl.innerHTML = `<p class="text-xs text-plum/60 italic">No comments yet. Start the conversation!</p>`;
    return;
  }

  const commentMap = {};
  const rootComments = [];

  comments.forEach(c => {
    c.replies = c.replies || [];
    c.like_count = c.like_count || 0;
    c.dislike_count = c.dislike_count || 0;
    commentMap[c.id] = c;
  });

  comments.forEach(c => {
    if (c.parent_id && commentMap[c.parent_id]) {
      if (!commentMap[c.parent_id].replies.some(r => r.id === c.id)) {
        commentMap[c.parent_id].replies.push(c);
      }
    } else {
      rootComments.push(c);
    }
  });

  const sorted = [...rootComments].sort((a, b) => {
    if (activeCommentSort === "newest") return (b.id || 0) - (a.id || 0);
    if (activeCommentSort === "oldest") return (a.id || 0) - (b.id || 0);
    if (activeCommentSort === "most_liked") return b.like_count - a.like_count;
    if (activeCommentSort === "liked_by_author") {
      const aAuth = a.author_liked ? 1 : 0;
      const bAuth = b.author_liked ? 1 : 0;
      return bAuth - aAuth;
    }
    if (activeCommentSort === "most_replies") return (b.replies.length) - (a.replies.length);
    return 0;
  });

  listEl.innerHTML = sorted.map((c, idx) => renderCommentTreeHTML(c, postId, postAuthorAvatar, postAuthorName, 0, idx)).join("");
  lucide.createIcons();
}

function renderCommentTreeHTML(c, postId, postAuthorAvatar, postAuthorName, depth = 0, idx = 0) {
  const commentId = c.id || Math.floor(Math.random() * 100000);
  const commenterName = c.username || (currentUser && c.user_id === currentUser.id ? currentUser.username : `User #${c.user_id || 1}`);
  const createdAt = c.created_at || "Just now";
  const indentClass = depth > 0 ? `ml-4 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-plum/15 mt-2.5` : "";
  const canDeleteComment = Boolean(currentUser && (c.username === currentUser.username || c.user_id === currentUser.id));
  const staggerDelay = Math.min(idx * 45, 220);

  const isLiked = Boolean(c.isLiked || c.user_liked);
  const isDisliked = Boolean(c.isDisliked || c.user_disliked);
  const authorLiked = Boolean(c.author_liked);
  const authorDisliked = Boolean(c.author_disliked);

  let cardStyle = `animation-delay: ${staggerDelay}ms;`;
  let btnStyle = '';
  let dislikeBtnStyle = '';
  let svgFill = 'fill: transparent; stroke: currentColor;';
  let dislikeSvgFill = 'fill: transparent; stroke: currentColor;';
  let badgeHtml = '';
  let authorTextClr = '';
  let dateTextClr = '';
  let bodyTextClr = '';
  let replyBtnClass = 'text-plum/70 hover:text-plum';

  if (isLiked) {
    btnStyle = 'background-color: #10b981; color: #ffffff; border-color: #059669;';
    svgFill = 'fill: rgba(255, 255, 255, 0.35); stroke: #ffffff;';
  }
  if (isDisliked) {
    dislikeBtnStyle = 'background-color: #f43f5e; color: #ffffff; border-color: #e11d48;';
    dislikeSvgFill = 'fill: rgba(255, 255, 255, 0.35); stroke: #ffffff;';
  }

  // Only show the Cosmic/Hell "Liked/Disliked by Author" theme when the post's author reacted!
  if (authorLiked) {
    cardStyle += 'background: linear-gradient(135deg, #0f0722 0%, #1e1145 45%, #3b1054 80%, #172a5a 100%) !important; border-color: rgba(168, 85, 247, 0.5) !important; box-shadow: 0 4px 20px -2px rgba(139, 92, 246, 0.4), inset 0 0 15px rgba(236, 72, 153, 0.18) !important;';
    authorTextClr = 'color: #e9d5ff !important;';
    dateTextClr = 'color: #c084fc !important;';
    bodyTextClr = 'color: #ffffff !important;';
    replyBtnClass = 'text-purple-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md';
    badgeHtml = `
      <div class="inline-flex items-center gap-1.5 pl-1.5 ml-1 border-l border-white/30">
        <img src="${postAuthorAvatar}" alt="${escapeHtml(postAuthorName)}" title="Liked by Author (${escapeHtml(postAuthorName)})" class="w-4 h-4 rounded-full object-cover ring-1 ring-white" />
        <span class="text-[10px] tracking-wide uppercase font-bold text-white">Liked by Author</span>
      </div>
    `;
  } else if (authorDisliked) {
    cardStyle += 'background: linear-gradient(135deg, #1a0505 0%, #3f100a 45%, #6e1a0f 80%, #290808 100%) !important; border-color: rgba(239, 68, 68, 0.6) !important; box-shadow: 0 4px 20px -2px rgba(239, 68, 68, 0.4), inset 0 0 15px rgba(249, 115, 22, 0.25) !important;';
    authorTextClr = 'color: #fca5a5 !important;';
    dateTextClr = 'color: #fdba74 !important;';
    bodyTextClr = 'color: #fff7ed !important;';
    replyBtnClass = 'text-amber-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md';
    badgeHtml = `
      <div class="inline-flex items-center gap-1.5 pl-1.5 ml-1 border-l border-white/30">
        <img src="${postAuthorAvatar}" alt="${escapeHtml(postAuthorName)}" title="Disliked by Author (${escapeHtml(postAuthorName)})" class="w-4 h-4 rounded-full object-cover ring-1 ring-amber-300" />
        <span class="text-[10px] tracking-wide uppercase font-bold text-amber-200">Disliked by Author</span>
      </div>
    `;
  }

  return `
    <div id="comment-card-${commentId}" data-liked="${isLiked}" data-disliked="${isDisliked}" style="${cardStyle}" class="comment-cascade-item p-3.5 rounded-xl bg-white/70 border border-plum/10 transition-all duration-300 ${indentClass}">
      <div class="flex items-center justify-between mb-1.5">
        <button onclick="openProfile('${commenterName.replace(/'/g, "\\'")}')" id="comment-author-${commentId}" style="${authorTextClr}" class="text-xs font-bold text-plum hover:underline transition-colors">${escapeHtml(commenterName)}</button>
        <span id="comment-date-${commentId}" style="${dateTextClr}" class="text-[11px] text-plum/50 transition-colors">• ${escapeHtml(createdAt)}</span>
      </div>

      <p class="comment-body-content font-editorial text-xs text-plum/85 mb-3 transition-colors" style="${bodyTextClr}">${formatMultilineText(c.content)}</p>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex items-center gap-2">
          <button
            onclick="handleCommentLike(${commentId}, ${postId}, '${postAuthorAvatar}')"
            id="comment-like-btn-${commentId}"
            style="${btnStyle}"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-stone/40 text-plum/80 border border-plum/15 hover:border-plum/40 transition-all duration-300"
          >
            <svg style="${svgFill}" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/></svg>
            <span id="comment-likes-count-${commentId}">${c.like_count || 0}</span>
          </button>

          <button
            onclick="handleCommentDislike(${commentId}, ${postId}, '${postAuthorAvatar}')"
            id="comment-dislike-btn-${commentId}"
            style="${dislikeBtnStyle}"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-stone/40 text-plum/80 border border-plum/15 hover:border-plum/40 transition-all duration-300"
          >
            <svg style="${dislikeSvgFill}" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.737 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"/></svg>
            <span id="comment-dislikes-count-${commentId}">${c.dislike_count || 0}</span>
          </button>

          ${badgeHtml}

          <button onclick="toggleReplyBox(${commentId})" title="Reply" class="inline-flex items-center justify-center p-1.5 rounded-full transition ${replyBtnClass} ml-1">
            <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
          </button>

          ${canDeleteComment ? `
            <button onclick="handleDeleteComment(${postId}, ${commentId})" title="Delete Your Comment" class="inline-flex items-center justify-center p-1.5 rounded-full transition text-plum/50 hover:text-red-600 hover:bg-red-500/10 ml-0.5">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          ` : ""}
        </div>
      </div>

      <div id="replyBox-${commentId}" class="hidden mt-3 pt-3 border-t border-plum/10">
        <form onsubmit="handleNestedReply(event, ${postId}, ${commentId})" class="flex gap-2">
          <input
            type="text"
            id="nestedReplyInput-${commentId}"
            placeholder="Reply to ${escapeHtml(commenterName)}..."
            class="flex-1 px-3 py-1.5 rounded-lg bg-white border border-plum/15 text-xs text-plum focus:outline-none"
          />
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-plum text-peach text-[11px] font-semibold hover:bg-plum/90 transition">
            Send
          </button>
        </form>
      </div>

      ${c.replies && c.replies.length > 0 ? `
        <div class="space-y-2.5 mt-2.5">
          ${c.replies.map((child, cIdx) => renderCommentTreeHTML(child, postId, postAuthorAvatar, postAuthorName, depth + 1, cIdx)).join("")}
        </div>
      ` : ""}
    </div>
  `;
}

function toggleReplyBox(commentId) {
  const box = document.getElementById(`replyBox-${commentId}`);
  if (box) box.classList.toggle("hidden");
}

async function handleCommentLike(commentId, postId, authorAvatar) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const commentObj = findCommentInStore(postId, commentId);
  if (!commentObj) return;

  const parentPost = posts.find(p => p.id === postId) || {};
  const isPostAuthor = Boolean(currentUser && (parentPost.user_id === currentUser.id || parentPost.username === currentUser.username));

  if (commentObj.isLiked) {
    commentObj.isLiked = false;
    commentObj.like_count = Math.max(0, (commentObj.like_count || 1) - 1);
    if (isPostAuthor) commentObj.author_liked = false;
  } else {
    commentObj.isLiked = true;
    commentObj.like_count = (commentObj.like_count || 0) + 1;
    if (isPostAuthor) commentObj.author_liked = true;
    if (commentObj.isDisliked) {
      commentObj.isDisliked = false;
      commentObj.dislike_count = Math.max(0, (commentObj.dislike_count || 1) - 1);
      if (isPostAuthor) commentObj.author_disliked = false;
    }
  }
  saveCommentsStore();

  const postAuthorAvatarUrl = parentPost.avatar_url || currentUser.avatar;
  const postAuthorName = parentPost.username || currentUser.username;
  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatarUrl, postAuthorName);

  // Matches routes.go: /api/comments/{id}/reaction (singular)
  if (isRealBackendComment(commentId)) {
    try {
      if (!commentObj.isLiked && !commentObj.isDisliked) {
        await fetch(`/api/comments/${commentId}/reaction`, { method: "DELETE" });
      } else {
        await fetch(`/api/comments/${commentId}/reaction`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_like: true })
        });
      }
    } catch (e) {}
  }
}

async function handleCommentDislike(commentId, postId, authorAvatar) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const commentObj = findCommentInStore(postId, commentId);
  if (!commentObj) return;

  const parentPost = posts.find(p => p.id === postId) || {};
  const isPostAuthor = Boolean(currentUser && (parentPost.user_id === currentUser.id || parentPost.username === currentUser.username));

  if (commentObj.isDisliked) {
    commentObj.isDisliked = false;
    commentObj.dislike_count = Math.max(0, (commentObj.dislike_count || 1) - 1);
    if (isPostAuthor) commentObj.author_disliked = false;
  } else {
    commentObj.isDisliked = true;
    commentObj.dislike_count = (commentObj.dislike_count || 0) + 1;
    if (isPostAuthor) commentObj.author_disliked = true;
    if (commentObj.isLiked) {
      commentObj.isLiked = false;
      commentObj.like_count = Math.max(0, (commentObj.like_count || 1) - 1);
      if (isPostAuthor) commentObj.author_liked = false;
    }
  }
  saveCommentsStore();

  const postAuthorAvatarUrl = parentPost.avatar_url || currentUser.avatar;
  const postAuthorName = parentPost.username || currentUser.username;
  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatarUrl, postAuthorName);

  // Matches routes.go: /api/comments/{id}/reaction (singular)
  if (isRealBackendComment(commentId)) {
    try {
      if (!commentObj.isDisliked && !commentObj.isLiked) {
        await fetch(`/api/comments/${commentId}/reaction`, { method: "DELETE" });
      } else {
        await fetch(`/api/comments/${commentId}/reaction`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_like: false })
        });
      }
    } catch (e) {}
  }
}

async function handleDeleteComment(postId, commentId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const target = findCommentInStore(postId, commentId);
  if (!target || (target.username !== currentUser.username && target.user_id !== currentUser.id)) return;

  if (!confirm("Are you sure you want to delete this comment?")) return;

  const commentsList = localCommentsStore[postId] || [];
  localCommentsStore[postId] = removeCommentRecursive(commentsList, commentId);
  saveCommentsStore();

  const parentPost = posts.find(p => p.id === postId);
  if (parentPost) {
    parentPost.comment_count = Math.max(0, (parentPost.comment_count || 1) - 1);
  }

  const label = document.getElementById(`comments-count-label-${postId}`);
  if (label && parentPost) {
    label.textContent = `${parentPost.comment_count} comments`;
  }

  const postAuthorAvatarUrl = parentPost?.avatar_url || currentUser.avatar;
  const postAuthorName = parentPost?.username || currentUser.username;
  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatarUrl, postAuthorName);

  if (isRealBackendComment(commentId)) {
    try {
      await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
    } catch (e) {}
  }
}

function removeCommentRecursive(comments, targetId) {
  return comments.filter(c => {
    if (c.id === targetId) return false;
    if (c.replies && c.replies.length > 0) {
      c.replies = removeCommentRecursive(c.replies, targetId);
    }
    return true;
  });
}

function findCommentInStore(postId, commentId) {
  const list = localCommentsStore[postId] || [];
  const search = (items) => {
    for (const item of items) {
      if (item.id === commentId) return item;
      if (item.replies && item.replies.length > 0) {
        const found = search(item.replies);
        if (found) return found;
      }
    }
    return null;
  };
  return search(list);
}

async function handleReply(event, postId) {
  event.preventDefault();
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const input = document.getElementById(`replyInput-${postId}`);
  const text = input.value.replace(/\r\n/g, "\n").trim();
  if (!text) return;

  input.value = "";

  if (isRealBackendPost(postId)) {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text })
      });
      if (res.ok) {
        const created = await res.json();
        created.username = currentUser.username;
        created.like_count = 0;
        created.dislike_count = 0;
        created.replies = [];
        if (created && created.id) backendCommentIds.add(Number(created.id));
        if (!localCommentsStore[postId]) localCommentsStore[postId] = [];
        localCommentsStore[postId].unshift(created);
        saveCommentsStore();

        const parentPost = posts.find(p => p.id === postId);
        if (parentPost) parentPost.comment_count = (parentPost.comment_count || 0) + 1;
        const label = document.getElementById(`comments-count-label-${postId}`);
        if (label && parentPost) label.textContent = `${parentPost.comment_count} comments`;

        renderSortedAndNestedComments(postId, localCommentsStore[postId], parentPost?.avatar_url || currentUser.avatar, parentPost?.username || currentUser.username);
        return;
      }
    } catch (e) {}
  }

  const newComment = {
    id: Date.now(),
    post_id: postId,
    user_id: currentUser.id,
    username: currentUser.username,
    content: text,
    created_at: "Just now",
    like_count: 0,
    dislike_count: 0,
    parent_id: null,
    replies: []
  };
  if (!localCommentsStore[postId]) localCommentsStore[postId] = [];
  localCommentsStore[postId].unshift(newComment);
  saveCommentsStore();

  const parentPost = posts.find(p => p.id === postId);
  if (parentPost) {
    parentPost.comment_count = (parentPost.comment_count || 0) + 1;
  }

  const label = document.getElementById(`comments-count-label-${postId}`);
  if (label && parentPost) {
    label.textContent = `${parentPost.comment_count} comments`;
  }

  const postAuthorAvatarUrl = parentPost?.avatar_url || currentUser.avatar;
  const postAuthorName = parentPost?.username || currentUser.username;
  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatarUrl, postAuthorName);
}

async function handleNestedReply(event, postId, parentCommentId) {
  event.preventDefault();
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const input = document.getElementById(`nestedReplyInput-${parentCommentId}`);
  const text = input.value.replace(/\r\n/g, "\n").trim();
  if (!text) return;

  const newNestedComment = {
    id: Date.now(),
    post_id: postId,
    user_id: currentUser.id,
    username: currentUser.username,
    content: text,
    created_at: "Just now",
    like_count: 0,
    dislike_count: 0,
    parent_id: parentCommentId,
    replies: []
  };

  const parentComment = findCommentInStore(postId, parentCommentId);
  if (parentComment) {
    parentComment.replies = parentComment.replies || [];
    parentComment.replies.push(newNestedComment);
  } else {
    if (!localCommentsStore[postId]) localCommentsStore[postId] = [];
    localCommentsStore[postId].push(newNestedComment);
  }
  saveCommentsStore();

  const parentPost = posts.find(p => p.id === postId);
  if (parentPost) {
    parentPost.comment_count = (parentPost.comment_count || 0) + 1;
  }

  const label = document.getElementById(`comments-count-label-${postId}`);
  if (label && parentPost) {
    label.textContent = `${parentPost.comment_count} comments`;
  }

  input.value = "";
  toggleReplyBox(parentCommentId);

  const postAuthorAvatarUrl = parentPost?.avatar_url || currentUser.avatar;
  const postAuthorName = parentPost?.username || currentUser.username;

  renderSortedAndNestedComments(postId, localCommentsStore[postId], postAuthorAvatarUrl, postAuthorName);

  if (isRealBackendPost(postId)) {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text })
      });
      if (res.ok) {
        const created = await res.json();
        if (created && created.id) backendCommentIds.add(Number(created.id));
      }
    } catch (e) {}
  }
}
