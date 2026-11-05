let isDarkMode = localStorage.getItem("ll_dark_mode") === "true";
let currentCategory = "All Literature";
let currentCategoryId = 0;
let currentOwnerFilter = "all"; // 'all' | 'created' | 'liked' | 'genevive'
let currentSort = "created_at"; // 'created_at' | 'like_count' | 'comment_count'
let currentOrder = "desc";      // 'desc' | 'asc'
let searchQuery = "";
let activeBookSpotlight = null;
let expandedPostIds = new Set();

let advancedSearchState = {
  open: false,
  scope: "all", // 'all' | 'title' | 'content' | 'book' | 'author'
  minLikes: 0,
  minComments: 0,
  author: ""
};

let stickyFilterState = {
  tag: "all",
  book: "all",
  visibility: "all" // 'all' | 'public' | 'private'
};

let authMode = "login";
let currentProfileUser = "clara_m";
let activeCommentSort = "newest";
let editingPostId = null;
let selectedStickyColor = "amber";
let activeDmPartner = "clara_m";

let currentUser = null;
let posts = [];
let myCreatedPostIds = new Set();

// from the G docs: Track real backend IDs so seeded/local posts never trigger 404s on like/dislike
let backendPostIds = new Set();
let backendCommentIds = new Set();

let deletedPostIds = new Set(JSON.parse(localStorage.getItem("ll_deleted_posts") || "[]"));
let editedPostsStore = JSON.parse(localStorage.getItem("ll_edited_posts") || "{}");
let localCommentsStore = JSON.parse(localStorage.getItem("ll_comments_store_v2") || "{}");
let localPostLikesStore = JSON.parse(localStorage.getItem("ll_post_likes") || "{}");
let localCreatedPosts = [];
let localPostBookStore = JSON.parse(localStorage.getItem("ll_post_books") || "{}");
let externalBookCache = JSON.parse(localStorage.getItem("ll_book_meta_cache") || "{}");

// Initialize default comments seed if not yet in storage
Object.keys(DEFAULT_COMMENTS_SEED).forEach(postId => {
  if (!localCommentsStore[postId]) {
    localCommentsStore[postId] = DEFAULT_COMMENTS_SEED[postId];
  }
});

let stickyNotes = JSON.parse(localStorage.getItem("ll_sticky_notes_v2") || "null") || DEFAULT_STICKY_NOTES;
let privateMessagesStore = JSON.parse(localStorage.getItem("ll_private_messages") || "null") || DEFAULT_DMS;

// ==========================================
// LOCALSTORAGE SYNC HELPERS
// ==========================================
function saveStickyNotesStore() {
  localStorage.setItem("ll_sticky_notes_v2", JSON.stringify(stickyNotes));
}

function saveCommentsStore() {
  localStorage.setItem("ll_comments_store_v2", JSON.stringify(localCommentsStore));
}

function savePostLikesStore() {
  localStorage.setItem("ll_post_likes", JSON.stringify(localPostLikesStore));
}

function savePrivateMessagesStore() {
  localStorage.setItem("ll_private_messages", JSON.stringify(privateMessagesStore));
}

function getUnreadDmCount() {
  if (!currentUser) return 0;
  let count = 0;
  const currentUN = currentUser.username.trim().toLowerCase();
  Object.values(privateMessagesStore).forEach(thread => {
    thread.forEach(msg => {
      const msgFrom = (msg.from || "").trim().toLowerCase();
      if (msgFrom !== currentUN && msgFrom !== "self" && !msg.read) {
        count++;
      }
    });
  });
  return count;
}

// ==========================================
// BACKEND ID & OWNERSHIP CHECKS (PREVENTS 404s)
// ==========================================
function isRealBackendPost(postId) {
  const numericId = Number(postId);
  if (backendPostIds.has(numericId)) return true;
  // Seeded posts are 1001..1050 and local fallback posts use Date.now() (> 1000000000)
  return numericId > 0 && numericId < 1000;
}

function isRealBackendComment(commentId) {
  const numericId = Number(commentId);
  if (backendCommentIds.has(numericId)) return true;
  return numericId > 0 && numericId < 9000;
}

function isPostOwnedByCurrentUser(post) {
  if (!currentUser || !post) return false;
  return (
    (post.user_id === currentUser.id && post.id < 1000) ||
    myCreatedPostIds.has(post.id) ||
    post.username === currentUser.username
  );
}

function enrichPostObject(p) {
  if (editedPostsStore[p.id]) {
    p.title = editedPostsStore[p.id].title ?? p.title;
    p.content = editedPostsStore[p.id].content ?? p.content;
    p.book_referenced = editedPostsStore[p.id].book_referenced ?? p.book_referenced;
    p.category_ids = editedPostsStore[p.id].category_ids ?? p.category_ids;
    p.is_edited = true;
  }

  // Resolve author username & avatar with localStorage precedence
  const authorUN = (p.username || "").trim().toLowerCase();
  const cachedAvatar = authorUN ? localStorage.getItem(`ll_avatar_${authorUN}`) : null;

  if (cachedAvatar) {
    p.avatar_url = cachedAvatar;
  } else if (p.username && memberDirectory[p.username]) {
    p.avatar_url = memberDirectory[p.username].avatar;
  } else if (currentUser && ((p.user_id === currentUser.id && p.id < 1000) || myCreatedPostIds.has(p.id) || p.username === currentUser.username)) {
    p.username = currentUser.username;
    p.avatar_url = currentUser.avatar;
  }

  if (localPostBookStore[p.id]) {
    p.book_referenced = localPostBookStore[p.id];
  }
  if (localPostLikesStore[p.id]) {
    p.like_count = localPostLikesStore[p.id].like_count;
    p.dislikes = localPostLikesStore[p.id].dislikes;
    p.user_liked = localPostLikesStore[p.id].user_liked;
    p.user_disliked = localPostLikesStore[p.id].user_disliked;
  }
  const stored = localCommentsStore[p.id];
  if (stored && stored.length > 0) {
    let count = stored.length;
    stored.forEach(c => { if (c.replies) count += c.replies.length; });
    p.comment_count = Math.max(p.comment_count || 0, count);
  }
  return p;
}

// ==========================================
// MULTILINE TEXT & HTML ESCAPING HELPERS
// ==========================================
function escapeHtml(raw) {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMultilineText(raw) {
  // Escapes HTML safely and converts \r\n or \n into <br> so newlines always work
  return escapeHtml(raw).replace(/\r?\n/g, "<br>");
}

// ==========================================
// OWASP FILE UPLOAD & AVATAR URL VALIDATORS
// ==========================================
async function validateImageMagicBytes(file) {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  const maxBytes = 3 * 1024 * 1024; // Matches maxAvatarRequestBytes (3MB) in profile_handler.go
  if (file.size > maxBytes) {
    return { valid: false, error: "File exceeds the 3MB maximum size limit." };
  }

  const allowedMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (!allowedMimeTypes.includes(file.type)) {
    return { valid: false, error: "Invalid MIME type. Only PNG, JPG, GIF, or WebP images are allowed." };
  }

  try {
    const buffer = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 4) {
      return { valid: false, error: "File is empty or corrupted." };
    }

    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
    const isJpeg = bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF;
    const isGif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;

    if (!isPng && !isJpeg && !isGif && !isWebp) {
      return {
        valid: false,
        error: "File content does not match a valid image header (OWASP magic-byte check failed)."
      };
    }

    return { valid: true };
  } catch (e) {
    return { valid: false, error: "Could not read file header bytes." };
  }
}

function verifyImageUrlLoads(url) {
  return new Promise(resolve => {
    if (!url || typeof url !== "string") {
      resolve({ valid: false, error: "Please enter a valid image URL." });
      return;
    }

    const trimmed = url.trim();
    const isDataImage = /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(trimmed);
    const isHttpUrl = /^https?:\/\/.+/i.test(trimmed);
    const isLocalAvatar =
      trimmed.startsWith("/avatars/") ||
      trimmed.startsWith("avatars/") ||
      trimmed.startsWith("/uploads/") ||
      trimmed.startsWith("uploads/");

    if (!isDataImage && !isHttpUrl && !isLocalAvatar) {
      resolve({
        valid: false,
        error: "Avatar URL must start with https://, http://, or /avatars/."
      });
      return;
    }

    const testImg = new Image();
    const timer = setTimeout(() => {
      resolve({ valid: false, error: "Image URL timed out or could not be loaded." });
    }, 5000);

    testImg.onload = () => {
      clearTimeout(timer);
      if (testImg.naturalWidth > 0 && testImg.naturalHeight > 0) {
        resolve({ valid: true });
      } else {
        resolve({ valid: false, error: "URL did not return a valid image." });
      }
    };

    testImg.onerror = () => {
      clearTimeout(timer);
      resolve({
        valid: false,
        error: "The provided URL does not point to a valid, loadable image."
      });
    };

    testImg.src = trimmed;
  });
}

// Check HTTP errors explicitly: fetch only rejects on network failures.
async function checkedFetch(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`);
  }
  return response;
}
