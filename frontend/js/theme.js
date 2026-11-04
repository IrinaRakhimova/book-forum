// ==========================================
// PART 3: THEME, DARK MODE, CSS & MODAL INJECTION
// ==========================================
function injectDynamicStylesAndTheme() {
  if (document.getElementById("ll-dynamic-theme-styles")) return;
  const styleEl = document.createElement("style");
  styleEl.id = "ll-dynamic-theme-styles";
  styleEl.textContent = `
    /* Preserve newlines in discussion posts and comments */
    .post-body-content,
    .comment-body-content {
      white-space: pre-line;
      word-break: break-word;
    }

    /* Smooth global color & surface transitions */
    body, header, aside, article, .bg-card, input, select, textarea, button {
      transition: background-color 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                  color 0.25s ease,
                  box-shadow 0.38s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Satisfying Post Card Hover & Expansion when Comments Open */
    .discussion-card {
      position: relative;
      transform-origin: center top;
      transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.42s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.35s ease,
                  background-color 0.35s ease !important;
      will-change: transform, box-shadow;
    }

    .discussion-card:hover {
      transform: translateY(-2px) scale(1.004);
      box-shadow: 0 12px 26px -8px rgba(54, 29, 46, 0.14);
    }

    .discussion-card.post-expanded {
      transform: scale(1.022) translateY(-4px) !important;
      box-shadow: 0 24px 48px -12px rgba(54, 29, 46, 0.26),
                  0 0 0 2px rgba(229, 190, 158, 0.85) !important;
      z-index: 15;
      margin-top: 10px !important;
      margin-bottom: 18px !important;
    }

    /* Smooth Comment Drawer Reveal & Collapse */
    @keyframes commentDrawerReveal {
      0% {
        opacity: 0;
        transform: translateY(-8px) scale(0.99);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .comments-drawer-open {
      animation: commentDrawerReveal 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes commentItemCascade {
      0% {
        opacity: 0;
        transform: translateY(8px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .comment-cascade-item {
      animation: commentItemCascade 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes modalSpringPop {
      0% {
        opacity: 0;
        transform: scale(0.95) translateY(8px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .modal-spring-enter {
      animation: modalSpringPop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* =================================================
       MIDNIGHT ARCHIVE DARK MODE PALETTE
       Fits #361D2E (Plum) & #E5BE9E (Apricot)
    ================================================= */
    body.dark-mode {
      background-color: #160D14 !important;
      color: #F5E6D8 !important;
    }

    body.dark-mode header,
    body.dark-mode nav {
      background-color: #1D111A !important;
      border-color: rgba(229, 190, 158, 0.14) !important;
    }

    body.dark-mode .bg-card,
    body.dark-mode article.discussion-card {
      background-color: #241520 !important;
      border-color: rgba(229, 190, 158, 0.16) !important;
      color: #F5E6D8 !important;
    }

    body.dark-mode .discussion-card:hover {
      box-shadow: 0 14px 30px -8px rgba(0, 0, 0, 0.65) !important;
      border-color: rgba(229, 190, 158, 0.28) !important;
    }

    body.dark-mode .discussion-card.post-expanded {
      background-color: #2A1826 !important;
      box-shadow: 0 26px 55px -12px rgba(0, 0, 0, 0.82),
                  0 0 0 2px rgba(229, 190, 158, 0.5) !important;
    }

    body.dark-mode .text-plum {
      color: #F5E6D8 !important;
    }

    body.dark-mode .text-plum\\/85,
    body.dark-mode .text-plum\\/80,
    body.dark-mode .text-plum\\/75,
    body.dark-mode .text-plum\\/70 {
      color: #DEC3AE !important;
    }

    body.dark-mode .text-plum\\/65,
    body.dark-mode .text-plum\\/60,
    body.dark-mode .text-plum\\/55,
    body.dark-mode .text-plum\\/50,
    body.dark-mode .text-plum\\/45,
    body.dark-mode .text-plum\\/40 {
      color: #B2947E !important;
    }

    body.dark-mode .bg-white,
    body.dark-mode .bg-white\\/85,
    body.dark-mode .bg-white\\/80,
    body.dark-mode .bg-white\\/75,
    body.dark-mode .bg-white\\/70,
    body.dark-mode .bg-white\\/50,
    body.dark-mode .bg-peach\\/60,
    body.dark-mode .bg-peach\\/30 {
      background-color: #311C2B !important;
      color: #F5E6D8 !important;
      border-color: rgba(229, 190, 158, 0.18) !important;
    }

    body.dark-mode input,
    body.dark-mode select,
    body.dark-mode textarea {
      background-color: #190E16 !important;
      color: #F5E6D8 !important;
      border-color: rgba(229, 190, 158, 0.28) !important;
    }

    body.dark-mode input:focus,
    body.dark-mode select:focus,
    body.dark-mode textarea:focus {
      border-color: #E5BE9E !important;
      box-shadow: 0 0 0 2px rgba(229, 190, 158, 0.25) !important;
    }

    body.dark-mode input::placeholder,
    body.dark-mode textarea::placeholder {
      color: #9E816C !important;
    }

    body.dark-mode .bg-apricot {
      background-color: #E5BE9E !important;
      color: #1D111A !important;
    }

    body.dark-mode .bg-apricot\\/75,
    body.dark-mode .bg-apricot\\/70,
    body.dark-mode .bg-apricot\\/65,
    body.dark-mode .bg-apricot\\/60,
    body.dark-mode .bg-apricot\\/50,
    body.dark-mode .bg-apricot\\/45,
    body.dark-mode .bg-apricot\\/30 {
      background-color: #3D2335 !important;
      color: #F2D3B8 !important;
      border-color: rgba(229, 190, 158, 0.22) !important;
    }

    body.dark-mode .bg-stone\\/40,
    body.dark-mode .bg-stone\\/50 {
      background-color: #382131 !important;
      color: #E5BE9E !important;
    }

    body.dark-mode .bg-plum {
      background-color: #E5BE9E !important;
      color: #1D111A !important;
    }

    body.dark-mode .bg-plum:hover {
      background-color: #F2D3B8 !important;
      color: #160D14 !important;
    }

    /* High-contrast Auth Modal & New Post Modal buttons in Dark Mode */
    body.dark-mode #authModal > div,
    body.dark-mode #newPostModal > div,
    body.dark-mode #stickyNoteModal > div,
    body.dark-mode #cropModal > div,
    body.dark-mode #messagesModal > div {
      background-color: #241520 !important;
      border: 1px solid rgba(229, 190, 158, 0.3) !important;
      color: #F5E6D8 !important;
    }

    body.dark-mode #authSubmitBtn,
    body.dark-mode #newPostModal button[type="submit"],
    body.dark-mode #stickyNoteModal button[type="submit"] {
      background-color: #E5BE9E !important;
      color: #1B0E17 !important;
      font-weight: 700 !important;
      border: 1px solid #F2D3B8 !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4) !important;
    }

    body.dark-mode #authSubmitBtn:hover,
    body.dark-mode #newPostModal button[type="submit"]:hover,
    body.dark-mode #stickyNoteModal button[type="submit"]:hover {
      background-color: #F5DEC9 !important;
      color: #160D14 !important;
    }

    body.dark-mode #authSwitchBtn {
      color: #E5BE9E !important;
      text-decoration: underline !important;
      font-weight: 700 !important;
    }

    body.dark-mode #authSwitchBtn:hover {
      color: #FFFFFF !important;
    }

    body.dark-mode #newPostModal button[type="button"],
    body.dark-mode #authModal button[type="button"]:not(#authSwitchBtn) {
      color: #F5E6D8 !important;
      border-color: rgba(229, 190, 158, 0.35) !important;
    }

    body.dark-mode .border-plum\\/10,
    body.dark-mode .border-plum\\/15,
    body.dark-mode .border-plum\\/20 {
      border-color: rgba(229, 190, 158, 0.16) !important;
    }

    body.dark-mode ::-webkit-scrollbar-track {
      background: #160D14;
    }

    body.dark-mode ::-webkit-scrollbar-thumb {
      background: #42263A;
      border: 2px solid #160D14;
    }
  `;
  document.head.appendChild(styleEl);
}

function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  localStorage.setItem("ll_dark_mode", String(isDarkMode));
  applyDarkModeState();
  renderHeader();
  renderStickyNotes();
}

function applyDarkModeState() {
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  updateHeaderLogoForTheme();
}

function updateHeaderLogoForTheme() {
  const header = document.querySelector("header");
  if (!header) return;

  const headerImgs = Array.from(header.querySelectorAll("img")).filter(
    img => !img.closest("#headerActions")
  );

  const textLogoImg =
    header.querySelector("#textLogo, #brandTextLogo, img[src*='text'], img[alt*='Literary']") ||
    headerImgs[headerImgs.length - 1] ||
    null;

  if (textLogoImg && !textLogoImg.dataset.injectedByTheme) {
    if (!textLogoImg.dataset.lightSrc) {
      textLogoImg.dataset.lightSrc = textLogoImg.getAttribute("src") || "";
      textLogoImg.dataset.lightFilter = textLogoImg.style.filter || "";
    }

    const lightSrc = textLogoImg.dataset.lightSrc;
    const lastSlash = lightSrc.lastIndexOf("/");
    const dirPrefix = lastSlash !== -1 ? lightSrc.substring(0, lastSlash + 1) : "";

    if (!isDarkMode) {
      textLogoImg.setAttribute("src", lightSrc);
      textLogoImg.style.filter = textLogoImg.dataset.lightFilter;
      return;
    }

    const candidateUrl = `${dirPrefix}literary-lions-text-white.png`;
    const probe = new Image();
    probe.onload = () => {
      textLogoImg.style.filter = "";
      textLogoImg.setAttribute("src", candidateUrl);
    };
    probe.onerror = () => {
      textLogoImg.setAttribute("src", lightSrc);
      textLogoImg.style.filter = "brightness(0) invert(1)";
    };
    probe.src = candidateUrl;
    return;
  }

  // Fallback when header uses HTML text ("LITERARY LIONS")
  const brandCandidates = Array.from(header.querySelectorAll("span, div, h1, a")).filter(el => {
    if (el.closest("#headerActions")) return false;
    const txt = (el.textContent || "").trim().toUpperCase();
    return (
      (txt.includes("LITERARY") && txt.includes("LIONS") && el.children.length <= 2) ||
      el.dataset.lightHtml
    );
  });

  const brandTextEl = brandCandidates[brandCandidates.length - 1];
  if (!brandTextEl) return;

  if (!brandTextEl.dataset.lightHtml) {
    brandTextEl.dataset.lightHtml = brandTextEl.innerHTML;
  }

  if (!isDarkMode) {
    brandTextEl.innerHTML = brandTextEl.dataset.lightHtml;
    brandTextEl.style.color = "";
    return;
  }

  const candidatePaths = [
    "literary-lions-text-white.png",
    "/literary-lions-text-white.png",
    "/static/literary-lions-text-white.png",
    "static/literary-lions-text-white.png",
    "assets/literary-lions-text-white.png",
    "images/literary-lions-text-white.png"
  ];

  let pathIndex = 0;
  const tryNextPath = () => {
    if (pathIndex >= candidatePaths.length) {
      brandTextEl.innerHTML = brandTextEl.dataset.lightHtml;
      brandTextEl.style.color = "#F5E6D8";
      return;
    }
    const testUrl = candidatePaths[pathIndex++];
    const probe = new Image();
    probe.onload = () => {
      if (isDarkMode) {
        brandTextEl.innerHTML = `<img src="${testUrl}" data-injected-by-theme="true" alt="Literary Lions" class="h-8 w-auto object-contain transition-opacity duration-300" />`;
      }
    };
    probe.onerror = tryNextPath;
    probe.src = testUrl;
  };

  tryNextPath();
}

// ==========================================
// INJECT MODALS & VALIDATION UI HOOKS
// ==========================================
function injectDynamicModalsAndHooks() {
  // 0. Enhance #newPostModal with live title character counter (max 100) & error banner
  const postTitleInput = document.getElementById("postTitleInput");
  if (postTitleInput && !document.getElementById("postTitleCharCounter")) {
    // Remove any silent maxlength attribute so user can see why >100 chars is invalid, or guide them live
    postTitleInput.removeAttribute("maxlength");

    const counterRow = document.createElement("div");
    counterRow.className = "flex items-center justify-between mt-1 text-[11px]";
    counterRow.innerHTML = `
      <span id="postTitleHint" class="text-plum/60">Title must be between 1 and 100 characters.</span>
      <span id="postTitleCharCounter" class="font-semibold text-plum/65">0 / 100</span>
    `;
    postTitleInput.parentNode.appendChild(counterRow);

    postTitleInput.addEventListener("input", () => {
      const len = Array.from(postTitleInput.value.trim()).length;
      const counterEl = document.getElementById("postTitleCharCounter");
      const errBox = document.getElementById("newPostErrorBox");
      if (counterEl) {
        counterEl.textContent = `${len} / 100`;
        if (len > 100) {
          counterEl.className = "font-bold text-red-600";
        } else {
          counterEl.className = "font-semibold text-plum/65";
        }
      }
      if (len <= 100 && errBox) {
        errBox.classList.add("hidden");
      }
    });

    const formEl = postTitleInput.closest("form");
    if (formEl && !document.getElementById("newPostErrorBox")) {
      const errBanner = document.createElement("div");
      errBanner.id = "newPostErrorBox";
      errBanner.className = "hidden p-3 rounded-lg bg-red-600/15 border border-red-600 text-red-700 dark:text-red-300 text-xs font-semibold mb-3";
      formEl.insertBefore(errBanner, formEl.firstChild);
    }
  }

  // Enhance Avatar Edit Section with an explicit validation feedback box
  const editAvatarInput = document.getElementById("editAvatarInput");
  if (editAvatarInput && !document.getElementById("avatarValidationErrorBox")) {
    const avatarErr = document.createElement("div");
    avatarErr.id = "avatarValidationErrorBox";
    avatarErr.className = "hidden mt-2 p-2.5 rounded-lg bg-red-600/15 border border-red-600 text-red-700 text-xs font-semibold";
    editAvatarInput.parentNode.appendChild(avatarErr);
  }

  // 1. Avatar Cropper Modal
  if (!document.getElementById("cropModal")) {
    const cropDiv = document.createElement("div");
    cropDiv.id = "cropModal";
    cropDiv.className = "hidden fixed inset-0 z-50 flex items-center justify-center bg-plum/60 backdrop-blur-xs p-4";
    cropDiv.innerHTML = `
      <div class="bg-card modal-spring-enter w-full max-w-md rounded-2xl p-6 border border-plum/15 shadow-xl text-plum">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-serif text-lg font-normal">Crop Profile Picture</h3>
          <button type="button" onclick="closeCropModal()" class="text-plum/50 hover:text-plum">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
        <div class="flex flex-col items-center justify-center gap-4">
          <div class="relative w-48 h-48 rounded-full overflow-hidden border-2 border-plum/20 bg-stone/50 shadow-inner">
            <canvas id="cropCanvas" width="192" height="192" class="cursor-grab active:grabbing"></canvas>
          </div>
          <p class="text-[11px] text-plum/60 text-center">Drag to reposition and scroll mouse wheel to zoom.</p>
          <div id="cropModalErrorBox" class="hidden w-full p-2.5 rounded-lg bg-red-600/15 border border-red-600 text-red-700 text-xs font-semibold text-center"></div>
          <div class="flex items-center gap-2 w-full pt-2">
            <button type="button" onclick="closeCropModal()" class="flex-1 py-2 rounded-lg border border-plum/20 text-xs font-semibold text-plum hover:bg-stone/30 transition">Cancel</button>
            <button type="button" onclick="confirmCropAndUpload()" class="flex-1 py-2 rounded-lg bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition">Save & Apply</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(cropDiv);
  }

  // 2. Sticky Note Creator Modal
  if (!document.getElementById("stickyNoteModal")) {
    const stickyDiv = document.createElement("div");
    stickyDiv.id = "stickyNoteModal";
    stickyDiv.className = "hidden fixed inset-0 z-50 flex items-center justify-center bg-plum/60 backdrop-blur-xs p-4";
    stickyDiv.innerHTML = `
      <div class="bg-card modal-spring-enter w-full max-w-lg rounded-2xl p-6 border border-plum/15 shadow-xl text-plum">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <i data-lucide="sticky-note" class="w-5 h-5 text-plum"></i>
            <h3 class="font-serif text-xl font-normal">New Reading Shelf Sticky Note</h3>
          </div>
          <button type="button" onclick="closeStickyNoteModal()" class="text-plum/50 hover:text-plum">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <form onsubmit="handleCreateStickyNote(event)" class="space-y-3.5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-semibold text-plum/75 mb-1">Book & Page Reference</label>
              <input
                type="text"
                id="stickyBookInput"
                required
                placeholder="e.g. Dune — Frank Herbert (p. 112)"
                class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none"
              />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-plum/75 mb-1">Tag Name</label>
              <input
                type="text"
                id="stickyTagInput"
                required
                value="Key Quote"
                placeholder="e.g. Character Study, Key Quote, Lore"
                class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-semibold text-plum/75 mb-1.5">Choose Tag Category & Note Color</label>
            <div class="flex flex-wrap items-center gap-2" id="stickyColorPicker">
              ${STICKY_COLOR_KEYS.map(key => `
                <button
                  type="button"
                  onclick="selectStickyModalColor('${key}', '${STICKY_COLORS[key].defaultTag}')"
                  id="sticky-swatch-${key}"
                  style="background-color: ${STICKY_COLORS[key].bg}; border-color: ${STICKY_COLORS[key].border}; color:${STICKY_COLORS[key].text};"
                  class="px-2.5 py-1 rounded-lg border-2 text-[11px] font-bold transition transform hover:scale-105 ${key === 'amber' ? 'ring-2 ring-plum scale-105' : 'opacity-80'}"
                >
                  ${STICKY_COLORS[key].defaultTag}
                </button>
              `).join("")}
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-semibold text-plum/75 mb-1.5">Note Visibility</label>
            <select id="stickyVisibilitySelect" class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum font-semibold focus:outline-none">
              <option value="public">🌐 Public (Visible on your profile)</option>
              <option value="private">🔒 Private (Only visible to you)</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-semibold text-plum/75 mb-1">Margin Annotation / Quote</label>
            <textarea
              id="stickyTextInput"
              rows="3"
              required
              placeholder="Write your reflection, literary note, or favorite quote..."
              class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum font-editorial focus:outline-none"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button type="button" onclick="closeStickyNoteModal()" class="px-4 py-2 rounded-lg border border-plum/20 text-xs font-semibold text-plum hover:bg-stone/30 transition">Cancel</button>
            <button type="submit" class="px-5 py-2 rounded-lg bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition">Pin to Reading Shelf</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(stickyDiv);
  }

  // 3. Private Messages Modal
  if (!document.getElementById("messagesModal")) {
    const dmDiv = document.createElement("div");
    dmDiv.id = "messagesModal";
    dmDiv.className = "hidden fixed inset-0 z-50 flex items-center justify-center bg-plum/60 backdrop-blur-xs p-4";
    dmDiv.innerHTML = `
      <div class="bg-card modal-spring-enter w-full max-w-4xl h-[540px] rounded-2xl border border-plum/15 shadow-2xl text-plum flex flex-col overflow-hidden">
        <div class="px-5 py-3.5 bg-apricot/45 border-b border-plum/10 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i data-lucide="mail" class="w-4 h-4 text-plum"></i>
            <h3 class="font-serif text-lg font-normal">Literary Lions — Private Correspondence</h3>
          </div>
          <button type="button" onclick="closeMessagesModal()" class="p-1 text-plum/60 hover:text-plum">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="flex-1 flex overflow-hidden">
          <div class="w-64 sm:w-72 border-r border-plum/10 flex flex-col bg-peach/30">
            <div class="p-3 border-b border-plum/10">
              <label class="block text-[10px] font-bold uppercase tracking-wider text-plum/60 mb-1">Start or Switch Chat</label>
              <select id="dmMemberSelect" onchange="selectDmConversation(this.value)" class="w-full px-2.5 py-1.5 rounded-lg bg-white border border-plum/15 text-xs text-plum focus:outline-none">
                ${Object.keys(memberDirectory).sort().map(u => `<option value="${u}">@${u} —${memberDirectory[u].rank}</option>`).join("")}
              </select>
            </div>
            <div id="dmThreadsList" class="flex-1 overflow-y-auto divide-y divide-plum/5"></div>
          </div>

          <div class="flex-1 flex flex-col bg-white/50">
            <div id="dmActiveHeader" class="px-4 py-3 border-b border-plum/10 flex items-center justify-between bg-white/70"></div>
            <div id="dmMessagesContainer" class="flex-1 p-4 overflow-y-auto space-y-3"></div>
            <form onsubmit="handleSendPrivateMessage(event)" class="p-3 border-t border-plum/10 bg-white/80 flex items-center gap-2">
              <input
                type="text"
                id="dmMessageInput"
                placeholder="Write a private message..."
                required
                class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-plum/20 text-xs text-plum focus:outline-none"
              />
              <button type="submit" class="px-4 py-2 rounded-xl bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition inline-flex items-center gap-1.5">
                <i data-lucide="send" class="w-3.5 h-3.5"></i>
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(dmDiv);
  }
}
