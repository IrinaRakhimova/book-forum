function injectAdvancedSearchUI() {
  const feedContainer = document.getElementById("feedContainer");
  if (!feedContainer || document.getElementById("advancedSearchWrapper")) return;

  const wrapper = document.createElement("div");
  wrapper.id = "advancedSearchWrapper";
  wrapper.className = "mb-4";
  wrapper.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
      <button
        type="button"
        onclick="toggleAdvancedSearchPanel()"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-apricot/70 hover:bg-apricot text-plum text-xs font-semibold transition shadow-xs"
      >
        <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i>
        <span>Advanced Search & Filters</span>
        <span id="advSearchCountBadge" class="hidden ml-1 px-1.5 py-0.2 rounded-full bg-plum text-peach text-[10px]">Active</span>
      </button>
      <span id="feedTotalCounter" class="text-xs text-plum/60 font-medium"></span>
    </div>

    <div id="advancedSearchPanel" class="hidden bg-card modal-spring-enter rounded-xl p-4 border border-plum/15 shadow-sm mb-3 space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Keyword Query</label>
          <input
            type="text"
            id="advQueryInput"
            oninput="syncSearchInputs(this.value)"
            placeholder="Title, book, quote, author..."
            class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Search Scope</label>
          <select id="advScopeSelect" onchange="applyAdvancedSearch()" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
            <option value="all">All Fields (Title, Body, Book, Author)</option>
            <option value="title">Discussion Title Only</option>
            <option value="content">Post Content Only</option>
            <option value="book">Referenced Book Only</option>
            <option value="author">Author Username Only</option>
          </select>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Category</label>
          <select id="advCategorySelect" onchange="selectCategory(this.value)" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
            ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join("")}
          </select>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Sort Order</label>
          <select id="advSortSelect" onchange="handleAdvSortChange(this.value)" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
            <option value="created_at:desc">Newest First</option>
            <option value="created_at:asc">Oldest First</option>
            <option value="like_count:desc">Most Liked (Trending)</option>
            <option value="comment_count:desc">Most Commented</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-plum/10">
        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Filter by Member</label>
          <select id="advAuthorSelect" onchange="applyAdvancedSearch()" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
            <option value="">All Members (30+ Authors)</option>
            ${Object.keys(memberDirectory).sort().map(u => `<option value="${u}">@${u} (${memberDirectory[u].rank})</option>`).join("")}
          </select>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-plum/75 mb-1">Minimum Likes</label>
          <select id="advMinLikesSelect" onchange="applyAdvancedSearch()" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
            <option value="0">Any Likes (0+)</option>
            <option value="25">25+ Likes</option>
            <option value="50">50+ Likes</option>
            <option value="70">70+ Likes (Top Tier)</option>
          </select>
        </div>

        <div class="flex items-end justify-between gap-2">
          <div class="flex-1">
            <label class="block text-[11px] font-semibold text-plum/75 mb-1">Minimum Comments</label>
            <select id="advMinCommentsSelect" onchange="applyAdvancedSearch()" class="w-full px-3 py-1.5 rounded-lg bg-white/85 border border-plum/15 text-xs text-plum focus:outline-none">
              <option value="0">Any Comments (0+)</option>
              <option value="1">Has Comments (1+)</option>
              <option value="2">Active Threads (2+)</option>
            </select>
          </div>
          <button
            type="button"
            onclick="resetFilter()"
            class="px-3 py-1.5 rounded-lg border border-plum/20 hover:bg-stone/40 text-xs font-semibold text-plum transition shrink-0"
          >
            Reset All
          </button>
        </div>
      </div>
    </div>

    <div id="amazonBookSpotlight" class="hidden mb-4"></div>
  `;

  feedContainer.parentNode.insertBefore(wrapper, feedContainer);
}

function toggleAdvancedSearchPanel() {
  const panel = document.getElementById("advancedSearchPanel");
  if (!panel) return;
  panel.classList.toggle("hidden");
  advancedSearchState.open = !panel.classList.contains("hidden");
}

function syncSearchInputs(val) {
  searchQuery = val.trim();
  if (!searchQuery) activeBookSpotlight = null;
  const topInput = document.getElementById("searchInput");
  if (topInput && topInput.value !== val) topInput.value = val;
  const advInput = document.getElementById("advQueryInput");
  if (advInput && advInput.value !== val) advInput.value = val;
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) {
    if (searchQuery.length > 0) clearBtn.classList.remove("hidden");
    else clearBtn.classList.add("hidden");
  }
  applyAdvancedSearch();
}

function handleAdvSortChange(val) {
  const [field, order] = val.split(":");
  currentSort = field;
  currentOrder = order;
  fetchAndRenderFeed();
}

function applyAdvancedSearch() {
  const scopeEl = document.getElementById("advScopeSelect");
  const authorEl = document.getElementById("advAuthorSelect");
  const minLikesEl = document.getElementById("advMinLikesSelect");
  const minCommentsEl = document.getElementById("advMinCommentsSelect");

  if (scopeEl) advancedSearchState.scope = scopeEl.value;
  if (authorEl) advancedSearchState.author = authorEl.value;
  if (minLikesEl) advancedSearchState.minLikes = parseInt(minLikesEl.value, 10) || 0;
  if (minCommentsEl) advancedSearchState.minComments = parseInt(minCommentsEl.value, 10) || 0;

  const badge = document.getElementById("advSearchCountBadge");
  const isAdvActive = advancedSearchState.scope !== "all" || advancedSearchState.author !== "" || advancedSearchState.minLikes > 0 || advancedSearchState.minComments > 0;
  if (badge) {
    if (isAdvActive) badge.classList.remove("hidden");
    else badge.classList.add("hidden");
  }

  renderFeedItems(posts);
}

// ==========================================
// AMAZON BOOK SPOTLIGHT
// ==========================================
async function renderAmazonBookSpotlight(bookQuery) {
  const box = document.getElementById("amazonBookSpotlight");
  if (!box) return;

  if (!bookQuery) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  box.classList.remove("hidden");

  let meta = BOOK_CATALOG[bookQuery] || externalBookCache[bookQuery];

  if (!meta) {
    const matchKey = Object.keys(BOOK_CATALOG).find(k =>
      k.toLowerCase().includes(bookQuery.toLowerCase()) ||
      bookQuery.toLowerCase().includes(k.split("—")[0].trim().toLowerCase())
    );
    if (matchKey) meta = BOOK_CATALOG[matchKey];
  }

  const parts = bookQuery.split("—").map(s => s.trim());
  const defaultTitle = parts[0] || bookQuery;
  const defaultAuthor = parts[1] || "Featured Author";

  const displayMeta = meta || {
    title: defaultTitle,
    author: defaultAuthor,
    year: "Classic Edition",
    pages: 380,
    rating: "4.8",
    reviewsCount: "4,820",
    price: "$15.99",
    isbn: "",
    cover: `https://covers.openlibrary.org/b/title/${encodeURIComponent(defaultTitle)}-L.jpg`,
    synopsis: `Explore all Literary Lions club discussions, margin sticky notes, and critical interpretations referencing "${defaultTitle}" by ${defaultAuthor}, or order a copy directly via Amazon Books.`
  };

  const amazonSearchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(bookQuery + " book")}&i=stripbooks`;

  box.innerHTML = `
    <div class="bg-card modal-spring-enter rounded-2xl p-5 border-2 border-apricot shadow-md flex flex-col sm:flex-row items-center sm:items-start gap-5 relative">
      <a href="${amazonSearchUrl}" target="_blank" rel="noopener noreferrer" class="w-28 sm:w-32 shrink-0 group block">
        <div class="aspect-[2/3] rounded-lg overflow-hidden bg-stone/40 border border-plum/15 shadow-md relative">
          <img
            src="${displayMeta.cover}"
            alt="${escapeHtml(displayMeta.title)}"
            onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&auto=format&fit=crop&q=80';"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </div>
      </a>

      <div class="flex-1 text-center sm:text-left">
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
          <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 text-[10px] font-bold uppercase tracking-wider">Literary Lions Archive Edition</span>
          <span class="text-xs text-amber-500 font-bold">★★★★★ ${displayMeta.rating}</span>
          <span class="text-[11px] text-plum/55">(${displayMeta.reviewsCount} club ratings)</span>
        </div>

        <h3 class="font-serif text-xl sm:text-2xl text-plum font-normal leading-snug">${escapeHtml(displayMeta.title)}</h3>
        <p class="text-xs font-semibold text-plum/75 mb-2">
          By <span class="text-plum">${escapeHtml(displayMeta.author)}</span> • First Published: ${displayMeta.year} • ${displayMeta.pages} pages
        </p>

        <p class="font-editorial text-xs sm:text-sm text-plum/80 leading-relaxed mb-4 max-w-2xl">
          ${escapeHtml(displayMeta.synopsis)}
        </p>

        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
          <a
            href="${amazonSearchUrl}"
            target="_blank"
            rel="noopener noreferrer"
            style="background-color: #FF9900; color: #160D14;"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-90 font-bold text-xs shadow-sm transition"
          >
            <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
            <span>Buy on Amazon (${displayMeta.price})</span>
            <i data-lucide="external-link" class="w-3 h-3"></i>
          </a>

          <button
            type="button"
            onclick="openStickyModalForBook('${bookQuery.replace(/'/g, "\\'")}')"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-apricot/70 hover:bg-apricot text-plum font-semibold text-xs transition"
          >
            <i data-lucide="sticky-note" class="w-3.5 h-3.5"></i>
            <span>Pin Sticky Note for Book</span>
          </button>

          <button
            type="button"
            onclick="resetFilter()"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-plum/20 hover:bg-stone/30 text-plum/75 text-xs font-semibold transition"
          >
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
            <span>Close Spotlight</span>
          </button>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  if (!meta) {
    try {
      const olRes = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(defaultTitle)}&limit=1`);
      if (olRes.ok) {
        const olData = await olRes.json();
        const doc = olData.docs && olData.docs[0];
        if (doc) {
          const coverUrl = doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
            : displayMeta.cover;
          externalBookCache[bookQuery] = {
            title: doc.title || defaultTitle,
            author: (doc.author_name && doc.author_name[0]) || defaultAuthor,
            year: doc.first_publish_year || "Classic Edition",
            pages: doc.number_of_pages_median || 340,
            rating: "4.8",
            reviewsCount: "3,410",
            price: "$16.99",
            cover: coverUrl,
            synopsis: displayMeta.synopsis
          };
          localStorage.setItem("ll_book_meta_cache", JSON.stringify(externalBookCache));
          if (activeBookSpotlight === bookQuery) {
            renderAmazonBookSpotlight(bookQuery);
          }
        }
      }
    } catch (e) {}
  }
}

function openStickyModalForBook(bookTitle) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  addStickyNotePrompt();
  const bookInput = document.getElementById("stickyBookInput");
  if (bookInput) bookInput.value = `${bookTitle} (p. 1)`;
}

// ==========================================
// FEED FETCHING & SEED MERGING
// ==========================================
async function fetchAndRenderFeed() {
  const container = document.getElementById("feedContainer");
  if (container && posts.length === 0) {
    container.innerHTML = `<div class="bg-card rounded-xl p-10 text-center text-plum/70 italic text-sm">Consulting literary archives...</div>`;
  }

  let backendItems = [];
  try {
    let url = `/api/posts?size=50&sort=${currentSort}&order=${currentOrder}`;
    if (currentOwnerFilter === "created" && currentUser) {
      url += `&filter=mine`;
    } else if (currentOwnerFilter === "liked" && currentUser) {
      url += `&filter=liked`;
    }
    if (currentCategoryId > 0) {
      url += `&category=${currentCategoryId}`;
    }

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      backendItems = data.items || [];
      backendItems.forEach(p => {
        if (p && p.id) backendPostIds.add(Number(p.id));
      });
    }
  } catch (e) {}

  const fetchedIds = new Set(backendItems.map(p => p.id));
  const validLocalPosts = localCreatedPosts.filter(lp => !fetchedIds.has(lp.id));

  let combined = [];
  if (currentOwnerFilter === "created") {
    const allPotential = [...validLocalPosts, ...backendItems];
    combined = allPotential.filter(p => isPostOwnedByCurrentUser(p));
  } else {
    combined = [...validLocalPosts, ...backendItems, ...SEED_POSTS.map(sp => ({ ...sp }))];
  }

  const uniqueMap = new Map();
  combined.forEach(p => {
    if (!deletedPostIds.has(p.id) && !uniqueMap.has(p.id)) {
      uniqueMap.set(p.id, enrichPostObject({ ...p }));
    }
  });

  posts = Array.from(uniqueMap.values());
  renderFeedItems(posts);
}

// ==========================================
// CATEGORIES & FILTERING
// ==========================================
function renderCategories() {
  const nav = document.getElementById("categoryNav");
  if (!nav) return;

  nav.innerHTML = CATEGORIES.map(cat => {
    const isActive = currentCategory === cat;
    const activeClasses = isActive
      ? "bg-apricot text-plum font-semibold shadow-sm"
      : "text-plum/80 hover:bg-apricot/40 hover:text-plum font-normal";
    return `
      <button
        onclick="selectCategory('${cat.replace(/'/g, "\\'")}')"
        class="w-full text-left px-3.5 py-2 rounded-md text-xs transition block ${activeClasses}"
      >
        ${cat}
      </button>
    `;
  }).join("");
}

function selectCategory(cat) {
  currentCategory = cat;
  currentCategoryId = CATEGORIES_MAP[cat] || 0;
  const advCat = document.getElementById("advCategorySelect");
  if (advCat) advCat.value = cat;

  document.getElementById("profileView").classList.add("hidden");
  document.getElementById("forumView").classList.remove("hidden");
  renderCategories();
  fetchAndRenderFeed();
}

function setOwnerFilter(filterType) {
  if (!currentUser && (filterType === "created" || filterType === "liked")) {
    openAuthModal("login");
    return;
  }
  currentOwnerFilter = filterType;
  updateMemberFilterStyles();
  fetchAndRenderFeed();
}

function updateMemberFilterStyles() {
  ["all", "created", "liked", "genevive"].forEach(type => {
    const btn = document.getElementById(`filter-${type}`);
    if (!btn) return;
    if (currentOwnerFilter === type) {
      btn.className = "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold bg-apricot text-plum transition";
    } else {
      btn.className = "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-plum/75 hover:bg-apricot/40 transition";
    }
  });
}

function setSort(sortType) {
  currentSort = sortType === "trending" ? "like_count" : "created_at";
  currentOrder = "desc";

  const latestBtn = document.getElementById("sortLatestBtn");
  const trendingBtn = document.getElementById("sortTrendingBtn");
  const advSort = document.getElementById("advSortSelect");

  if (sortType === "latest") {
    if (latestBtn) latestBtn.className = "px-3.5 py-1.5 rounded-md text-xs font-semibold bg-apricot text-plum transition";
    if (trendingBtn) trendingBtn.className = "px-3.5 py-1.5 rounded-md text-xs font-medium text-plum/70 hover:text-plum transition";
    if (advSort) advSort.value = "created_at:desc";
  } else {
    if (trendingBtn) trendingBtn.className = "px-3.5 py-1.5 rounded-md text-xs font-semibold bg-apricot text-plum transition";
    if (latestBtn) latestBtn.className = "px-3.5 py-1.5 rounded-md text-xs font-medium text-plum/70 hover:text-plum transition";
    if (advSort) advSort.value = "like_count:desc";
  }
  renderFeedItems(posts);
}

function handleSearch(val) {
  syncSearchInputs(val);
}

function filterByBook(bookName) {
  activeBookSpotlight = bookName;
  searchQuery = bookName.split("—")[0].trim();
  advancedSearchState.scope = "book";

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = searchQuery;
  const advInput = document.getElementById("advQueryInput");
  if (advInput) advInput.value = searchQuery;
  const scopeSelect = document.getElementById("advScopeSelect");
  if (scopeSelect) scopeSelect.value = "book";
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) clearBtn.classList.remove("hidden");

  document.getElementById("profileView").classList.add("hidden");
  document.getElementById("forumView").classList.remove("hidden");

  renderAmazonBookSpotlight(bookName);
  renderFeedItems(posts);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetFilter() {
  currentCategory = "All Literature";
  currentCategoryId = 0;
  currentOwnerFilter = "all";
  searchQuery = "";
  activeBookSpotlight = null;
  advancedSearchState = { open: advancedSearchState.open, scope: "all", minLikes: 0, minComments: 0, author: "" };

  const input = document.getElementById("searchInput");
  if (input) input.value = "";
  const advInput = document.getElementById("advQueryInput");
  if (advInput) advInput.value = "";
  const scopeSelect = document.getElementById("advScopeSelect");
  if (scopeSelect) scopeSelect.value = "all";
  const advCat = document.getElementById("advCategorySelect");
  if (advCat) advCat.value = "All Literature";
  const advAuthor = document.getElementById("advAuthorSelect");
  if (advAuthor) advAuthor.value = "";
  const advLikes = document.getElementById("advMinLikesSelect");
  if (advLikes) advLikes.value = "0";
  const advComments = document.getElementById("advMinCommentsSelect");
  if (advComments) advComments.value = "0";
  const badge = document.getElementById("advSearchCountBadge");
  if (badge) badge.classList.add("hidden");
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) clearBtn.classList.add("hidden");

  renderAmazonBookSpotlight(null);
  renderCategories();
  updateMemberFilterStyles();
  fetchAndRenderFeed();
}

// ==========================================
// FEED RENDERING & POST CARDS (NEWLINES SUPPORTED)
// ==========================================
function renderFeedItems(allItems) {
  const container = document.getElementById("feedContainer");
  const filterBackBar = document.getElementById("filterBackBar");
  const activeFilterDesc = document.getElementById("activeFilterDescription");

  if (!activeBookSpotlight) {
    renderAmazonBookSpotlight(null);
  }

  let filtered = [...(allItems || [])].map(p => enrichPostObject(p));

  if (currentCategoryId > 0) {
    filtered = filtered.filter(p => (p.category_ids || []).includes(currentCategoryId));
  }

  if (currentOwnerFilter === "created" && currentUser) {
    filtered = filtered.filter(p => isPostOwnedByCurrentUser(p));
  } else if (currentOwnerFilter === "liked") {
    filtered = filtered.filter(p => p.user_liked || (localPostLikesStore[p.id] && localPostLikesStore[p.id].user_liked));
  } else if (currentOwnerFilter === "genevive") {
    filtered = filtered.filter(p => (p.like_count || 0) >= 65);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => {
      const titleMatch = (p.title || "").toLowerCase().includes(q);
      const contentMatch = (p.content || "").toLowerCase().includes(q);
      const bookMatch = (p.book_referenced || "").toLowerCase().includes(q);
      const authorMatch = (p.username || "").toLowerCase().includes(q);

      if (advancedSearchState.scope === "title") return titleMatch;
      if (advancedSearchState.scope === "content") return contentMatch;
      if (advancedSearchState.scope === "book") return bookMatch || titleMatch;
      if (advancedSearchState.scope === "author") return authorMatch;
      return titleMatch || contentMatch || bookMatch || authorMatch;
    });
  }

  if (advancedSearchState.author) {
    filtered = filtered.filter(p => (p.username || "") === advancedSearchState.author);
  }
  if (advancedSearchState.minLikes > 0) {
    filtered = filtered.filter(p => (p.like_count || 0) >= advancedSearchState.minLikes);
  }
  if (advancedSearchState.minComments > 0) {
    filtered = filtered.filter(p => (p.comment_count || 0) >= advancedSearchState.minComments);
  }

  filtered.sort((a, b) => {
    let valA, valB;
    if (currentSort === "like_count") {
      valA = a.like_count || 0;
      valB = b.like_count || 0;
    } else if (currentSort === "comment_count") {
      valA = a.comment_count || 0;
      valB = b.comment_count || 0;
    } else {
      valA = String(a.created_at || "");
      valB = String(b.created_at || "");
      return currentOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return currentOrder === "asc" ? valA - valB : valB - valA;
  });

  const counterEl = document.getElementById("feedTotalCounter");
  if (counterEl) {
    counterEl.textContent = `Showing ${filtered.length} discussion${filtered.length === 1 ? "" : "s"}`;
  }

  const isFiltered = currentCategory !== "All Literature" || currentOwnerFilter !== "all" || searchQuery !== "" || advancedSearchState.author !== "" || advancedSearchState.minLikes > 0 || advancedSearchState.minComments > 0;

  if (isFiltered) {
    if (filterBackBar) filterBackBar.classList.remove("hidden");
    let descParts = [];
    if (currentCategory !== "All Literature") descParts.push(`Category: ${currentCategory}`);
    if (currentOwnerFilter === "created") descParts.push("Your Created Posts");
    if (currentOwnerFilter === "liked") descParts.push("Liked Discussions");
    if (currentOwnerFilter === "genevive") descParts.push("Genevive's Curated Picks");
    if (searchQuery) descParts.push(`${advancedSearchState.scope.toUpperCase()}: "${searchQuery}"`);
    if (advancedSearchState.author) descParts.push(`Author: @${advancedSearchState.author}`);
    if (advancedSearchState.minLikes > 0) descParts.push(`${advancedSearchState.minLikes}+ Likes`);
    if (advancedSearchState.minComments > 0) descParts.push(`${advancedSearchState.minComments}+ Comments`);
    if (activeFilterDesc) activeFilterDesc.textContent = `Filtered by — ${descParts.join(" | ")}`;
  } else {
    if (filterBackBar) filterBackBar.classList.add("hidden");
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-card rounded-xl p-10 text-center border border-plum/10">
        <p class="font-serif text-lg text-plum mb-2">No discussions match this filter.</p>
        <button onclick="resetFilter()" class="px-4 py-2 rounded-md bg-apricot text-plum text-xs font-semibold">
          Show All Discussions
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(post => renderPostCardHTML(post)).join("");
  lucide.createIcons();

  expandedPostIds.forEach(pid => {
    const box = document.getElementById(`commentsBox-${pid}`);
    if (box && !box.classList.contains("hidden")) {
      loadCommentsForPost(pid);
    }
  });
}

function renderPostCardHTML(post) {
  enrichPostObject(post);

  const authorName = post.username || (currentUser && post.user_id === currentUser.id ? currentUser.username : `User #${post.user_id}`);
  const authorAvatar = post.avatar_url || (memberDirectory[authorName]?.avatar) || (currentUser && post.user_id === currentUser.id ? currentUser.avatar : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80");
  const catIndex = post.category_ids?.[0] !== undefined ? post.category_ids[0] : 1;
  const categoryLabel = CATEGORIES[catIndex] || "Classic Literature";
  const commentsCount = post.comment_count || 0;

  const isLikedClass = post.user_liked ? 'bg-emerald-500 text-white' : 'bg-stone/40 text-plum/80 hover:bg-emerald-500 hover:text-white';
  const isDislikedClass = post.user_disliked ? 'bg-rose-500 text-white' : 'bg-stone/40 text-plum/80 hover:bg-rose-500 hover:text-white';
  const isDeletedContent = post.content === "[Deleted by author]";
  const referencedBook = post.book_referenced || "Dune — Frank Herbert";
  const isEditing = editingPostId === post.id;
  const canModifyPost = isPostOwnedByCurrentUser(post);
  const isExpanded = expandedPostIds.has(post.id);

  return `
    <article id="post-card-${post.id}" class="discussion-card bg-card rounded-xl p-6 border border-plum/10 shadow-sm ${isExpanded ? 'post-expanded' : ''}">
      <div class="flex items-center justify-between gap-2 mb-2.5">
        <div class="flex items-center gap-2">
          <button onclick="openProfile('${authorName.replace(/'/g, "\\'")}')" class="flex items-center gap-2 hover:opacity-80 transition text-left">
            <img src="${authorAvatar}" alt="${escapeHtml(authorName)}" class="w-6 h-6 rounded-full object-cover" />
            <span class="text-xs font-bold text-plum hover:underline">${escapeHtml(authorName)}</span>
          </button>
          ${(!currentUser || currentUser.username !== authorName) ? `
            <button onclick="openMessagesWithUser('${authorName.replace(/'/g, "\\'")}')" title="Send Private Message to @${escapeHtml(authorName)}" class="p-1 rounded-full text-plum/45 hover:text-plum hover:bg-apricot/50 transition">
              <i data-lucide="mail" class="w-3 h-3"></i>
            </button>
          ` : ""}
          <span class="text-xs text-plum/50">• ${escapeHtml(post.created_at)}</span>
          ${post.is_edited ? `<span class="text-[10px] italic text-plum/45">(edited)</span>` : ""}
        </div>

        <div class="flex items-center gap-1.5">
          <button onclick="selectCategory('${categoryLabel.replace(/'/g, "\\'")}')" class="text-[11px] font-medium px-2.5 py-0.5 rounded bg-apricot/75 hover:bg-apricot text-plum transition shadow-xs">
            ${escapeHtml(categoryLabel)}
          </button>
          ${canModifyPost ? `
            <button onclick="openEditPost(${post.id})" title="Edit Your Discussion" class="p-1 rounded text-plum/45 hover:text-plum hover:bg-apricot/40 transition">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="handleDeletePost(${post.id})" title="Delete Your Discussion" class="p-1 rounded text-plum/45 hover:text-red-600 hover:bg-red-500/10 transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          ` : ""}
        </div>
      </div>

      ${isEditing ? `
        <form onsubmit="saveEditPost(event, ${post.id})" class="space-y-2.5 my-3 p-3.5 rounded-xl bg-white/75 border border-plum/20 modal-spring-enter">
          <div id="editPostError-${post.id}" class="hidden p-2.5 rounded-lg bg-red-600/15 border border-red-600 text-red-700 text-xs font-semibold"></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Discussion Title (Max 100 chars)</label>
              <input type="text" id="editPostTitle-${post.id}" value="${escapeHtml(post.title)}" required class="w-full px-3 py-1.5 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Book Referenced</label>
                <input type="text" id="editPostBook-${post.id}" value="${escapeHtml(referencedBook)}" class="w-full px-3 py-1.5 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none" />
              </div>
              <div>
                <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Category</label>
                <select id="editPostCat-${post.id}" class="w-full px-2.5 py-1.5 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none">
                  ${CATEGORIES.slice(1).map(c => `<option value="${CATEGORIES_MAP[c]}" ${CATEGORIES_MAP[c] === catIndex ? 'selected' : ''}>${c}</option>`).join("")}
                </select>
              </div>
            </div>
          </div>
          <div>
            <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Post Content</label>
            <textarea id="editPostContent-${post.id}" rows="4" required class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum font-editorial focus:outline-none">${escapeHtml(post.content)}</textarea>
          </div>
          <div class="flex items-center justify-end gap-2 pt-1">
            <button type="button" onclick="cancelEditPost()" class="px-3 py-1.5 rounded-lg border border-plum/20 text-xs font-semibold text-plum hover:bg-stone/30 transition">Cancel</button>
            <button type="submit" class="px-4 py-1.5 rounded-lg bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition">Save Changes</button>
          </div>
        </form>
      ` : `
        <div class="mb-1.5">
          <button onclick="filterByBook('${referencedBook.replace(/'/g, "\\'")}')" title="Click for Amazon Book Info, Cover & Discussions" class="text-[11px] font-semibold text-plum/65 hover:text-plum hover:underline transition inline-flex items-center gap-1 bg-apricot/30 hover:bg-apricot/60 px-2 py-0.5 rounded-md">
            <i data-lucide="book-open" class="w-3 h-3"></i>
            <span>${escapeHtml(referencedBook)}</span>
            <i data-lucide="shopping-bag" class="w-2.5 h-2.5 opacity-60"></i>
          </button>
        </div>

        <h2 onclick="toggleComments(${post.id})" class="cursor-pointer font-serif text-xl sm:text-[22px] text-plum hover:opacity-85 font-normal leading-snug mb-2 transition">
          ${escapeHtml(post.title)}
        </h2>

        <p class="post-body-content font-editorial text-sm ${isDeletedContent ? 'text-plum/40 italic' : 'text-plum/75'} leading-relaxed mb-4">${formatMultilineText(post.content)}</p>
      `}

      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div class="flex items-center gap-2">
          <button onclick="handleLike(${post.id})" id="like-btn-${post.id}" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${isLikedClass} transition">
            <i data-lucide="thumbs-up" class="w-3.5 h-3.5"></i>
            <span id="likes-count-${post.id}">${post.like_count || 0}</span>
          </button>

          <button onclick="handleDislike(${post.id})" id="dislike-btn-${post.id}" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${isDislikedClass} transition">
            <i data-lucide="thumbs-down" class="w-3.5 h-3.5"></i>
            <span id="dislikes-count-${post.id}">${post.dislikes || 0}</span>
          </button>

          <button onclick="requestGeneviveTake(${post.id})" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-sage/35 hover:bg-sage/60 text-plum font-medium transition">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            <span>Genevive's Take</span>
          </button>
        </div>

        <button
          id="comment-toggle-btn-${post.id}"
          onclick="toggleComments(${post.id})"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${isExpanded ? 'bg-plum text-peach shadow-xs' : 'text-plum/70 hover:text-plum hover:bg-apricot/40'}"
        >
          <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
          <span id="comments-count-label-${post.id}">${commentsCount} comments</span>
        </button>
      </div>

      <div id="geneviveTakeBox-${post.id}" class="hidden mt-4 p-4 rounded-lg bg-peach/60 border border-plum/15 text-xs font-editorial leading-relaxed text-plum"></div>

      <div id="commentsBox-${post.id}" class="${isExpanded ? 'comments-drawer-open' : 'hidden'} mt-4 pt-4 border-t border-plum/10 space-y-3"></div>
    </article>
  `;
}

// ==========================================
// CREATE, EDIT & DELETE POST HANDLERS
// ==========================================
function openNewPostModal() {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const errBox = document.getElementById("newPostErrorBox");
  if (errBox) errBox.classList.add("hidden");
  const titleInput = document.getElementById("postTitleInput");
  const counterEl = document.getElementById("postTitleCharCounter");
  if (titleInput && counterEl) {
    const len = Array.from(titleInput.value.trim()).length;
    counterEl.textContent = `${len} / 100`;
    counterEl.className = len > 100 ? "font-bold text-red-600" : "font-semibold text-plum/65";
  }
  document.getElementById("newPostModal").classList.remove("hidden");
}

function closeNewPostModal() {
  document.getElementById("newPostModal").classList.add("hidden");
}

function showNewPostValidationError(msg) {
  let errBox = document.getElementById("newPostErrorBox");
  if (!errBox) {
    const modal = document.getElementById("newPostModal");
    const form = modal ? modal.querySelector("form") : null;
    if (form) {
      errBox = document.createElement("div");
      errBox.id = "newPostErrorBox";
      errBox.className = "p-3 rounded-lg bg-red-600/15 border border-red-600 text-red-700 text-xs font-semibold mb-3";
      form.insertBefore(errBox, form.firstChild);
    }
  }
  if (errBox) {
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  } else {
    alert(msg);
  }
}

async function handleCreatePost(event) {
  event.preventDefault();
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const titleInput = document.getElementById("postTitleInput");
  const contentInput = document.getElementById("postContentInput");
  const bookInput = document.getElementById("postBookInput");
  const categoryName = document.getElementById("postCategoryInput").value;
  const catId = CATEGORIES_MAP[categoryName] || 1;

  const title = titleInput.value.trim();
  // Preserve multi-line newlines inside content while trimming leading/trailing blank space
  const content = contentInput.value.replace(/\r\n/g, "\n").trim();
  const referencedBook = bookInput && bookInput.value.trim() ? bookInput.value.trim() : "Dune — Frank Herbert";

  const titleLength = Array.from(title).length;
  if (titleLength === 0) {
    showNewPostValidationError("Discussion title cannot be empty.");
    return;
  }
  if (titleLength > 100) {
    showNewPostValidationError(`Discussion title is too long (${titleLength} characters). Maximum allowed is 100 characters.`);
    return;
  }
  if (Array.from(content).length === 0) {
    showNewPostValidationError("Discussion content cannot be empty.");
    return;
  }

  const payload = {
    title: title,
    content: content,
    category_ids: [catId]
  };

  try {
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (res.status === 400 || res.status === 422) {
      let errMsg = "Validation failed: Please check your title (max 100 characters) and content.";
      const text = await res.text();
      try {
        const errData = JSON.parse(text);
        errMsg = errData.error || errData.message || errMsg;
      } catch (_) {
        if (text) errMsg = text;
      }
      showNewPostValidationError(errMsg);
      return;
    }

    if (!res.ok) {
      showNewPostValidationError(`Could not create discussion (${res.status}). Please try again.`);
      return;
    }

    if (res.ok) {
      const createdPost = await res.json();
      if (createdPost && createdPost.id) {
        backendPostIds.add(Number(createdPost.id));
        myCreatedPostIds.add(createdPost.id);
        if (!currentUser.id && createdPost.user_id) {
          currentUser.id = createdPost.user_id;
        }
        localPostBookStore[createdPost.id] = referencedBook;
        localStorage.setItem("ll_post_books", JSON.stringify(localPostBookStore));
      }

      titleInput.value = "";
      if (bookInput) bookInput.value = "";
      contentInput.value = "";
      const counterEl = document.getElementById("postTitleCharCounter");
      if (counterEl) counterEl.textContent = "0 / 100";
      closeNewPostModal();

      await fetchAndRenderFeed();
      const profileView = document.getElementById("profileView");
      if (profileView && !profileView.classList.contains("hidden")) {
        await renderProfilePosts();
      }
      return;
    }
  } catch (e) {}

  // Offline / demo fallback only when backend is unreachable
  const fallbackPost = {
    id: Date.now(),
    user_id: currentUser.id || 1,
    username: currentUser.username,
    avatar_url: currentUser.avatar,
    title: title,
    content: content,
    book_referenced: referencedBook,
    category_ids: [catId],
    created_at: "Just now",
    like_count: 0,
    dislikes: 0,
    comment_count: 0,
    comments: []
  };

  titleInput.value = "";
  if (bookInput) bookInput.value = "";
  contentInput.value = "";
  closeNewPostModal();

  myCreatedPostIds.add(fallbackPost.id);
  localCreatedPosts.unshift(fallbackPost);
  posts.unshift(fallbackPost);
  renderFeedItems(posts);

  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    await renderProfilePosts();
  }
}

function openEditPost(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const post = posts.find(p => p.id === postId);
  if (!post || !isPostOwnedByCurrentUser(post)) return;

  editingPostId = editingPostId === postId ? null : postId;
  renderFeedItems(posts);
  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfilePosts();
  }
}

function cancelEditPost() {
  editingPostId = null;
  renderFeedItems(posts);
  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfilePosts();
  }
}

async function saveEditPost(event, postId) {
  event.preventDefault();
  const post = posts.find(p => p.id === postId);
  if (!post || !isPostOwnedByCurrentUser(post)) return;

  const titleEl = document.getElementById(`editPostTitle-${postId}`);
  const bookEl = document.getElementById(`editPostBook-${postId}`);
  const catEl = document.getElementById(`editPostCat-${postId}`);
  const contentEl = document.getElementById(`editPostContent-${postId}`);
  const errEl = document.getElementById(`editPostError-${postId}`);

  const newTitle = titleEl ? titleEl.value.trim() : "";
  const newBook = bookEl ? bookEl.value.trim() : "";
  const newCatId = catEl ? parseInt(catEl.value, 10) : 1;
  const newContent = contentEl ? contentEl.value.replace(/\r\n/g, "\n").trim() : "";

  const titleLen = Array.from(newTitle).length;
  if (titleLen === 0 || titleLen > 100) {
    if (errEl) {
      errEl.textContent = `Title must be between 1 and 100 characters (currently ${titleLen}).`;
      errEl.classList.remove("hidden");
    }
    return;
  }
  if (!newContent) {
    if (errEl) {
      errEl.textContent = "Post content cannot be empty.";
      errEl.classList.remove("hidden");
    }
    return;
  }

  if (isRealBackendPost(postId)) {
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          category_ids: [newCatId]
        })
      });
      if (!res.ok) {
        let errMsg = "Invalid update parameters.";
        try {
          const errData = await res.json();
          errMsg = errData.error || errData.message || errMsg;
        } catch (_) {}
        if (errEl) {
          errEl.textContent = errMsg;
          errEl.classList.remove("hidden");
        }
        return;
      }
    } catch (e) {
      alert("Could not update discussion. Please try again.");
      return;
    }
  }

  post.title = newTitle;
  post.content = newContent;
  post.book_referenced = newBook || post.book_referenced;
  post.category_ids = [newCatId];
  post.is_edited = true;

  editedPostsStore[postId] = {
    title: newTitle,
    content: newContent,
    book_referenced: newBook,
    category_ids: [newCatId]
  };
  localStorage.setItem("ll_edited_posts", JSON.stringify(editedPostsStore));

  if (newBook) {
    localPostBookStore[postId] = newBook;
    localStorage.setItem("ll_post_books", JSON.stringify(localPostBookStore));
  }

  editingPostId = null;
  renderFeedItems(posts);

  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfilePosts();
  }
}

function requestGeneviveTake(postId) {
  const boxes = document.querySelectorAll(`[id="geneviveTakeBox-${postId}"]`);
  boxes.forEach(box => {
    box.classList.toggle("hidden");
    if (!box.classList.contains("hidden")) {
      box.classList.add("comments-drawer-open");
      const post = posts.find(p => p.id === postId) || {};
      const book = post.book_referenced || "this work";
      box.innerHTML = `
        <div class="flex items-center gap-1.5 font-sans font-bold text-[11px] uppercase tracking-wider text-plum mb-1">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
          <span>Genevive's Archival Synthesis</span>
        </div>
        <p>In examining <strong>${escapeHtml(book)}</strong> alongside "${escapeHtml(post.title || 'this discussion')}", notice how the tension between formal structure and interior voice mirrors the broader thematic arc of the period. Click the book title pill above to view cover art, edition details, and Amazon ordering links.</p>
      `;
    }
  });
  lucide.createIcons();
}

async function handleDeletePost(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const post = posts.find(p => p.id === postId);
  if (!post || !isPostOwnedByCurrentUser(post)) return;

  const hasComments = (post.comment_count > 0) || (localCommentsStore[postId] && localCommentsStore[postId].length > 0);

  if (hasComments) {
    if (!confirm("This discussion has comments. Deleting it will keep the title, tags, and comments, but clear the post content. Continue?")) return;
    if (isRealBackendPost(postId)) {
      try {
        await checkedFetch(`/api/posts/${postId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "[Deleted by author]" })
        });
      } catch (e) {
        alert(e.message);
        return;
      }
    }
    post.content = "[Deleted by author]";
    editedPostsStore[postId] = { ...(editedPostsStore[postId] || {}), content: "[Deleted by author]" };
    localStorage.setItem("ll_edited_posts", JSON.stringify(editedPostsStore));
  } else {
    if (!confirm("Are you sure you want to delete this discussion?")) return;
    if (isRealBackendPost(postId)) {
      try {
        await checkedFetch(`/api/posts/${postId}`, { method: "DELETE" });
      } catch (e) {
        alert(e.message);
        return;
      }
    }
    deletedPostIds.add(postId);
    localStorage.setItem("ll_deleted_posts", JSON.stringify(Array.from(deletedPostIds)));
    posts = posts.filter(p => p.id !== postId);
    localCreatedPosts = localCreatedPosts.filter(p => p.id !== postId);
    myCreatedPostIds.delete(postId);
  }

  renderFeedItems(posts);
  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfilePosts();
  }
}

// ===================
// POST LIKE / DISLIKE
// ===================
async function handleLike(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  let post = posts.find(p => p.id === postId) || localCreatedPosts.find(p => p.id === postId);
  if (!post) return;

  if (!localPostLikesStore[postId]) {
    localPostLikesStore[postId] = {
      like_count: post.like_count || 0,
      dislikes: post.dislikes || 0,
      user_liked: Boolean(post.user_liked),
      user_disliked: Boolean(post.user_disliked)
    };
  }

  const store = localPostLikesStore[postId];
  if (isRealBackendPost(postId)) {
    try {
      if (store.user_liked) {
        await checkedFetch(`/api/posts/${postId}/reaction`, { method: "DELETE" });
      } else {
        await checkedFetch(`/api/posts/${postId}/reaction`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_like: true })
        });
      }
    } catch (e) {
      alert(e.message);
      return;
    }
  }

  if (store.user_liked) {
    store.user_liked = false;
    store.like_count = Math.max(0, store.like_count - 1);
  } else {
    store.user_liked = true;
    store.like_count += 1;
    if (store.user_disliked) {
      store.user_disliked = false;
      store.dislikes = Math.max(0, store.dislikes - 1);
    }
  }

  post.like_count = store.like_count;
  post.dislikes = store.dislikes;
  post.user_liked = store.user_liked;
  post.user_disliked = store.user_disliked;
  savePostLikesStore();

  document.querySelectorAll(`[id="likes-count-${postId}"]`).forEach(el => {
    el.textContent = store.like_count;
  });
  document.querySelectorAll(`[id="dislikes-count-${postId}"]`).forEach(el => {
    el.textContent = store.dislikes;
  });
  document.querySelectorAll(`[id="like-btn-${postId}"]`).forEach(btn => {
    btn.className = store.user_liked
      ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-emerald-500 text-white transition animate-sparkle"
      : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-emerald-500 hover:text-white transition";
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  });
  document.querySelectorAll(`[id="dislike-btn-${postId}"]`).forEach(dislikeBtn => {
    dislikeBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-rose-500 hover:text-white transition";
  });

  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfileLikedPosts();
  }

}

async function handleDislike(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  let post = posts.find(p => p.id === postId) || localCreatedPosts.find(p => p.id === postId);
  if (!post) return;

  if (!localPostLikesStore[postId]) {
    localPostLikesStore[postId] = {
      like_count: post.like_count || 0,
      dislikes: post.dislikes || 0,
      user_liked: Boolean(post.user_liked),
      user_disliked: Boolean(post.user_disliked)
    };
  }

  const store = localPostLikesStore[postId];
  if (isRealBackendPost(postId)) {
    try {
      if (store.user_disliked) {
        await checkedFetch(`/api/posts/${postId}/reaction`, { method: "DELETE" });
      } else {
        await checkedFetch(`/api/posts/${postId}/reaction`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_like: false })
        });
      }
    } catch (e) {
      alert(e.message);
      return;
    }
  }

  if (store.user_disliked) {
    store.user_disliked = false;
    store.dislikes = Math.max(0, store.dislikes - 1);
  } else {
    store.user_disliked = true;
    store.dislikes += 1;
    if (store.user_liked) {
      store.user_liked = false;
      store.like_count = Math.max(0, store.like_count - 1);
    }
  }

  post.like_count = store.like_count;
  post.dislikes = store.dislikes;
  post.user_liked = store.user_liked;
  post.user_disliked = store.user_disliked;
  savePostLikesStore();

  document.querySelectorAll(`[id="dislikes-count-${postId}"]`).forEach(el => {
    el.textContent = store.dislikes;
  });
  document.querySelectorAll(`[id="likes-count-${postId}"]`).forEach(el => {
    el.textContent = store.like_count;
  });
  document.querySelectorAll(`[id="dislike-btn-${postId}"]`).forEach(btn => {
    btn.className = store.user_disliked
      ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-rose-500 text-white transition animate-sparkle"
      : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-rose-500 hover:text-white transition";
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  });
  document.querySelectorAll(`[id="like-btn-${postId}"]`).forEach(likeBtn => {
    likeBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-emerald-500 hover:text-white transition";
  });

  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfileLikedPosts();
  }

}
