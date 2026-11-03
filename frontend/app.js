// ==========================================
// STATE & INITIAL DATA
// ==========================================
const CATEGORIES_MAP = {
  "All Literature": 0,
  "Classic Literature": 1,
  "Sci-Fi & Speculative": 2,
  "Modern Fiction": 3,
  "Poetry": 4,
  "Philosophy": 5,
  "History & Memoir": 6
};

const CATEGORIES = Object.keys(CATEGORIES_MAP);

const STICKY_COLORS = {
  amber: {
    name: "Classic Gold",
    defaultTag: "Key Quote",
    bg: "#fef3c7",
    border: "#f59e0b",
    text: "#451a03",
    badgeBg: "#fde68a",
    badgeText: "#78350f",
    darkBg: "#3b2a14",
    darkBorder: "#d97706",
    darkText: "#fef3c7",
    darkBadgeBg: "#78350f",
    darkBadgeText: "#fde68a"
  },
  rose: {
    name: "Tudor Rose",
    defaultTag: "Character Study",
    bg: "#ffe4e6",
    border: "#f43f5e",
    text: "#4c0519",
    badgeBg: "#fecdd3",
    badgeText: "#881337",
    darkBg: "#3d1622",
    darkBorder: "#e11d48",
    darkText: "#ffe4e6",
    darkBadgeBg: "#881337",
    darkBadgeText: "#fecdd3"
  },
  sage: {
    name: "Botanical Sage",
    defaultTag: "Ecology & Lore",
    bg: "#d1fae5",
    border: "#10b981",
    text: "#064e3b",
    badgeBg: "#a7f3d0",
    badgeText: "#065f46",
    darkBg: "#133329",
    darkBorder: "#10b981",
    darkText: "#d1fae5",
    darkBadgeBg: "#065f46",
    darkBadgeText: "#a7f3d0"
  },
  sky: {
    name: "Celestial Blue",
    defaultTag: "Stoic Practice",
    bg: "#e0f2fe",
    border: "#0ea5e9",
    text: "#0c4a6e",
    badgeBg: "#bae6fd",
    badgeText: "#075985",
    darkBg: "#142a3d",
    darkBorder: "#0ea5e9",
    darkText: "#e0f2fe",
    darkBadgeBg: "#075985",
    darkBadgeText: "#bae6fd"
  },
  lavender: {
    name: "Metaphysical Violet",
    defaultTag: "Metaphysics",
    bg: "#f3e8ff",
    border: "#a855f7",
    text: "#3b0764",
    badgeBg: "#e9d5ff",
    badgeText: "#581c87",
    darkBg: "#2e1642",
    darkBorder: "#a855f7",
    darkText: "#f3e8ff",
    darkBadgeBg: "#581c87",
    darkBadgeText: "#e9d5ff"
  },
  apricot: {
    name: "Parchment Apricot",
    defaultTag: "Personal Draft",
    bg: "#f5dec9",
    border: "#b48a64",
    text: "#361D2E",
    badgeBg: "#e5be9e",
    badgeText: "#361D2E",
    darkBg: "#38241e",
    darkBorder: "#c89d7c",
    darkText: "#f5dec9",
    darkBadgeBg: "#57382e",
    darkBadgeText: "#f5dec9"
  }
};

const STICKY_COLOR_KEYS = Object.keys(STICKY_COLORS);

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
let deletedPostIds = new Set(JSON.parse(localStorage.getItem("ll_deleted_posts") || "[]"));
let editedPostsStore = JSON.parse(localStorage.getItem("ll_edited_posts") || "{}");
let localCommentsStore = JSON.parse(localStorage.getItem("ll_comments_store") || "{}");
let localPostLikesStore = JSON.parse(localStorage.getItem("ll_post_likes") || "{}");
let localCreatedPosts = [];
let localPostBookStore = JSON.parse(localStorage.getItem("ll_post_books") || "{}");
let externalBookCache = JSON.parse(localStorage.getItem("ll_book_meta_cache") || "{}");

// ==========================================
// 30 DISTINCT LITERARY FORUM MEMBERS
// ==========================================
const memberDirectory = {
  clara_m: { user_id: 101, username: "clara_m", rank: "Resident Scholar", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80", bio: "Eco-critic and speculative fiction archivist tracing climate motifs from 1960s New Wave sci-fi to planetary literature.", currentBook: "Dune Messiah — Frank Herbert" },
  eliot_reads: { user_id: 102, username: "eliot_reads", rank: "Gothic Connoisseur", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80", bio: "Exploring domestic architecture, uncanny geometry, and psychological space in 20th-century gothic fiction.", currentBook: "We Have Always Lived in the Castle — Shirley Jackson" },
  john_donne_fan: { user_id: 103, username: "john_donne_fan", rank: "Lyric Historian", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80", bio: "Devoted to 17th-century metaphysical poetry, prosody, and the acoustic power of the caesura.", currentBook: "Songs and Sonnets — John Donne" },
  sanguinius_ix: { user_id: 104, username: "sanguinius_ix", rank: "High Lorekeeper", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80", bio: "Chronicler of grimdark operatic sci-fi, tragic siege warfare, and mythic archetypes in speculative sagas.", currentBook: "Echoes of Eternity — Aaron Dembski-Bowden" },
  borges_labyrinth: { user_id: 105, username: "borges_labyrinth", rank: "Archivist of Babel", avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80", bio: "Collector of infinite libraries, recursive mirrors, and metaphysical parables.", currentBook: "Ficciones — Jorge Luis Borges" },
  woolf_stream: { user_id: 106, username: "woolf_stream", rank: "Modernist Fellow", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80", bio: "Investigating interior monologue, temporal elasticity, and post-war London in modernist prose.", currentBook: "To the Lighthouse — Virginia Woolf" },
  tolkien_philologist: { user_id: 107, username: "tolkien_philologist", rank: "Mythopoetic Scribe", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80", bio: "Constructed languages, Anglo-Saxon alliterative metre, and deep worldbuilding.", currentBook: "The Silmarillion — J.R.R. Tolkien" },
  kafka_metamorphic: { user_id: 108, username: "kafka_metamorphic", rank: "Absurdist Critic", avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=120&auto=format&fit=crop&q=80", bio: "Bureaucratic labyrinths, existential estrangement, and Central European parables.", currentBook: "The Trial — Franz Kafka" },
  ursula_hainish: { user_id: 109, username: "ursula_hainish", rank: "Anthropological Dreamer", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80", bio: "Taoist equilibrium, anarchist utopias, and soft-science speculative ethnography.", currentBook: "The Dispossessed — Ursula K. Le Guin" },
  dostoevsky_notes: { user_id: 110, username: "dostoevsky_notes", rank: "Dialectical Thinker", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80", bio: "Polyphonic novels, moral psychology, and 19th-century St. Petersburg realism.", currentBook: "The Brothers Karamazov — Fyodor Dostoevsky" },
  sappho_fragments: { user_id: 111, username: "sappho_fragments", rank: "Classical Quantitative", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80", bio: "Translating papyrus fragments, Aeolic lyric meter, and ancient Mediterranean poetics.", currentBook: "If Not, Winter — Sappho (trans. Anne Carson)" },
  camus_absurd: { user_id: 112, username: "camus_absurd", rank: "Mediterranean Stoic", avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80", bio: "Revolt, solar lucidity, and philosophical fiction between Algiers and Paris.", currentBook: "The Plague — Albert Camus" },
  austen_irony: { user_id: 113, username: "austen_irony", rank: "Regency Observer", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80", bio: "Free indirect discourse, social comedy, and the economics of Regency drawing rooms.", currentBook: "Persuasion — Jane Austen" },
  morrison_song: { user_id: 114, username: "morrison_song", rank: "American Canonist", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=120&auto=format&fit=crop&q=80", bio: "Memory, ancestral haunting, and lyric cadence in American historical fiction.", currentBook: "Beloved — Toni Morrison" },
  marquez_macondo: { user_id: 115, username: "marquez_macondo", rank: "Magical Realist", avatar: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=120&auto=format&fit=crop&q=80", bio: "Multi-generational chronicles, cyclical time, and Latin American literary boom classics.", currentBook: "One Hundred Years of Solitude — Gabriel García Márquez" },
  plato_cave: { user_id: 116, username: "plato_cave", rank: "Symposium Host", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80", bio: "Socratic elenchus, ancient epistemology, and the quarrel between poetry and philosophy.", currentBook: "The Republic — Plato" },
  rilke_elegy: { user_id: 117, username: "rilke_elegy", rank: "Orphic Poet", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80", bio: "Dinggedichte, angelic terrible beauty, and German Symbolist verse.", currentBook: "Duino Elegies — Rainer Maria Rilke" },
  asimov_psychohistory: { user_id: 118, username: "asimov_psychohistory", rank: "Galactic Mathematician", avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&auto=format&fit=crop&q=80", bio: "Golden Age hard sci-fi, civilizational cycles, and positronic ethics.", currentBook: "Foundation and Empire — Isaac Asimov" },
  shelley_prometheus: { user_id: 119, username: "shelley_prometheus", rank: "Romantic Radical", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80", bio: "Villa Diodati ghost stories, Alpine sublime, and early scientific hubris.", currentBook: "Frankenstein (1818 Text) — Mary Shelley" },
  butler_parable: { user_id: 120, username: "butler_parable", rank: "Afrofuturist Visionary", avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=120&auto=format&fit=crop&q=80", bio: "Symbiosis, biological adaptation, and resilience in near-future dystopias.", currentBook: "Parable of the Sower — Octavia E. Butler" },
  hemingway_iceberg: { user_id: 121, username: "hemingway_iceberg", rank: "Minimalist Stylist", avatar: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=120&auto=format&fit=crop&q=80", bio: "The dignity of movement of an iceberg is due to only one-eighth of it being above water.", currentBook: "The Sun Also Rises — Ernest Hemingway" },
  dickinson_dash: { user_id: 122, username: "dickinson_dash", rank: "Amherst Recluse", avatar: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=120&auto=format&fit=crop&q=80", bio: "Slant rhyme, hymn meter subversion, and herbarium manuscripts.", currentBook: "The Poems of Emily Dickinson — R.W. Franklin Ed." },
  nietzsche_mountain: { user_id: 123, username: "nietzsche_mountain", rank: "Genealogist", avatar: "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=120&auto=format&fit=crop&q=80", bio: "Aphoristic style, tragic affirmation, and philological critique.", currentBook: "The Gay Science — Friedrich Nietzsche" },
  aurelius_stoic: { user_id: 124, username: "aurelius_stoic", rank: "Citizen of the Cosmos", avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=120&auto=format&fit=crop&q=80", bio: "Late antique Roman history, Logos, and notebooks written on the Danube frontier.", currentBook: "Meditations — Marcus Aurelius" },
  herodotus_inquiry: { user_id: 125, username: "herodotus_inquiry", rank: "Chronicler of Worlds", avatar: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=120&auto=format&fit=crop&q=80", bio: "Oral historiography, ancient ethnography, and the Greco-Persian wars.", currentBook: "The Histories — Herodotus" },
  murakami_well: { user_id: 126, username: "murakami_well", rank: "Nocturnal Listener", avatar: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=120&auto=format&fit=crop&q=80", bio: "Jazz records, parallel Tokyo subways, and surrealist melancholy.", currentBook: "The Wind-Up Bird Chronicle — Haruki Murakami" },
  atwood_gilead: { user_id: 127, username: "atwood_gilead", rank: "Speculative Archivist", avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=120&auto=format&fit=crop&q=80", bio: "Historical témoignage, feminist dystopia, and Canadian wilderness gothic.", currentBook: "The Blind Assassin — Margaret Atwood" },
  zweig_yesterday: { user_id: 128, username: "zweig_yesterday", rank: "European Biographer", avatar: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=120&auto=format&fit=crop&q=80", bio: "Fin-de-siècle Vienna memoirs, psychological novellas, and Stefan Zweig studies.", currentBook: "The World of Yesterday — Stefan Zweig" },
  liu_threebody: { user_id: 129, username: "liu_threebody", rank: "Cosmic Sociologist", avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=120&auto=format&fit=crop&q=80", bio: "Dark Forest deterrence, relativistic astrophysics, and hard speculative scale.", currentBook: "The Dark Forest — Cixin Liu" },
  spinoza_lens: { user_id: 130, username: "spinoza_lens", rank: "Geometric Rationalist", avatar: "https://images.unsplash.com/photo-1499996860823-5214fcc65f8f?w=120&auto=format&fit=crop&q=80", bio: "Early Enlightenment metaphysics, conatus, and affect theory.", currentBook: "Ethics — Baruch Spinoza" }
};

// ==========================================
// CURATED AMAZON BOOK METADATA & COVERS
// ==========================================
const BOOK_CATALOG = {
  "Dune — Frank Herbert": {
    title: "Dune (Deluxe Hardcover Edition)",
    author: "Frank Herbert",
    year: 1965,
    pages: 688,
    rating: "4.8",
    reviewsCount: "48,210",
    price: "$18.99",
    isbn: "9780441172719",
    cover: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
    synopsis: "Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the 'spice' melange, a substance capable of extending life and enhancing consciousness."
  },
  "Echoes of Eternity — Aaron Dembski-Bowden": {
    title: "Echoes of Eternity (Siege of Terra Book 7)",
    author: "Aaron Dembski-Bowden",
    year: 2022,
    pages: 560,
    rating: "4.9",
    reviewsCount: "6,430",
    price: "$17.50",
    isbn: "9781800261945",
    cover: "https://covers.openlibrary.org/b/isbn/9781800261945-L.jpg",
    synopsis: "As the walls of the Imperial Palace fall and the Warmaster's hordes breach the Sanctum Imperialis, the Great Angel Sanguinius stands alone at the Eternity Gate to hold back the darkness in the most operatic climax of the Horus Heresy."
  },
  "The Brothers Karamazov — Fyodor Dostoevsky": {
    title: "The Brothers Karamazov (Pevear & Volokhonsky Translation)",
    author: "Fyodor Dostoevsky",
    year: 1880,
    pages: 796,
    rating: "4.9",
    reviewsCount: "29,400",
    price: "$16.49",
    isbn: "9780374528379",
    cover: "https://covers.openlibrary.org/b/isbn/9780374528379-L.jpg",
    synopsis: "A passionate philosophical novel set in 19th-century Russia that enters deeply into ethical debates of God, free will, and morality through the parricide drama of Fyodor Pavlovich Karamazov and his sons Dmitri, Ivan, and Alyosha."
  },
  "Persuasion — Jane Austen": {
    title: "Persuasion (Penguin Classics Edition)",
    author: "Jane Austen",
    year: 1817,
    pages: 272,
    rating: "4.7",
    reviewsCount: "19,850",
    price: "$11.99",
    isbn: "9780141439686",
    cover: "https://covers.openlibrary.org/b/isbn/9780141439686-L.jpg",
    synopsis: "Eight years after Anne Elliot is persuaded to break off her engagement to the naval officer Frederick Wentworth, his return from the Napoleonic Wars with fortune and renown tests the endurance of love and second chances."
  },
  "Frankenstein (1818 Text) — Mary Shelley": {
    title: "Frankenstein: The 1818 Text (Oxford World's Classics)",
    author: "Mary Shelley",
    year: 1818,
    pages: 304,
    rating: "4.6",
    reviewsCount: "34,120",
    price: "$10.95",
    isbn: "9780143131847",
    cover: "https://covers.openlibrary.org/b/isbn/9780143131847-L.jpg",
    synopsis: "Victor Frankenstein's obsession with conquering death gives birth to a sentient creature whose rejection by humanity sets off a tragic pursuit from the Swiss Alps to the Arctic ice."
  },
  "The Left Hand of Darkness — Ursula K. Le Guin": {
    title: "The Left Hand of Darkness (50th Anniversary Edition)",
    author: "Ursula K. Le Guin",
    year: 1969,
    pages: 336,
    rating: "4.7",
    reviewsCount: "15,900",
    price: "$15.99",
    isbn: "9780441478125",
    cover: "https://covers.openlibrary.org/b/isbn/9780441478125-L.jpg",
    synopsis: "A lone human emissary is sent to the icy world of Gethen, where the inhabitants are ambisexual and have no fixed gender identity, forging an unforgettable bond of loyalty across the Gobrin Ice."
  },
  "The Dark Forest — Cixin Liu": {
    title: "The Dark Forest (Remembrance of Earth's Past)",
    author: "Cixin Liu",
    year: 2008,
    pages: 512,
    rating: "4.8",
    reviewsCount: "31,200",
    price: "$17.99",
    isbn: "9780765386694",
    cover: "https://covers.openlibrary.org/b/isbn/9780765386694-L.jpg",
    synopsis: "With the Trisolaran fleet four centuries away and human strategy transparent to subatomic sophon surveillance, four Wallfacers are tasked with formulating secret plans known only to their own minds."
  },
  "To the Lighthouse — Virginia Woolf": {
    title: "To the Lighthouse (Harvest Classics)",
    author: "Virginia Woolf",
    year: 1927,
    pages: 209,
    rating: "4.5",
    reviewsCount: "14,300",
    price: "$13.99",
    isbn: "9780156907392",
    cover: "https://covers.openlibrary.org/b/isbn/9780156907392-L.jpg",
    synopsis: "A landmark of high modernism following the Ramsay family's visits to the Isle of Skye between 1910 and 1920, exploring the passage of time, perception, and artistic creation."
  },
  "One Hundred Years of Solitude — Gabriel García Márquez": {
    title: "One Hundred Years of Solitude (Harper Perennial)",
    author: "Gabriel García Márquez",
    year: 1967,
    pages: 417,
    rating: "4.8",
    reviewsCount: "42,600",
    price: "$16.99",
    isbn: "9780060883287",
    cover: "https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg",
    synopsis: "The rise and fall of the mythical town of Macondo through seven generations of the Buendía family—a masterpiece of magical realism, memory, and Latin American history."
  },
  "Ficciones — Jorge Luis Borges": {
    title: "Ficciones (Grove Press Edition)",
    author: "Jorge Luis Borges",
    year: 1944,
    pages: 174,
    rating: "4.9",
    reviewsCount: "11,800",
    price: "$14.95",
    isbn: "9780802130303",
    cover: "https://covers.openlibrary.org/b/isbn/9780802130303-L.jpg",
    synopsis: "Seventeen dazzling metaphysical labyrinths—including 'The Library of Babel', 'The Garden of Forking Paths', and 'Pierre Menard, Author of the Quixote'—that forever transformed modern literature."
  },
  "Meditations — Marcus Aurelius": {
    title: "Meditations (Gregory Hays Modern Library Translation)",
    author: "Marcus Aurelius",
    year: 180,
    pages: 254,
    rating: "4.9",
    reviewsCount: "52,100",
    price: "$14.00",
    isbn: "9780812968255",
    cover: "https://covers.openlibrary.org/b/isbn/9780812968255-L.jpg",
    synopsis: "Private philosophical journals written by the Roman Emperor Marcus Aurelius while campaigning along the Danube frontier, offering timeless Stoic reflections on duty, mortality, and inner tranquility."
  },
  "The World of Yesterday — Stefan Zweig": {
    title: "The World of Yesterday: Memoirs of a European",
    author: "Stefan Zweig",
    year: 1942,
    pages: 480,
    rating: "4.8",
    reviewsCount: "8,750",
    price: "$18.95",
    isbn: "9780803226616",
    cover: "https://covers.openlibrary.org/b/isbn/9780803226616-L.jpg",
    synopsis: "Stefan Zweig's deeply moving recollection of intellectual and artistic life in golden pre-1914 Vienna and interwar Europe, composed entirely from memory in exile."
  }
};

// ==========================================
// 50 CURATED LITERARY POSTS ACROSS ALL 6 CATEGORIES
// ==========================================
const SEED_POSTS = [
  // --- CATEGORY 1: CLASSIC LITERATURE (9 Posts) ---
  { id: 1001, user_id: 110, username: "dostoevsky_notes", category_ids: [1], book_referenced: "The Brothers Karamazov — Fyodor Dostoevsky", title: "Why Ivan's 'Grand Inquisitor' remains the ultimate test of free will", content: "Even though Dostoevsky intended Zosima's life to answer Ivan's rebellion, the sheer rhetorical force of the Grand Inquisitor scene in Seville almost tips the moral scale of the entire novel. Does Alyosha's silent kiss refute the Inquisitor, or merely forgive him?", created_at: "2026-11-03 09:15", like_count: 64, dislikes: 2, comment_count: 2 },
  { id: 1002, user_id: 113, username: "austen_irony", category_ids: [1], book_referenced: "Persuasion — Jane Austen", title: "Autumnal melancholy and the revolution of free indirect style in Persuasion", content: "Unlike the sparkling epigrammatic wit of Pride and Prejudice, Persuasion feels steeped in November mist and second chances. Captain Wentworth's letter in Bath is arguably the first truly modern romantic climax in English prose.", created_at: "2026-11-02 18:40", like_count: 51, dislikes: 1, comment_count: 1 },
  { id: 1003, user_id: 119, username: "shelley_prometheus", category_ids: [1], book_referenced: "Frankenstein (1818 Text) — Mary Shelley", title: "The Creature's reading list: Paradise Lost, Plutarch, and Sorrows of Werther", content: "When the Creature discovers the leather portmanteau in the woods, his entire self-conception is forged through Milton's Satan rather than Adam. Shelley turns the gothic monster novel into a treatise on autodidactic education and abandonment.", created_at: "2026-11-02 14:20", like_count: 47, dislikes: 0, comment_count: 0 },
  { id: 1004, user_id: 102, username: "eliot_reads", category_ids: [1], book_referenced: "Wuthering Heights — Emily Brontë", title: "Chinese-box narration: Can we trust Nelly Dean as a witness?", content: "Lockwood and Nelly filter every wild passion of Catherine and Heathcliff through conventional domestic morality. Once you notice how often Nelly leaves a door ajar or withholds a letter, the entire tragedy shifts.", created_at: "2026-11-01 21:05", like_count: 39, dislikes: 2, comment_count: 0 },
  { id: 1005, user_id: 107, username: "tolkien_philologist", category_ids: [1], book_referenced: "Moby-Dick — Herman Melville", title: "Cetology chapters as epic Homeric catalogues in Moby-Dick", content: "Readers who skip the whale-anatomy chapters miss the rhythm of the book: Melville uses taxonomic exhaustion to show humanity trying—and failing—to classify the sublime leviathan before Ahab's final chase.", created_at: "2026-11-01 11:30", like_count: 58, dislikes: 3, comment_count: 0 },
  { id: 1006, user_id: 121, username: "hemingway_iceberg", category_ids: [1], book_referenced: "Anna Karenina — Leo Tolstoy", title: "Levin's mowing scene versus Anna's train platform", content: "Tolstoy balances two complete novels inside one: Anna's urban claustrophobia where every glance is scrutinized, and Levin's rhythmic immersion in physical harvest labor where thought finally dissolves into action.", created_at: "2026-10-31 16:45", like_count: 44, dislikes: 0, comment_count: 0 },
  { id: 1007, user_id: 105, username: "borges_labyrinth", category_ids: [1], book_referenced: "Don Quixote — Miguel de Cervantes", title: "When Don Quixote walks into a printing shop in Part II and sees his own book", content: "In 1615, Cervantes invented metafiction three centuries ahead of schedule. The moment Quixote critiques the unauthorized sequel to his own adventures, the boundary between reader and character vanishes forever.", created_at: "2026-10-30 19:12", like_count: 72, dislikes: 1, comment_count: 0 },
  { id: 1008, user_id: 114, username: "morrison_song", category_ids: [1], book_referenced: "Middlemarch — George Eliot", title: "The 'roar which lies on the other side of silence' in Dorothea Brooke's marriage", content: "George Eliot's psychological realism is so compassionate it hurts. Even Casaubon, trapped in his sterile Key to All Mythologies, is given a moment of devastating interior pity.", created_at: "2026-10-29 12:00", like_count: 36, dislikes: 0, comment_count: 0 },
  { id: 1009, user_id: 128, username: "zweig_yesterday", category_ids: [1], book_referenced: "The Count of Monte Cristo — Alexandre Dumas", title: "Edmond Dantès and the exact moment providence turns into hubris", content: "For 800 pages we cheer every intricate trap Monte Cristo springs on Villefort, Danglars, and Morcerf—until young Édouard's death forces Dantès to realize he is not the hand of God.", created_at: "2026-10-28 08:50", like_count: 61, dislikes: 1, comment_count: 0 },

  // --- CATEGORY 2: SCI-FI & SPECULATIVE (9 Posts) ---
  { id: 1010, user_id: 104, username: "sanguinius_ix", category_ids: [2], book_referenced: "Echoes of Eternity — Aaron Dembski-Bowden", title: "Sanguinius at the Eternity Gate: Tragedy when foresight strips away hope", content: "What makes Sanguinius's defense of the Sanctum Imperialis so devastating isn't his martial perfection—it's that his prophetic sight guarantees he knows how and when he will die, making every speech on the walls an act of defiant grace.", created_at: "2026-11-03 10:05", like_count: 92, dislikes: 1, comment_count: 2 },
  { id: 1011, user_id: 101, username: "clara_m", category_ids: [2], book_referenced: "Dune — Frank Herbert", title: "Hydraulic despotism and Liet-Kynes's ecological liturgy on Arrakis", content: "Herbert structured Dune around resource scarcity and desert hydrology. When you read Appendix I alongside Paul's rise, you realize the real protagonist of the novel is the planetary biosphere of Arrakis itself.", created_at: "2026-11-02 20:15", like_count: 84, dislikes: 2, comment_count: 1 },
  { id: 1012, user_id: 109, username: "ursula_hainish", category_ids: [2], book_referenced: "The Left Hand of Darkness — Ursula K. Le Guin", title: "Winter on Gethen: How ambisexuality reshapes political diplomacy", content: "Genly Ai's inability to categorize Estraven through binary gender norms mirrors his inability to understand shifgrethor. The trek across the Gobrin Ice is where politics finally gives way to personal kinship.", created_at: "2026-11-02 15:10", like_count: 67, dislikes: 0, comment_count: 0 },
  { id: 1013, user_id: 129, username: "liu_threebody", category_ids: [2], book_referenced: "The Dark Forest — Cixin Liu", title: "Cosmic sociology's two axioms and the terrifying logic of the Teardrop probe", content: "Luo Ji's realization on the frozen lake—that the universe is a dark forest where every civilization is an armed hunter—turns the Fermi Paradox from a curiosity into an existential horror story.", created_at: "2026-11-01 22:30", like_count: 79, dislikes: 3, comment_count: 0 },
  { id: 1014, user_id: 118, username: "asimov_psychohistory", category_ids: [2], book_referenced: "Foundation and Empire — Isaac Asimov", title: "The Mule as the ultimate black swan against Hari Seldon's statistical history", content: "Seldon's psychohistory works only when populations behave like gas molecules in kinetic theory. A single mutant capable of emotional manipulation shatters centuries of mathematical determinism.", created_at: "2026-10-31 18:00", like_count: 53, dislikes: 1, comment_count: 0 },
  { id: 1015, user_id: 120, username: "butler_parable", category_ids: [2], book_referenced: "Parable of the Sower — Octavia E. Butler", title: "Earthseed's central verse: 'All that you touch You Change'", content: "Lauren Olamina doesn't build a religion of comfort; she builds a survival manual for climate and social collapse along the California highway. Hyperempathy as both a disability and a moral compass is brilliant.", created_at: "2026-10-30 14:25", like_count: 62, dislikes: 0, comment_count: 0 },
  { id: 1016, user_id: 107, username: "tolkien_philologist", category_ids: [2], book_referenced: "The Book of the New Sun — Gene Wolfe", title: "Severian's eidetic memory versus his reliability as a narrator", content: "Gene Wolfe hides a dying-earth science fiction world inside medieval torturer guild terminology: 'fuligin' cloaks, 'destriers' with claws, and towers that are actually grounded ancient starships.", created_at: "2026-10-29 19:40", like_count: 49, dislikes: 1, comment_count: 0 },
  { id: 1017, user_id: 127, username: "atwood_gilead", category_ids: [2], book_referenced: "Solaris — Stanisław Lem", title: "Can humanity ever communicate with a truly non-anthropomorphic intelligence?", content: "The protoplasmic ocean of Solaris doesn't want to conquer or converse with us; by materializing Kelvin's deepest repressed guilt in Harey, Lem shows that explorers in space only ever find mirrors of themselves.", created_at: "2026-10-28 11:15", like_count: 56, dislikes: 0, comment_count: 0 },
  { id: 1018, user_id: 104, username: "sanguinius_ix", category_ids: [2], book_referenced: "Horus Rising — Dan Abnett", title: "'I was there, the day Horus slew the Emperor': The greatest opening line in tie-in fiction", content: "Abnett subverts 30 years of mythic tabletop lore in a single sentence with Garviel Loken on Sixty-Three-Nineteen, turning a foregone galactic civil war into an intimate brotherhood tragedy.", created_at: "2026-10-27 16:05", like_count: 88, dislikes: 2, comment_count: 0 },

  // --- CATEGORY 3: MODERN FICTION (8 Posts) ---
  { id: 1019, user_id: 106, username: "woolf_stream", category_ids: [3], book_referenced: "To the Lighthouse — Virginia Woolf", title: "The 'Time Passes' middle section as the hinge of 20th-century fiction", content: "In twenty pages, brackets casually announce deaths and World War I while wind and darkness reclaim the Ramsay summer house in the Hebrides. Human plot becomes a footnote to time.", created_at: "2026-11-03 08:20", like_count: 59, dislikes: 1, comment_count: 1 },
  { id: 1020, user_id: 115, username: "marquez_macondo", category_ids: [3], book_referenced: "One Hundred Years of Solitude — Gabriel García Márquez", title: "Insomnia plague and the erasure of memory in Macondo", content: "When José Arcadio Buendía labels every object with its name and use—'This is the cow, she must be milked every morning'—Márquez anticipates how societies lose historical consciousness long before the banana company massacre.", created_at: "2026-11-02 17:10", like_count: 74, dislikes: 0, comment_count: 0 },
  { id: 1021, user_id: 108, username: "kafka_metamorphic", category_ids: [3], book_referenced: "The Trial — Franz Kafka", title: "Why the parable 'Before the Law' in the Cathedral chapter contains the whole novel", content: "The countryman waits his entire life beside an open gate meant only for him. When the priest and Josef K. debate six contradictory interpretations of the doorkeeper's honesty, interpretation itself becomes the trap.", created_at: "2026-11-01 19:50", like_count: 63, dislikes: 1, comment_count: 0 },
  { id: 1022, user_id: 114, username: "morrison_song", category_ids: [3], book_referenced: "Beloved — Toni Morrison", title: "Rememory as a physical place you can bump into in 124 Bluestone Road", content: "Sethe's concept of 'rememory' treats trauma not as a subjective recollection, but as an objective landscape waiting in the world even after the house is gone.", created_at: "2026-10-31 13:40", like_count: 68, dislikes: 0, comment_count: 0 },
  { id: 1023, user_id: 126, username: "murakami_well", category_ids: [3], book_referenced: "The Wind-Up Bird Chronicle — Haruki Murakami", title: "Sitting at the bottom of a dry well in suburban Tokyo", content: "Toru Okada's descent into the abandoned neighborhood well connects a missing cat and a quiet marriage crisis directly to the haunted geopolitical violence of the 1939 Nomonhan border war.", created_at: "2026-10-30 21:00", like_count: 45, dislikes: 2, comment_count: 0 },
  { id: 1024, user_id: 105, username: "borges_labyrinth", category_ids: [3], book_referenced: "Ficciones — Jorge Luis Borges", title: "'Pierre Menard, Author of the Quixote' and how context rewrites identical words", content: "Menard doesn't want to copy Cervantes; he wants to write word-for-word identical chapters in the 20th century, proving that the same sentence means something completely different three hundred years later.", created_at: "2026-10-29 15:20", like_count: 77, dislikes: 0, comment_count: 0 },
  { id: 1025, user_id: 121, username: "hemingway_iceberg", category_ids: [3], book_referenced: "The Sun Also Rises — Ernest Hemingway", title: "What goes unsaid over trout fishing at Burguete", content: "After the frantic café cynicism of Paris and before the bullrings of Pamplona, those five quiet days of cold river water between Jake and Bill contain the emotional heart of the Lost Generation.", created_at: "2026-10-28 14:10", like_count: 41, dislikes: 1, comment_count: 0 },
  { id: 1026, user_id: 102, username: "eliot_reads", category_ids: [3], book_referenced: "We Have Always Lived in the Castle — Shirley Jackson", title: "Merricat Blackwood's protective magic and the terror of small-town charity", content: "Shirley Jackson makes us root for Merricat nailing books to trees and burying silver dollars, until we realize how thin the membrane is between sanctuary and self-imprisonment.", created_at: "2026-10-27 10:30", like_count: 52, dislikes: 0, comment_count: 0 },

  // --- CATEGORY 4: POETRY (8 Posts) ---
  { id: 1027, user_id: 103, username: "john_donne_fan", category_ids: [4], book_referenced: "Songs and Sonnets — John Donne", title: "The twin compasses conceit in 'A Valediction: Forbidding Mourning'", content: "Taking a cold geometrical drafting instrument and turning it into the most tender emblem of spiritual fidelity across distance is peak 17th-century metaphysical audacity.", created_at: "2026-11-03 07:45", like_count: 55, dislikes: 0, comment_count: 1 },
  { id: 1028, user_id: 111, username: "sappho_fragments", category_ids: [4], book_referenced: "If Not, Winter — Sappho (trans. Anne Carson)", title: "How brackets '[...]' turn physical papyrus damage into poetic silence", content: "In Anne Carson's translation of Sappho, the brackets marking torn papyrus aren't scholarly clutter—they create a visual breath on the page where desire and loss literally interrupt syntax.", created_at: "2026-11-02 16:30", like_count: 69, dislikes: 1, comment_count: 0 },
  { id: 1029, user_id: 117, username: "rilke_elegy", category_ids: [4], book_referenced: "Duino Elegies — Rainer Maria Rilke", title: "'For beauty is nothing but the beginning of terror': Reading the First Elegy", content: "Conceived while Rilke walked the limestone cliffs above the Adriatic during a storm in 1912, the opening lines redefine the Angel not as Christian comfort, but as overwhelming ontological intensity.", created_at: "2026-11-01 13:15", like_count: 61, dislikes: 0, comment_count: 0 },
  { id: 1030, user_id: 122, username: "dickinson_dash", category_ids: [4], book_referenced: "The Poems of Emily Dickinson — R.W. Franklin Ed.", title: "Why restoring Emily Dickinson's original dashes changed American prosody", content: "Early editors smoothed out her punctuation into polite Victorian periods. Restoring her varied manuscript dashes reveals a mind thinking in electric synapses and suspended musical chords.", created_at: "2026-10-31 11:05", like_count: 57, dislikes: 0, comment_count: 0 },
  { id: 1031, user_id: 106, username: "woolf_stream", category_ids: [4], book_referenced: "The Waste Land — T.S. Eliot", title: "Ezra Pound's blue pencil: How cutting half the manuscript saved The Waste Land", content: "Comparing the 1971 facsimile draft with the published 1922 text shows how Pound stripped away narrative connectives, leaving the jagged polyphonic collage of 'April is the cruellest month'.", created_at: "2026-10-30 09:40", like_count: 48, dislikes: 2, comment_count: 0 },
  { id: 1032, user_id: 107, username: "tolkien_philologist", category_ids: [4], book_referenced: "Beowulf — Seamus Heaney Translation", title: "Translating 'Hwæt' as 'So.' in Seamus Heaney's Beowulf", content: "By grounding Anglo-Saxon alliterative meter in the weighty Ulster speech of his relatives ('So.'), Heaney bridged a thousand years of oral storytelling in a single syllable.", created_at: "2026-10-29 17:55", like_count: 66, dislikes: 1, comment_count: 0 },
  { id: 1033, user_id: 115, username: "marquez_macondo", category_ids: [4], book_referenced: "Twenty Love Poems and a Song of Despair — Pablo Neruda", title: "Nocturnal imagery and oceanic vastness in Neruda's Poem 20", content: "'Tonight I can write the saddest lines.' The interplay between the starry Andean night wind and the memory of a voice creates a cadence that survives almost every translation.", created_at: "2026-10-28 20:10", like_count: 43, dislikes: 0, comment_count: 0 },
  { id: 1034, user_id: 103, username: "john_donne_fan", category_ids: [4], book_referenced: "Paradise Lost — John Milton", title: "Milton's Latinate syntax and why Book I reads like bronze organ music", content: "Dictating blind each morning to his daughters, Milton suspended verbs across sixteen-line periodic sentences so the reader physically experiences the weight of the fall through syntax.", created_at: "2026-10-27 12:25", like_count: 50, dislikes: 1, comment_count: 0 },

  // --- CATEGORY 5: PHILOSOPHY (8 Posts) ---
  { id: 1035, user_id: 124, username: "aurelius_stoic", category_ids: [5], book_referenced: "Meditations — Marcus Aurelius", title: "Writing 'To Himself' by lamplight on the frozen Granua river", content: "Meditations was never meant for publication. Reading Book II feels like eavesdropping on an emperor reminding himself not to lose his patience with flatterers while plague and war rage outside his tent.", created_at: "2026-11-03 06:50", like_count: 81, dislikes: 1, comment_count: 1 },
  { id: 1036, user_id: 112, username: "camus_absurd", category_ids: [5], book_referenced: "The Myth of Sisyphus — Albert Camus", title: "Why the pause at the summit—before walking back down to the rock—is everything", content: "Camus isn't interested in the upward strain of the boulder; he focuses on the walk back down the mountain, when Sisyphus is fully conscious of his fate and therefore superior to it.", created_at: "2026-11-02 12:40", like_count: 73, dislikes: 2, comment_count: 0 },
  { id: 1037, user_id: 116, username: "plato_cave", category_ids: [5], book_referenced: "The Republic — Plato", title: "Why does the liberated prisoner go back down into the Cave in Book VII?", content: "If contemplating the Good in the sunlight is supreme happiness, why return to the shadows where the other prisoners will mock and try to kill you? That tension is the core of political duty.", created_at: "2026-11-01 15:00", like_count: 54, dislikes: 0, comment_count: 0 },
  { id: 1038, user_id: 123, username: "nietzsche_mountain", category_ids: [5], book_referenced: "The Gay Science — Friedrich Nietzsche", title: "Aphorism 341: Eternal Recurrence as a psychological thought experiment, not cosmology", content: "When the demon asks whether you would throw yourself down and gnash your teeth or call him a god if this exact spider and moonlight returned infinitely, Nietzsche is testing amor fati.", created_at: "2026-10-31 20:30", like_count: 65, dislikes: 3, comment_count: 0 },
  { id: 1039, user_id: 130, username: "spinoza_lens", category_ids: [5], book_referenced: "Ethics — Baruch Spinoza", title: "Grinding optical lenses in The Hague while building a geometry of human emotions", content: "In Part III of the Ethics, Spinoza treats human passions—hatred, hope, jealousy—just as if they were lines, planes, and bodies. Yet the final book culminates in an almost mystical intellectual love of nature.", created_at: "2026-10-30 16:15", like_count: 46, dislikes: 0, comment_count: 0 },
  { id: 1040, user_id: 108, username: "kafka_metamorphic", category_ids: [5], book_referenced: "Fear and Trembling — Søren Kierkegaard", title: "Johannes de Silentio's four alternative openings to Abraham on Mount Moriah", content: "Before analyzing the teleological suspension of the ethical, Kierkegaard writes four lyrical variations of the ride to Moriah, showing how pseudonymity allows philosophy to become dramatic art.", created_at: "2026-10-29 10:50", like_count: 52, dislikes: 1, comment_count: 0 },
  { id: 1041, user_id: 109, username: "ursula_hainish", category_ids: [5], book_referenced: "Zhuangzi — Basic Writings (trans. Burton Watson)", title: "Zhuang Zhou dreaming he is a butterfly and the transformation of things", content: "Unlike Descartes's evil demon argument, which seeks indubitable certainty, Zhuangzi's butterfly dream celebrates the permeability between waking self and the myriad things.", created_at: "2026-10-28 17:35", like_count: 60, dislikes: 0, comment_count: 0 },
  { id: 1042, user_id: 116, username: "plato_cave", category_ids: [5], book_referenced: "Nicomachean Ethics — Aristotle", title: "Phronesis (practical wisdom) and why ethics can never be an exact mathematical science", content: "Aristotle warns in Book I that an educated person only demands as much precision as the subject matter permits. Navigating human character requires the flexible leaden rule of Lesbian builders.", created_at: "2026-10-27 09:10", like_count: 42, dislikes: 0, comment_count: 0 },

  // --- CATEGORY 6: HISTORY & MEMOIR (8 Posts) ---
  { id: 1043, user_id: 128, username: "zweig_yesterday", category_ids: [6], book_referenced: "The World of Yesterday — Stefan Zweig", title: "Golden security in pre-1914 Vienna: A memoir written entirely from memory in exile", content: "Writing in Brazil without a single notebook or reference volume from his old library, Zweig recreated the cafés, theaters, and borderless cosmopolitanism of Europe just before the lights went out.", created_at: "2026-11-03 05:30", like_count: 70, dislikes: 0, comment_count: 1 },
  { id: 1044, user_id: 125, username: "herodotus_inquiry", category_ids: [6], book_referenced: "The Histories — Herodotus", title: "Solon and Croesus in Book I: Why Herodotus begins political history with a conversation on luck", content: "'Count no man happy until you know the nature of his death.' Before cataloging a single trireme at Salamis, Herodotus establishes the fragile wheel of human fortune.", created_at: "2026-11-02 11:20", like_count: 58, dislikes: 1, comment_count: 0 },
  { id: 1045, user_id: 124, username: "aurelius_stoic", category_ids: [6], book_referenced: "History of the Peloponnesian War — Thucydides", title: "The Melian Dialogue and the cold realism of 'the strong do what they can'", content: "Contrasting Pericles's idealistic Funeral Oration in Book II with the brutal Athenian ultimatum at Melos in Book V shows how prolonged war corrodes the very language of a democracy.", created_at: "2026-11-01 08:45", like_count: 64, dislikes: 1, comment_count: 0 },
  { id: 1046, user_id: 110, username: "dostoevsky_notes", category_ids: [6], book_referenced: "Speak, Memory — Vladimir Nabokov", title: "Synesthesia, butterfly nets, and lost Russian summers in Speak, Memory", content: "Nabokov treats autobiography as a hunt for recurring thematic spirals across time—where a matchbox trick in 1906 St. Petersburg rhymes with a ship departing Europe in 1940.", created_at: "2026-10-31 14:50", like_count: 49, dislikes: 0, comment_count: 0 },
  { id: 1047, user_id: 127, username: "atwood_gilead", category_ids: [6], book_referenced: "The Year of Magical Thinking — Joan Didion", title: "Clinical syntax as armor against sudden grief in Joan Didion's memoir", content: "'Life changes fast. Life changes in the instant. You sit down to dinner and life as you know it ends.' Didion's reporter instincts turn grief into an anthropological field study.", created_at: "2026-10-30 12:10", like_count: 67, dislikes: 0, comment_count: 0 },
  { id: 1048, user_id: 101, username: "clara_m", category_ids: [6], book_referenced: "Arctic Dreams — Barry Lopez", title: "Natural history as memoir: Light, ice topography, and indigenous cartography in the far North", content: "Barry Lopez combines marine biology, 19th-century Franklin expedition journals, and quiet meditation on how northern landscapes reshape human perception of time.", created_at: "2026-10-29 09:25", like_count: 53, dislikes: 0, comment_count: 0 },
  { id: 1049, user_id: 121, username: "hemingway_iceberg", category_ids: [6], book_referenced: "A Moveable Feast — Ernest Hemingway", title: "Sharpening a pencil at the Closerie des Lilas with a café au lait", content: "Whether or not Hemingway's portraits of Gertrude Stein and Scott Fitzgerald are fair, his evocation of being young, poor, and hungry in 1920s Paris remains unmatched.", created_at: "2026-10-28 15:40", like_count: 61, dislikes: 2, comment_count: 0 },
  { id: 1050, user_id: 125, username: "herodotus_inquiry", category_ids: [6], book_referenced: "The Cheese and the Worms — Carlo Ginzburg", title: "Menocchio the 16th-century miller and the birth of microhistory", content: "Through two Inquisition trial transcripts from Friuli, Ginzburg reconstructs the entire cosmos of a village miller who read vernacular books and concluded the world emerged from chaos like cheese.", created_at: "2026-10-27 18:20", like_count: 55, dislikes: 0, comment_count: 0 }
];

const DEFAULT_COMMENTS_SEED = {
  1001: [
    { id: 9001, post_id: 1001, user_id: 112, username: "camus_absurd", content: "Ivan's refusal of the 'ticket to harmony' if it costs a single child's tear is the foundation of metaphysical rebellion.", created_at: "2 hours ago", like_count: 14, dislike_count: 0, isLiked: true, parent_id: null, replies: [] },
    { id: 9002, post_id: 1001, user_id: 116, username: "plato_cave", content: "Notice how the Inquisitor does all the talking while the Prisoner never utters a word—dialogic silence as refutation.", created_at: "1 hour ago", like_count: 8, dislike_count: 0, isLiked: false, parent_id: null, replies: [] }
  ],
  1010: [
    { id: 9003, post_id: 1010, user_id: 107, username: "tolkien_philologist", content: "'I do not want to be here'—that speech to the defenders on the Delphic Battlement has the cadence of Old English heroic elegy.", created_at: "3 hours ago", like_count: 19, dislike_count: 0, isLiked: true, parent_id: null, replies: [] },
    { id: 9004, post_id: 1010, user_id: 101, username: "clara_m", content: "The contrast between Angron's butcher's nails and Sanguinius's tragic lucidity makes the duel at the Gate unforgettable.", created_at: "1 hour ago", like_count: 11, dislike_count: 0, isLiked: false, parent_id: null, replies: [] }
  ],
  1011: [
    { id: 9005, post_id: 1011, user_id: 109, username: "ursula_hainish", content: "Appendix I ('The Ecology of Dune') should honestly be required reading in every environmental humanities seminar!", created_at: "4 hours ago", like_count: 12, dislike_count: 0, isLiked: true, parent_id: null, replies: [] }
  ]
};

Object.keys(DEFAULT_COMMENTS_SEED).forEach(postId => {
  if (!localCommentsStore[postId]) {
    localCommentsStore[postId] = DEFAULT_COMMENTS_SEED[postId];
  }
});

// ==========================================
// COLOR-CODED & PUBLIC/PRIVATE STICKY NOTES
// ==========================================
const DEFAULT_STICKY_NOTES = [
  { id: 1, book: "Dune — Frank Herbert (p. 274)", tag: "Ecology & Lore", color: "sage", isPrivate: false, note: "Liet-Kynes' ecological lecture isn't exposition—it's a liturgical prayer for water discipline.", author: "clara_m" },
  { id: 2, book: "Echoes of Eternity — Aaron Dembski-Bowden (p. 412)", tag: "Key Quote", color: "amber", isPrivate: false, note: "Foresight is a cage when courage demands you step onto the battlement anyway.", author: "sanguinius_ix" },
  { id: 3, book: "Ficciones — Jorge Luis Borges (p. 68)", tag: "Metaphysics", color: "lavender", isPrivate: false, note: "To compose the Quixote at the beginning of the seventeenth century was a reasonable undertaking; in the twentieth, it is almost impossible.", author: "borges_labyrinth" },
  { id: 4, book: "Persuasion — Jane Austen (p. 237)", tag: "Character Study", color: "rose", isPrivate: false, note: "You pierce my soul. I am half agony, half hope. Tell me not that I am too late.", author: "austen_irony" },
  { id: 5, book: "Meditations — Marcus Aurelius (Book IV.3)", tag: "Stoic Practice", color: "sky", isPrivate: false, note: "People look for retreats for themselves, in the country, by the coast, or in the hills... Nowhere can a person find a quieter or more untroubled retreat than in their own mind.", author: "aurelius_stoic" }
];

let stickyNotes = JSON.parse(localStorage.getItem("ll_sticky_notes_v2") || "null") || DEFAULT_STICKY_NOTES;

function saveStickyNotesStore() {
  localStorage.setItem("ll_sticky_notes_v2", JSON.stringify(stickyNotes));
}

function saveCommentsStore() {
  localStorage.setItem("ll_comments_store", JSON.stringify(localCommentsStore));
}

function savePostLikesStore() {
  localStorage.setItem("ll_post_likes", JSON.stringify(localPostLikesStore));
}

// ==========================================
// PRIVATE MESSAGES STORE
// ==========================================
const DEFAULT_DMS = {
  clara_m: [
    { id: 1, from: "clara_m", to: "SELF", text: "Welcome to the Literary Lions archive! Let me know if you want to compare notes on Dune or speculative ecology.", time: "Yesterday, 19:20", read: false }
  ],
  sanguinius_ix: [
    { id: 2, from: "sanguinius_ix", to: "SELF", text: "Loved your Horus & Sanguinius threads on the main feed—Echoes of Eternity is peak Siege of Terra.", time: "Today, 09:40", read: false }
  ],
  borges_labyrinth: [
    { id: 3, from: "borges_labyrinth", to: "SELF", text: "Have you tried clicking on any book title yet? The new Amazon & Open Library catalog preview is live.", time: "Today, 10:15", read: true }
  ]
};

let privateMessagesStore = JSON.parse(localStorage.getItem("ll_private_messages") || "null") || DEFAULT_DMS;

function savePrivateMessagesStore() {
  localStorage.setItem("ll_private_messages", JSON.stringify(privateMessagesStore));
}

function getUnreadDmCount() {
  if (!currentUser) return 0;
  let count = 0;
  Object.values(privateMessagesStore).forEach(thread => {
    thread.forEach(msg => {
      if (msg.from !== currentUser.username && msg.from !== "SELF" && !msg.read) {
        count++;
      }
    });
  });
  return count;
}

// ==========================================
// INITIALIZATION & BACKEND SYNC
// ==========================================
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

// ==========================================
// DARK MODE & SMOOTH SPRING ANIMATION STYLES
// ==========================================
function injectDynamicStylesAndTheme() {
  if (document.getElementById("ll-dynamic-theme-styles")) return;
  const styleEl = document.createElement("style");
  styleEl.id = "ll-dynamic-theme-styles";
  styleEl.textContent = `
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

    /* Smooth Spotlight & Modal Spring Entrance */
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
      border-color: rgba(229, 190, 158, 0.24) !important;
    }

    body.dark-mode input::placeholder,
    body.dark-mode textarea::placeholder {
      color: #9E816C !important;
    }

    body.dark-mode .bg-apricot {
      background-color: #C8966E !important;
      color: #1B0E17 !important;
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
      color: #241520 !important;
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

  // Find any logo <img> in the header outside of the right-side action buttons
  const headerImgs = Array.from(header.querySelectorAll("img")).filter(
    img => !img.closest("#headerActions")
  );

  // Target the text logo <img> if one exists in index.html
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
      // Fallback: keep original image and invert it to crisp white so it never breaks
      textLogoImg.setAttribute("src", lightSrc);
      textLogoImg.style.filter = "brightness(0) invert(1)";
    };
    probe.src = candidateUrl;
    return;
  }

  // Case 2: The header uses HTML text ("LITERARY LIONS") instead of an <img> tag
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
    return;
  }

  // Probe common static folder paths before inserting the <img> tag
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
      // If the PNG isn't served by the container yet, keep the original text styled in white
      brandTextEl.innerHTML = brandTextEl.dataset.lightHtml;
      brandTextEl.style.color = "#FFFFFF";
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

async function syncWithBackend() {
  try {
    const meRes = await fetch("/api/me");
    if (meRes.ok) {
      const user = await meRes.json();
      currentUser = {
        id: user.id || user.user_id || null,
        username: user.username,
        email: user.email || "reader@literarylions.org",
        avatar: localStorage.getItem(`ll_avatar_${user.username}`) || (user.avatar_url ? user.avatar_url : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"),
        bio: localStorage.getItem(`ll_bio_${user.username}`) || "Passionate reader and member of the Literary Lions.",
        currentBook: localStorage.getItem(`ll_book_${user.username}`) || "Dune — Frank Herbert"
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

// ==========================================
// INJECT MODALS (STICKY CREATOR, DMs, CROPPER)
// ==========================================
function injectDynamicModalsAndHooks() {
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
          <div class="flex items-center gap-2 w-full pt-2">
            <button type="button" onclick="closeCropModal()" class="flex-1 py-2 rounded-lg border border-plum/20 text-xs font-semibold text-plum hover:bg-stone/30 transition">Cancel</button>
            <button type="button" onclick="confirmCropAndUpload()" class="flex-1 py-2 rounded-lg bg-plum text-peach text-xs font-semibold hover:bg-plum/90 transition">Save & Apply</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(cropDiv);
  }

  // 2. Sticky Note Creator Modal (with Tag Presets + Color Swatches + Public/Private)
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
                  style="background-color: ${STICKY_COLORS[key].bg}; border-color: ${STICKY_COLORS[key].border}; color: ${STICKY_COLORS[key].text};"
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
                ${Object.keys(memberDirectory).sort().map(u => `<option value="${u}">@${u} — ${memberDirectory[u].rank}</option>`).join("")}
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

// ==========================================
// ADVANCED SEARCH BAR & AMAZON BOOK SPOTLIGHT
// ==========================================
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

    <!-- Amazon Book Info & Cover Spotlight Banner (No Goodreads competitor link!) -->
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
// AMAZON BOOK SPOTLIGHT (COMPETITOR-FREE!)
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
    const matchKey = Object.keys(BOOK_CATALOG).find(k => k.toLowerCase().includes(bookQuery.toLowerCase()) || bookQuery.toLowerCase().includes(k.split("—")[0].trim().toLowerCase()));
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
      <!-- Book Cover with Amazon link -->
      <a href="${amazonSearchUrl}" target="_blank" rel="noopener noreferrer" class="w-28 sm:w-32 shrink-0 group block">
        <div class="aspect-[2/3] rounded-lg overflow-hidden bg-stone/40 border border-plum/15 shadow-md relative">
          <img
            src="${displayMeta.cover}"
            alt="${displayMeta.title}"
            onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&auto=format&fit=crop&q=80';"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </div>
      </a>

      <!-- Book Details & Amazon Buy CTA -->
      <div class="flex-1 text-center sm:text-left">
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
          <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 text-[10px] font-bold uppercase tracking-wider">Literary Lions Archive Edition</span>
          <span class="text-xs text-amber-500 font-bold">★★★★★ ${displayMeta.rating}</span>
          <span class="text-[11px] text-plum/55">(${displayMeta.reviewsCount} club ratings)</span>
        </div>

        <h3 class="font-serif text-xl sm:text-2xl text-plum font-normal leading-snug">${displayMeta.title}</h3>
        <p class="text-xs font-semibold text-plum/75 mb-2">
          By <span class="text-plum">${displayMeta.author}</span> • First Published: ${displayMeta.year} • ${displayMeta.pages} pages
        </p>

        <p class="font-editorial text-xs sm:text-sm text-plum/80 leading-relaxed mb-4 max-w-2xl">
          ${displayMeta.synopsis}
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
    }
  } catch (e) {}

  const backendIds = new Set(backendItems.map(p => p.id));
  const validLocalPosts = localCreatedPosts.filter(lp => !backendIds.has(lp.id));

  let combined = [];
  if (currentOwnerFilter === "created") {
    const allPotential = [...validLocalPosts, ...backendItems];
    combined = allPotential.filter(p => currentUser && (p.user_id === currentUser.id || myCreatedPostIds.has(p.id) || p.username === currentUser.username));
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

function enrichPostObject(p) {
  if (editedPostsStore[p.id]) {
    p.title = editedPostsStore[p.id].title ?? p.title;
    p.content = editedPostsStore[p.id].content ?? p.content;
    p.book_referenced = editedPostsStore[p.id].book_referenced ?? p.book_referenced;
    p.category_ids = editedPostsStore[p.id].category_ids ?? p.category_ids;
    p.is_edited = true;
  }

  if (p.username && memberDirectory[p.username]) {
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

function isPostOwnedByCurrentUser(post) {
  if (!currentUser) return false;
  return (post.user_id === currentUser.id && post.id < 1000) || myCreatedPostIds.has(post.id) || post.username === currentUser.username;
}

// ==========================================
// HEADER & SESSION MANAGEMENT (WITH DARK MODE & DM INBOX)
// ==========================================
function renderHeader() {
  const actionsEl = document.getElementById("headerActions");
  const guestBanner = document.getElementById("guestBanner");
  const guestCard = document.getElementById("guestCalloutCard");
  const memberFiltersBox = document.getElementById("memberFiltersBox");
  const screenIndicator = document.getElementById("screenIndicator");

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

      <!-- Private Messages Inbox Button -->
      <button onclick="openMessagesModal()" title="Private Messages" class="relative px-3 py-2 rounded-md bg-apricot/70 hover:bg-apricot text-plum text-xs font-semibold flex items-center gap-1.5 transition">
        <i data-lucide="mail" class="w-3.5 h-3.5"></i>
        <span class="hidden sm:inline">Messages</span>
        ${unreadCount > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">${unreadCount}</span>` : ""}
      </button>

      <button onclick="openProfile('${currentUser.username}')" class="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-apricot/70 hover:bg-apricot text-plum text-xs font-semibold transition">
        <img src="${currentUser.avatar}" alt="${currentUser.username}" class="w-6 h-6 rounded-full object-cover" />
        <span>${currentUser.username}</span>
      </button>
      <button onclick="handleLogout()" title="Sign Out" class="p-2 text-plum/60 hover:text-plum transition">
        <i data-lucide="log-out" class="w-4 h-4"></i>
      </button>
    `;
    updateMemberFilterStyles();
  }
  lucide.createIcons();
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

// ==========================================
// CATEGORIES & BOOK SPOTLIGHT FILTERING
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
// FEED RENDERING, EDITING, REACTIONS & DELETION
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

  // Re-populate any expanded comment drawers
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
            <img src="${authorAvatar}" alt="${authorName}" class="w-6 h-6 rounded-full object-cover" />
            <span class="text-xs font-bold text-plum hover:underline">${authorName}</span>
          </button>
          ${(!currentUser || currentUser.username !== authorName) ? `
            <button onclick="openMessagesWithUser('${authorName.replace(/'/g, "\\'")}')" title="Send Private Message to @${authorName}" class="p-1 rounded-full text-plum/45 hover:text-plum hover:bg-apricot/50 transition">
              <i data-lucide="mail" class="w-3 h-3"></i>
            </button>
          ` : ""}
          <span class="text-xs text-plum/50">• ${post.created_at}</span>
          ${post.is_edited ? `<span class="text-[10px] italic text-plum/45">(edited)</span>` : ""}
        </div>

        <div class="flex items-center gap-1.5">
          <button onclick="selectCategory('${categoryLabel.replace(/'/g, "\\'")}')" class="text-[11px] font-medium px-2.5 py-0.5 rounded bg-apricot/75 hover:bg-apricot text-plum transition shadow-xs">
            ${categoryLabel}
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
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Discussion Title</label>
              <input type="text" id="editPostTitle-${post.id}" value="${post.title.replace(/"/g, '&quot;')}" required class="w-full px-3 py-1.5 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] font-semibold uppercase tracking-wider text-plum/60 mb-1">Book Referenced</label>
                <input type="text" id="editPostBook-${post.id}" value="${referencedBook.replace(/"/g, '&quot;')}" class="w-full px-3 py-1.5 rounded-lg bg-white border border-plum/20 text-xs text-plum focus:outline-none" />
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
            <textarea id="editPostContent-${post.id}" rows="3" required class="w-full px-3 py-2 rounded-lg bg-white border border-plum/20 text-xs text-plum font-editorial focus:outline-none">${post.content}</textarea>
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
            <span>${referencedBook}</span>
            <i data-lucide="shopping-bag" class="w-2.5 h-2.5 opacity-60"></i>
          </button>
        </div>

        <h2 onclick="toggleComments(${post.id})" class="cursor-pointer font-serif text-xl sm:text-[22px] text-plum hover:opacity-85 font-normal leading-snug mb-2 transition">
          ${post.title}
        </h2>

        <p class="font-editorial text-sm ${isDeletedContent ? 'text-plum/40 italic' : 'text-plum/75'} leading-relaxed mb-4">
          ${post.content}
        </p>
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
          onclick="toggleComments(${post.id})"
          id="comment-toggle-btn-${post.id}"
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
// EDIT POST CONTENT HANDLERS
// ==========================================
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

  const newTitle = titleEl ? titleEl.value.trim() : "";
  const newBook = bookEl ? bookEl.value.trim() : "";
  const newCatId = catEl ? parseInt(catEl.value, 10) : 1;
  const newContent = contentEl ? contentEl.value.trim() : "";

  if (!newTitle || !newContent) return;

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

  try {
    await fetch(`/api/posts/${postId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        content: newContent,
        category_ids: [newCatId]
      })
    });
  } catch (e) {}
}

function requestGeneviveTake(postId) {
  const box = document.getElementById(`geneviveTakeBox-${postId}`);
  if (!box) return;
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
      <p>In examining <strong>${book}</strong> alongside "${post.title || 'this discussion'}", notice how the tension between formal structure and interior voice mirrors the broader thematic arc of the period. Click the book title pill above to view cover art, edition details, and Amazon ordering links.</p>
    `;
    lucide.createIcons();
  }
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
    post.content = "[Deleted by author]";
    editedPostsStore[postId] = { ...(editedPostsStore[postId] || {}), content: "[Deleted by author]" };
    localStorage.setItem("ll_edited_posts", JSON.stringify(editedPostsStore));
    try {
      await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "[Deleted by author]" })
      });
    } catch (e) {}
  } else {
    if (!confirm("Are you sure you want to delete this discussion?")) return;
    deletedPostIds.add(postId);
    localStorage.setItem("ll_deleted_posts", JSON.stringify(Array.from(deletedPostIds)));
    posts = posts.filter(p => p.id !== postId);
    localCreatedPosts = localCreatedPosts.filter(p => p.id !== postId);
    myCreatedPostIds.delete(postId);
    try {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    } catch (e) {}
  }

  renderFeedItems(posts);
  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    renderProfilePosts();
  }
}

async function handleLike(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const btn = document.getElementById(`like-btn-${postId}`);
  const dislikeBtn = document.getElementById(`dislike-btn-${postId}`);
  const countSpan = document.getElementById(`likes-count-${postId}`);
  const dislikeCountSpan = document.getElementById(`dislikes-count-${postId}`);

  if (btn) {
    btn.classList.add("animate-sparkle");
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  }

  if (!localPostLikesStore[postId]) {
    localPostLikesStore[postId] = {
      like_count: post.like_count || 0,
      dislikes: post.dislikes || 0,
      user_liked: Boolean(post.user_liked),
      user_disliked: Boolean(post.user_disliked)
    };
  }

  const store = localPostLikesStore[postId];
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

  if (countSpan) countSpan.textContent = store.like_count;
  if (dislikeCountSpan) dislikeCountSpan.textContent = store.dislikes;

  if (btn) {
    btn.className = store.user_liked
      ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-emerald-500 text-white transition animate-sparkle"
      : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-emerald-500 hover:text-white transition";
  }
  if (dislikeBtn) {
    dislikeBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-rose-500 hover:text-white transition";
  }

  try {
    if (!store.user_liked && !store.user_disliked) {
      await fetch(`/api/posts/${postId}/reactions`, { method: "DELETE" });
    } else {
      await fetch(`/api/posts/${postId}/reactions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_like: store.user_liked })
      });
    }
  } catch (e) {}
}

async function handleDislike(postId) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const btn = document.getElementById(`dislike-btn-${postId}`);
  const likeBtn = document.getElementById(`like-btn-${postId}`);
  const countSpan = document.getElementById(`dislikes-count-${postId}`);
  const likeCountSpan = document.getElementById(`likes-count-${postId}`);

  if (btn) {
    btn.classList.add("animate-sparkle");
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  }

  if (!localPostLikesStore[postId]) {
    localPostLikesStore[postId] = {
      like_count: post.like_count || 0,
      dislikes: post.dislikes || 0,
      user_liked: Boolean(post.user_liked),
      user_disliked: Boolean(post.user_disliked)
    };
  }

  const store = localPostLikesStore[postId];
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

  if (countSpan) countSpan.textContent = store.dislikes;
  if (likeCountSpan) likeCountSpan.textContent = store.like_count;

  if (btn) {
    btn.className = store.user_disliked
      ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-rose-500 text-white transition animate-sparkle"
      : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-rose-500 hover:text-white transition";
  }
  if (likeBtn) {
    likeBtn.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-stone/40 text-plum/80 hover:bg-emerald-500 hover:text-white transition";
  }

  try {
    if (!store.user_disliked && !store.user_liked) {
      await fetch(`/api/posts/${postId}/reactions`, { method: "DELETE" });
    } else {
      await fetch(`/api/posts/${postId}/reactions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_like: false })
      });
    }
  } catch (e) {}
}

// ==========================================
// COMMENTS, SMOOTH POST EXPANSION & BADGES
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
    // Smooth collapse animation before hiding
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

  try {
    let apiComments = [];
    const commentsRes = await fetch(`/api/posts/${postId}/comments`);
    if (commentsRes.ok) {
      const cData = await commentsRes.json();
      apiComments = Array.isArray(cData) ? cData : (cData.items || cData.comments || []);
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
          if (target && localC.like_count !== undefined) target.like_count = localC.like_count;
          if (target && localC.dislike_count !== undefined) target.dislike_count = localC.dislike_count;
        }
      });
      localCommentsStore[postId] = apiComments;
    }
  } catch (e) {}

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
      const aLiked = a.isLiked ? 1 : 0;
      const bLiked = b.isLiked ? 1 : 0;
      return bLiked - aLiked;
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

  const isLiked = c.isLiked || false;
  const isDisliked = c.isDisliked || false;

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
    cardStyle += 'background: linear-gradient(135deg, #0f0722 0%, #1e1145 45%, #3b1054 80%, #172a5a 100%) !important; border-color: rgba(168, 85, 247, 0.5) !important; box-shadow: 0 4px 20px -2px rgba(139, 92, 246, 0.4), inset 0 0 15px rgba(236, 72, 153, 0.18) !important;';
    btnStyle = 'background: linear-gradient(90deg, #6366f1 0%, #a855f7 50%, #ec4899 100%); border-color: rgba(255, 255, 255, 0.45); color: #ffffff; box-shadow: 0 0 14px rgba(168, 85, 247, 0.75);';
    svgFill = 'fill: rgba(255, 255, 255, 0.35); stroke: #ffffff;';
    authorTextClr = 'color: #e9d5ff !important;';
    dateTextClr = 'color: #c084fc !important;';
    bodyTextClr = 'color: #ffffff !important;';
    replyBtnClass = 'text-purple-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md';
    badgeHtml = `
      <div class="inline-flex items-center gap-1.5 pl-1.5 ml-1 border-l border-white/30">
        <img src="${postAuthorAvatar}" alt="${postAuthorName}" title="Liked by Author (${postAuthorName})" class="w-4 h-4 rounded-full object-cover ring-1 ring-white" />
        <span class="text-[10px] tracking-wide uppercase font-bold text-white">Liked by Author</span>
      </div>
    `;
  } else if (isDisliked) {
    cardStyle += 'background: linear-gradient(135deg, #1a0505 0%, #3f100a 45%, #6e1a0f 80%, #290808 100%) !important; border-color: rgba(239, 68, 68, 0.6) !important; box-shadow: 0 4px 20px -2px rgba(239, 68, 68, 0.4), inset 0 0 15px rgba(249, 115, 22, 0.25) !important;';
    dislikeBtnStyle = 'background: linear-gradient(90deg, #dc2626 0%, #ea580c 50%, #f59e0b 100%); border-color: rgba(255, 255, 255, 0.45); color: #ffffff; box-shadow: 0 0 14px rgba(239, 68, 68, 0.8);';
    dislikeSvgFill = 'fill: rgba(255, 255, 255, 0.35); stroke: #ffffff;';
    authorTextClr = 'color: #fca5a5 !important;';
    dateTextClr = 'color: #fdba74 !important;';
    bodyTextClr = 'color: #fff7ed !important;';
    replyBtnClass = 'text-amber-200 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md';
    badgeHtml = `
      <div class="inline-flex items-center gap-1.5 pl-1.5 ml-1 border-l border-white/30">
        <img src="${postAuthorAvatar}" alt="${postAuthorName}" title="Disliked by Author (${postAuthorName})" class="w-4 h-4 rounded-full object-cover ring-1 ring-amber-300" />
        <span class="text-[10px] tracking-wide uppercase font-bold text-amber-200">Disliked by Author</span>
      </div>
    `;
  }

  return `
    <div id="comment-card-${commentId}" data-liked="${isLiked}" data-disliked="${isDisliked}" style="${cardStyle}" class="comment-cascade-item p-3.5 rounded-xl bg-white/70 border border-plum/10 transition-all duration-300 ${indentClass}">
      <div class="flex items-center justify-between mb-1.5">
        <button onclick="openProfile('${commenterName.replace(/'/g, "\\'")}')" id="comment-author-${commentId}" style="${authorTextClr}" class="text-xs font-bold text-plum hover:underline transition-colors">${commenterName}</button>
        <span id="comment-date-${commentId}" style="${dateTextClr}" class="text-[11px] text-plum/50 transition-colors">• ${createdAt}</span>
      </div>

      <p id="comment-text-${commentId}" style="${bodyTextClr}" class="text-xs font-editorial text-plum/85 mb-3 transition-colors">${c.content}</p>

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
            placeholder="Reply to ${commenterName}..."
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

  const btn = document.getElementById(`comment-like-btn-${commentId}`);
  if (btn) {
    btn.classList.add("animate-sparkle");
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  }

  const commentObj = findCommentInStore(postId, commentId);
  if (!commentObj) return;

  if (commentObj.isLiked) {
    commentObj.isLiked = false;
    commentObj.like_count = Math.max(0, (commentObj.like_count || 1) - 1);
  } else {
    commentObj.isLiked = true;
    commentObj.like_count = (commentObj.like_count || 0) + 1;
    if (commentObj.isDisliked) {
      commentObj.isDisliked = false;
      commentObj.dislike_count = Math.max(0, (commentObj.dislike_count || 1) - 1);
    }
  }
  saveCommentsStore();

  setTimeout(() => {
    const parentPost = posts.find(p => p.id === postId) || {};
    renderSortedAndNestedComments(postId, localCommentsStore[postId], parentPost.avatar_url || currentUser.avatar, parentPost.username || currentUser.username);
  }, 200);

  try {
    if (!commentObj.isLiked && !commentObj.isDisliked) {
      await fetch(`/api/comments/${commentId}/reactions`, { method: "DELETE" });
    } else {
      await fetch(`/api/comments/${commentId}/reactions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_like: true })
      });
    }
  } catch (e) {}
}

async function handleCommentDislike(commentId, postId, authorAvatar) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }

  const btn = document.getElementById(`comment-dislike-btn-${commentId}`);
  if (btn) {
    btn.classList.add("animate-sparkle");
    setTimeout(() => btn.classList.remove("animate-sparkle"), 350);
  }

  const commentObj = findCommentInStore(postId, commentId);
  if (!commentObj) return;

  if (commentObj.isDisliked) {
    commentObj.isDisliked = false;
    commentObj.dislike_count = Math.max(0, (commentObj.dislike_count || 1) - 1);
  } else {
    commentObj.isDisliked = true;
    commentObj.dislike_count = (commentObj.dislike_count || 0) + 1;
    if (commentObj.isLiked) {
      commentObj.isLiked = false;
      commentObj.like_count = Math.max(0, (commentObj.like_count || 1) - 1);
    }
  }
  saveCommentsStore();

  setTimeout(() => {
    const parentPost = posts.find(p => p.id === postId) || {};
    renderSortedAndNestedComments(postId, localCommentsStore[postId], parentPost.avatar_url || currentUser.avatar, parentPost.username || currentUser.username);
  }, 200);

  try {
    if (!commentObj.isDisliked && !commentObj.isLiked) {
      await fetch(`/api/comments/${commentId}/reactions`, { method: "DELETE" });
    } else {
      await fetch(`/api/comments/${commentId}/reactions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_like: false })
      });
    }
  } catch (e) {}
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

  try {
    await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
  } catch (e) {}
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
  const text = input.value.trim();
  if (!text) return;

  input.value = "";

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
      if (!localCommentsStore[postId]) localCommentsStore[postId] = [];
      localCommentsStore[postId].unshift(created);
    } else {
      throw new Error("Fallback to local");
    }
  } catch (e) {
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
  const text = input.value.trim();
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

  try {
    await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, parent_id: parentCommentId })
    });
  } catch (e) {}
}

// ==========================================
// PROFILE, PERMISSIONS & TAG-NAMED STICKY NOTES
// ==========================================
async function openProfile(username, defaultTab = "posts") {
  currentProfileUser = username;
  document.getElementById("forumView").classList.add("hidden");
  document.getElementById("profileView").classList.remove("hidden");
  const screenInd = document.getElementById("screenIndicator");
  if (screenInd) screenInd.textContent = "SCREEN 3: MEMBER PROFILE & ARCHIVE";

  const isViewingSelf = Boolean(currentUser && currentUser.username === username);
  const prof = memberDirectory[username] || {
    username,
    rank: isViewingSelf ? "Literary Lion" : "Club Member",
    avatar: isViewingSelf ? currentUser.avatar : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    bio: isViewingSelf ? (currentUser.bio || "Passionate reader and member of the Literary Lions.") : "Member of the Literary Lions archive.",
    currentBook: isViewingSelf ? (currentUser.currentBook || "Dune — Frank Herbert") : "Dune — Frank Herbert"
  };

  if (isViewingSelf && currentUser) {
    prof.avatar = currentUser.avatar;
    prof.bio = currentUser.bio || prof.bio;
    prof.currentBook = currentUser.currentBook || prof.currentBook;
  }

  document.getElementById("profileAvatar").src = prof.avatar;
  document.getElementById("profileUsername").textContent = prof.username;
  document.getElementById("profileRankBadge").textContent = prof.rank;
  document.getElementById("profileBio").textContent = prof.bio;

  const currentBookEl = document.getElementById("profileCurrentBook");
  if (currentBookEl) {
    currentBookEl.innerHTML = `
      <button onclick="filterByBook('${prof.currentBook.replace(/'/g, "\\'")}')" class="hover:underline text-plum font-semibold inline-flex items-center gap-1">
        <span>${prof.currentBook}</span>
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
      dmBtn.innerHTML = `<i data-lucide="mail" class="w-3.5 h-3.5"></i><span>Message @${prof.username}</span>`;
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
        backendMinePosts.forEach(p => myCreatedPostIds.add(p.id));
        if (!currentUser.id && backendMinePosts.length > 0) {
          currentUser.id = backendMinePosts[0].user_id;
        }
      }
    } catch (e) {}
  }

  const localMatches = [...localCreatedPosts, ...posts].filter(p => {
    if (deletedPostIds.has(p.id)) return false;
    if (isViewingSelf) {
      return isPostOwnedByCurrentUser(p);
    }
    return p.username === currentProfileUser;
  });

  const combined = [...backendMinePosts, ...localMatches].filter(p => !deletedPostIds.has(p.id));
  const uniquePosts = Array.from(new Map(combined.map(p => [p.id, enrichPostObject(p)])).values());
  uniquePosts.sort((a, b) => (b.id || 0) - (a.id || 0));

  updateProfileStatCounters(uniquePosts.length, null, null);

  if (uniquePosts.length === 0) {
    container.innerHTML = `
      <div class="bg-card rounded-xl p-8 text-center border border-plum/10">
        <p class="text-xs text-plum/60 italic">No published discussions yet for @${currentProfileUser}.</p>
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
}

// ==========================================
// STICKY NOTES SHELF (TAG NAMES IN FILTER BAR)
// ==========================================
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

  let accessibleNotes = stickyNotes.filter(n => {
    if (n.author === currentProfileUser) {
      return isViewingSelf ? true : !n.isPrivate;
    }
    if (isViewingSelf && n.author === currentUser.username) return true;
    return !n.isPrivate;
  });

  updateProfileStatCounters(null, null, accessibleNotes.length);

  let toolbar = document.getElementById("stickyNotesToolbar");
  if (!toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "stickyNotesToolbar";
    toolbar.className = "mb-4 p-3.5 rounded-xl bg-card border border-plum/10 flex flex-wrap items-center justify-between gap-3";
    grid.parentNode.insertBefore(toolbar, grid);
  }

  // Collect all unique Tag names and map each tag to its sticky note color theme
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
            ${tagName}
          </button>
        `;
      }).join("")}
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <select onchange="setStickyBookFilter(this.value)" class="px-2.5 py-1 rounded-lg bg-white border border-plum/15 text-xs text-plum focus:outline-none">
        <option value="all">All Books (${uniqueBooks.length})</option>
        ${uniqueBooks.map(b => `<option value="${b}" ${stickyFilterState.book === b ? 'selected' : ''}>${b}</option>`).join("")}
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
    grid.innerHTML = `<p class="text-xs text-plum/60 italic col-span-full py-6 text-center">No sticky notes match the "${stickyFilterState.tag}" filter.</p>`;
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

    const isOwner = Boolean(currentUser && n.author === currentUser.username);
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
                ${n.tag || "Reading Note"}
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

          <p class="font-editorial text-sm leading-relaxed mb-3">"${n.note}"</p>
        </div>

        <div class="flex items-center justify-between text-[11px] font-semibold pt-2 border-t border-current/15">
          <button
            type="button"
            onclick="filterByBook('${cleanBookName.replace(/'/g, "\\'")}')"
            class="hover:underline inline-flex items-center gap-1 text-left"
          >
            <i data-lucide="book-open" class="w-3 h-3"></i>
            <span>${n.book}</span>
          </button>
          <button
            type="button"
            onclick="openProfile('${(n.author || 'clara_m').replace(/'/g, "\\'")}')"
            class="hover:underline"
          >
            @${n.author}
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
function openMessagesModal(partnerUsername = null) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  if (partnerUsername && partnerUsername !== currentUser.username) {
    activeDmPartner = partnerUsername;
  }
  const modal = document.getElementById("messagesModal");
  if (!modal) return;
  modal.classList.remove("hidden");

  const selectEl = document.getElementById("dmMemberSelect");
  if (selectEl) selectEl.value = activeDmPartner;

  renderDmModal();
}

function openMessagesWithUser(username) {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  openMessagesModal(username);
}

function closeMessagesModal() {
  const modal = document.getElementById("messagesModal");
  if (modal) modal.classList.add("hidden");
  renderHeader();
}

function selectDmConversation(username) {
  activeDmPartner = username;
  if (!privateMessagesStore[username]) {
    privateMessagesStore[username] = [];
  }
  privateMessagesStore[username].forEach(m => {
    if (m.from === username) m.read = true;
  });
  savePrivateMessagesStore();
  renderDmModal();
  renderHeader();
}

function renderDmModal() {
  const threadsList = document.getElementById("dmThreadsList");
  const headerEl = document.getElementById("dmActiveHeader");
  const messagesEl = document.getElementById("dmMessagesContainer");
  if (!threadsList || !headerEl || !messagesEl) return;

  if (!privateMessagesStore[activeDmPartner]) {
    privateMessagesStore[activeDmPartner] = [];
  }
  privateMessagesStore[activeDmPartner].forEach(m => {
    if (m.from === activeDmPartner) m.read = true;
  });
  savePrivateMessagesStore();

  const allPartners = Array.from(new Set([activeDmPartner, ...Object.keys(privateMessagesStore)]));

  threadsList.innerHTML = allPartners.map(partner => {
    const prof = memberDirectory[partner] || {
      username: partner,
      rank: "Club Member",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
    };
    const msgs = privateMessagesStore[partner] || [];
    const lastMsg = msgs[msgs.length - 1];
    const unread = msgs.filter(m => m.from === partner && !m.read).length;
    const isActive = partner === activeDmPartner;

    return `
      <button
        type="button"
        onclick="selectDmConversation('${partner}')"
        class="w-full p-3 text-left flex items-center gap-2.5 transition ${isActive ? 'bg-apricot/65 font-semibold' : 'hover:bg-apricot/30'}"
      >
        <img src="${prof.avatar}" alt="${partner}" class="w-9 h-9 rounded-full object-cover shrink-0" />
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-plum truncate">@${partner}</span>
            ${unread > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">${unread}</span>` : ""}
          </div>
          <p class="text-[11px] text-plum/65 truncate">${lastMsg ? lastMsg.text : `Start a chat with @${partner}`}</p>
        </div>
      </button>
    `;
  }).join("");

  const activeProf = memberDirectory[activeDmPartner] || {
    username: activeDmPartner,
    rank: "Literary Lion",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    currentBook: "Dune — Frank Herbert"
  };

  headerEl.innerHTML = `
    <div class="flex items-center gap-2.5">
      <img src="${activeProf.avatar}" alt="${activeDmPartner}" class="w-8 h-8 rounded-full object-cover" />
      <div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-bold text-plum">@${activeDmPartner}</span>
          <span class="px-2 py-0.2 rounded bg-apricot/70 text-plum text-[10px] font-semibold">${activeProf.rank}</span>
        </div>
        <p class="text-[10px] text-plum/60">Currently Reading: ${activeProf.currentBook || "Classic Literature"}</p>
      </div>
    </div>
    <button
      type="button"
      onclick="closeMessagesModal(); openProfile('${activeDmPartner}');"
      class="px-2.5 py-1 rounded-lg border border-plum/20 hover:bg-apricot/40 text-[11px] font-semibold text-plum transition"
    >
      View Profile
    </button>
  `;

  const activeMsgs = privateMessagesStore[activeDmPartner] || [];
  if (activeMsgs.length === 0) {
    messagesEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-6 text-plum/55">
        <p class="font-serif text-base text-plum mb-1">Begin correspondence with @${activeDmPartner}</p>
        <p class="text-xs">Ask about "${activeProf.currentBook || 'their reading shelf'}" or share a book recommendation.</p>
      </div>
    `;
  } else {
    messagesEl.innerHTML = activeMsgs.map(m => {
      const isMe = m.from === currentUser.username || m.from === "SELF";
      return `
        <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
          <div class="max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${isMe ? 'bg-plum text-peach rounded-br-xs' : 'bg-apricot/60 text-plum rounded-bl-xs'}">
            ${m.text}
          </div>
          <span class="text-[10px] text-plum/45 mt-1 px-1">${isMe ? 'You' : '@' + m.from} • ${m.time}</span>
        </div>
      `;
    }).join("");
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  lucide.createIcons();
}

function handleSendPrivateMessage(event) {
  event.preventDefault();
  if (!currentUser) return;

  const input = document.getElementById("dmMessageInput");
  const text = input.value.trim();
  if (!text) return;

  if (!privateMessagesStore[activeDmPartner]) {
    privateMessagesStore[activeDmPartner] = [];
  }

  privateMessagesStore[activeDmPartner].push({
    id: Date.now(),
    from: currentUser.username,
    to: activeDmPartner,
    text,
    time: "Just now",
    read: true
  });

  input.value = "";
  savePrivateMessagesStore();
  renderDmModal();

  const partnerSnapshot = activeDmPartner;
  const prof = memberDirectory[partnerSnapshot];
  setTimeout(() => {
    const bookMention = prof?.currentBook || "this edition";
    const replies = [
      `That's a sharp observation! I was just annotating a passage in ${bookMention} that touches on the exact same theme.`,
      `Completely agree. Feel free to check my public sticky notes on my profile—I pinned a quote from ${bookMention} earlier today!`,
      `Fascinating point! We should start a dedicated thread on the main feed comparing ${bookMention} with your current reading list.`
    ];
    const replyText = replies[Math.floor(Math.random() * replies.length)];
    privateMessagesStore[partnerSnapshot].push({
      id: Date.now() + 1,
      from: partnerSnapshot,
      to: currentUser ? currentUser.username : "SELF",
      text: replyText,
      time: "Just now",
      read: !document.getElementById("messagesModal").classList.contains("hidden") && activeDmPartner === partnerSnapshot
    });
    savePrivateMessagesStore();
    if (!document.getElementById("messagesModal").classList.contains("hidden")) {
      renderDmModal();
    }
    renderHeader();
  }, 1200);
}

// ==========================================
// AVATAR CROPPER & OWNER-LOCKED PROFILE SAVE
// ==========================================
let currentCropperImage = null;
let cropCanvasOffset = { x: 0, y: 0, scale: 1 };
let isDragging = false;
let dragStart = { x: 0, y: 0 };

function handleAvatarFileSelect(event) {
  if (!currentUser || currentProfileUser !== currentUser.username) {
    alert("You can only edit your own profile picture.");
    return;
  }
  const file = event.target.files[0];
  if (!file) return;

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
  const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.9);

  applyUpdatedAvatar(croppedDataUrl);
  closeCropModal();

  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const formData = new FormData();
    formData.append("avatar", blob, "avatar.jpg");
    try {
      const res = await fetch("/api/me/avatar", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        if (data.avatar_url) applyUpdatedAvatar(data.avatar_url);
      }
    } catch (e) {}
  }, "image/jpeg", 0.9);

  const toast = document.getElementById("profileSaveToast");
  if (toast) {
    toast.textContent = "Avatar updated successfully!";
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  }
}

function applyUpdatedAvatar(newAvatarUrl) {
  if (!currentUser || currentProfileUser !== currentUser.username) return;
  document.getElementById("editAvatarPreview").src = newAvatarUrl;
  document.getElementById("editAvatarInput").value = newAvatarUrl;
  document.getElementById("profileAvatar").src = newAvatarUrl;
  currentUser.avatar = newAvatarUrl;
  localStorage.setItem(`ll_avatar_${currentUser.username}`, newAvatarUrl);
  renderHeader();
}

function saveProfileChanges(event) {
  event.preventDefault();
  if (!currentUser || currentProfileUser !== currentUser.username) {
    alert("You can only edit your own profile.");
    return;
  }

  const avatarUrl = document.getElementById("editAvatarInput").value.trim();
  const book = document.getElementById("editBookInput").value.trim();
  const bio = document.getElementById("editBioInput").value.trim();

  applyUpdatedAvatar(avatarUrl);
  document.getElementById("profileCurrentBook").textContent = book;
  document.getElementById("profileBio").textContent = bio;

  currentUser.currentBook = book;
  currentUser.bio = bio;
  localStorage.setItem(`ll_book_${currentUser.username}`, book);
  localStorage.setItem(`ll_bio_${currentUser.username}`, bio);

  const toast = document.getElementById("profileSaveToast");
  if (toast) {
    toast.textContent = "Profile updated successfully!";
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  }
}

// ==========================================
// AUTHENTICATION & POST CREATION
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

  const endpoint = authMode === "register" ? "/register" : "/login";

  const formData = new URLSearchParams();
  formData.append("email", email);
  formData.append("password", password);
  if (authMode === "register") {
    formData.append("username", usernameInput);
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString()
    });

    if (res.ok || res.redirected) {
      closeAuthModal();
      await syncWithBackend();
      renderHeader();
      fetchAndRenderFeed();
      return;
    } else {
      const msg = await res.text();
      if (errorBox) {
        errorBox.textContent = msg || "Authentication failed.";
        errorBox.classList.remove("hidden");
      }
    }
  } catch (e) {
    alert("Connection error during authentication.");
  }
}

async function handleLogout() {
  try {
    await fetch("/logout", { method: "POST" });
  } catch (e) {}
  currentUser = null;
  myCreatedPostIds.clear();
  currentOwnerFilter = "all";
  showForumView();
}

function openNewPostModal() {
  if (!currentUser) {
    openAuthModal("login");
    return;
  }
  document.getElementById("newPostModal").classList.remove("hidden");
}

function closeNewPostModal() {
  document.getElementById("newPostModal").classList.add("hidden");
}

async function handleCreatePost(event) {
  event.preventDefault();
  if (!currentUser) return;

  const title = document.getElementById("postTitleInput").value.trim();
  const categoryName = document.getElementById("postCategoryInput").value;
  const catId = CATEGORIES_MAP[categoryName] || 1;
  const content = document.getElementById("postContentInput").value.trim();
  const bookInput = document.getElementById("postBookInput");
  const referencedBook = bookInput && bookInput.value.trim() ? bookInput.value.trim() : "Dune — Frank Herbert";

  const payload = {
    title: title,
    content: content,
    category_ids: [catId]
  };

  document.getElementById("postTitleInput").value = "";
  if (bookInput) bookInput.value = "";
  document.getElementById("postContentInput").value = "";
  closeNewPostModal();

  try {
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const createdPost = await res.json();
      if (createdPost && createdPost.id) {
        myCreatedPostIds.add(createdPost.id);
        if (!currentUser.id && createdPost.user_id) {
          currentUser.id = createdPost.user_id;
        }
        localPostBookStore[createdPost.id] = referencedBook;
        localStorage.setItem("ll_post_books", JSON.stringify(localPostBookStore));
      }
      await fetchAndRenderFeed();
      const profileView = document.getElementById("profileView");
      if (profileView && !profileView.classList.contains("hidden")) {
        await renderProfilePosts();
      }
      return;
    }
  } catch (e) {}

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

  myCreatedPostIds.add(fallbackPost.id);
  localCreatedPosts.unshift(fallbackPost);
  posts.unshift(fallbackPost);
  renderFeedItems(posts);

  const profileView = document.getElementById("profileView");
  if (profileView && !profileView.classList.contains("hidden")) {
    await renderProfilePosts();
  }
}
