//demo stuff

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
  { id: 1001, user_id: 110, username: "dostoevsky_notes", category_ids: [1], book_referenced: "The Brothers Karamazov — Fyodor Dostoevsky", title: "Why Ivan's 'Grand Inquisitor' remains the ultimate test of free will", content: "Even though Dostoevsky intended Zosima's life to answer Ivan's rebellion, the sheer rhetorical force of the Grand Inquisitor scene in Seville almost tips the moral scale of the entire novel.\n\nDoes Alyosha's silent kiss refute the Inquisitor, or merely forgive him?", created_at: "2026-11-03 09:15", like_count: 64, dislikes: 2, comment_count: 2 },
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
    { id: 9001, post_id: 1001, user_id: 112, username: "camus_absurd", content: "Ivan's refusal of the 'ticket to harmony' if it costs a single child's tear is the foundation of metaphysical rebellion.", created_at: "2 hours ago", like_count: 14, dislike_count: 0, user_liked: false, user_disliked: false, author_liked: true, author_disliked: false, parent_id: null, replies: [] },
    { id: 9002, post_id: 1001, user_id: 116, username: "plato_cave", content: "Notice how the Inquisitor does all the talking while the Prisoner never utters a word—dialogic silence as refutation.", created_at: "1 hour ago", like_count: 8, dislike_count: 0, user_liked: false, user_disliked: false, author_liked: false, author_disliked: false, parent_id: null, replies: [] }
  ],
  1010: [
    { id: 9003, post_id: 1010, user_id: 107, username: "tolkien_philologist", content: "'I do not want to be here'—that speech to the defenders on the Delphic Battlement has the cadence of Old English heroic elegy.", created_at: "3 hours ago", like_count: 19, dislike_count: 0, user_liked: false, user_disliked: false, author_liked: true, author_disliked: false, parent_id: null, replies: [] },
    { id: 9004, post_id: 1010, user_id: 101, username: "clara_m", content: "The contrast between Angron's butcher's nails and Sanguinius's tragic lucidity makes the duel at the Gate unforgettable.", created_at: "1 hour ago", like_count: 11, dislike_count: 0, user_liked: false, user_disliked: false, author_liked: false, author_disliked: false, parent_id: null, replies: [] }
  ],
  1011: [
    { id: 9005, post_id: 1011, user_id: 109, username: "ursula_hainish", content: "Appendix I ('The Ecology of Dune') should honestly be required reading in every environmental humanities seminar!", created_at: "4 hours ago", like_count: 12, dislike_count: 0, user_liked: false, user_disliked: false, author_liked: true, author_disliked: false, parent_id: null, replies: [] }
  ]
};

const DEFAULT_STICKY_NOTES = [
  { id: 1, book: "Dune — Frank Herbert (p. 274)", tag: "Ecology & Lore", color: "sage", isPrivate: false, note: "Liet-Kynes' ecological lecture isn't exposition—it's a liturgical prayer for water discipline.", author: "clara_m" },
  { id: 2, book: "Echoes of Eternity — Aaron Dembski-Bowden (p. 412)", tag: "Key Quote", color: "amber", isPrivate: false, note: "Foresight is a cage when courage demands you step onto the battlement anyway.", author: "sanguinius_ix" },
  { id: 3, book: "Ficciones — Jorge Luis Borges (p. 68)", tag: "Metaphysics", color: "lavender", isPrivate: false, note: "To compose the Quixote at the beginning of the seventeenth century was a reasonable undertaking; in the twentieth, it is almost impossible.", author: "borges_labyrinth" },
  { id: 4, book: "Persuasion — Jane Austen (p. 237)", tag: "Character Study", color: "rose", isPrivate: false, note: "You pierce my soul. I am half agony, half hope. Tell me not that I am too late.", author: "austen_irony" },
  { id: 5, book: "Meditations — Marcus Aurelius (Book IV.3)", tag: "Stoic Practice", color: "sky", isPrivate: false, note: "People look for retreats for themselves, in the country, by the coast, or in the hills... Nowhere can a person find a quieter or more untroubled retreat than in their own mind.", author: "aurelius_stoic" }
];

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
