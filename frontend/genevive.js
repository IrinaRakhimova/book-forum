// ==========================================
// GENEVIVE AI LIBRARIAN (gemini-3.6-flash)
// ==========================================
const GEMINI_STORAGE_KEY = "LITERARY_LIONS_GEMINI_KEY";
const GEMINI_MODEL = "gemini-3.6-flash";

function getGeminiApiKey() {
  return (localStorage.getItem(GEMINI_STORAGE_KEY) || "").trim();
}

function configureGeminiKey() {
  const current = getGeminiApiKey();
  const input = prompt(
    "Enter your Google Gemini API Key (starts with AIzaSy...):\nLeave empty to clear and use offline curated responses.",
    current
  );
  if (input === null) return;
  const cleaned = input.trim().replace(/^["']|["']$/g, "");
  if (cleaned) {
    localStorage.setItem(GEMINI_STORAGE_KEY, cleaned);
    alert("Genevive API key saved in localStorage!");
  } else {
    localStorage.removeItem(GEMINI_STORAGE_KEY);
    alert("API key cleared. Genevive is now in offline curated mode.");
  }
}

function openGeneviveModal() {
  document.getElementById("geneviveModal").classList.remove("hidden");
}

function closeGeneviveModal() {
  document.getElementById("geneviveModal").classList.add("hidden");
}

async function callGeminiAPI(promptText) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text: "You are Genevive, the warm, erudite resident AI Librarian and literary curator of the Literary Lions book club. Offer insightful, concise literary analysis (2 to 3 short paragraphs) referencing themes, historical context, and prose style."
        }]
      },
      contents: [{ parts: [{ text: promptText }] }]
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Failed to reach Gemini API");
  }
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function requestGeneviveTake(postId) {
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const box = document.getElementById(`geneviveTakeBox-${postId}`);
  if (post.geneviveTake) {
    box.classList.toggle("hidden");
    return;
  }

  box.classList.remove("hidden");
  box.innerHTML = `<span class="italic text-plum/70">Genevive is reviewing the margins of "${post.title}"...</span>`;

  try {
    const liveResponse = await callGeminiAPI(
      `Provide "Genevive's Take" on this book club thread:\nTitle: ${post.title}\nCategory: ${post.category}\nPost by @${post.author}: ${post.content}`
    );

    if (liveResponse) {
      post.geneviveTake = `
        <div class="font-sans font-bold text-[11px] uppercase tracking-wider text-plum mb-1 flex items-center gap-1.5">
          <span>✨ Genevive's Take • Resident Curator</span>
        </div>
        <p>${liveResponse.replace(/\n+/g, "</p><p class='mt-2'>")}</p>
      `;
    } else {
      post.geneviveTake = `
        <div class="font-sans font-bold text-[11px] uppercase tracking-wider text-plum mb-1 flex items-center justify-between">
          <span>✨ Genevive's Take • Resident Curator</span>
          <button onclick="openGeneviveModal(); configureGeminiKey();" class="underline text-[10px]">Add API Key for Live AI</button>
        </div>
        <p><strong>Dialectic Perspective:</strong> @${post.author}'s thesis highlights the tension between form and psychological weight in <em>${post.category}</em>. Notice how the text invites the reader to participate in what remains unsaid between the lines.</p>
      `;
    }
  } catch (err) {
    post.geneviveTake = `<p class="text-red-900">Error consulting Genevive: ${err.message}</p>`;
  }

  box.innerHTML = post.geneviveTake;
}

async function handleLibrarianConsult(event) {
  event.preventDefault();
  const input = document.getElementById("geneviveQueryInput");
  const output = document.getElementById("geneviveOutput");
  const query = input.value.trim();
  if (!query) return;

  output.innerHTML = `<p class="italic text-plum/70">Genevive is searching the literary archives for "${query}"...</p>`;
  input.value = "";

  try {
    const answer = await callGeminiAPI(query);
    if (answer) {
      output.innerHTML = `<div class="space-y-2"><p>${answer.replace(/\n+/g, "</p><p>")}</p></div>`;
    } else {
      output.innerHTML = `
        <p><strong>Curated Note on "${query}":</strong> To enable live responses powered by <code>${GEMINI_MODEL}</code>, click the <strong>Key icon</strong> in the top-right corner of this window and paste your Gemini API key.</p>
      `;
    }
  } catch (err) {
    output.innerHTML = `<p class="text-red-900 font-sans text-xs">Error consulting Genevive: ${err.message}</p>`;
  }
}

async function sparkPostWithGenevive() {
  const title = document.getElementById("postTitleInput").value.trim() || "classic and modern literature";
  const book = document.getElementById("postBookInput").value.trim();
  const textarea = document.getElementById("postContentInput");

  textarea.value = "Genevive is drafting a discussion thesis...";
  try {
    const spark = await callGeminiAPI(
      `Draft a thought-provoking 3-sentence book club discussion starter about "${title}" ${book ? `referencing ${book}` : ""}.`
    );
    if (spark) {
      textarea.value = spark;
    } else {
      textarea.value = `What struck me most while reading ${book || "this work"} is how the narrative structure mirrors the protagonist's internal conflict. How do we interpret the turning point in the middle chapters—as a moment of agency, or of inevitability?`;
    }
  } catch (err) {
    textarea.value = `Error sparking prompt: ${err.message}`;
  }
}
