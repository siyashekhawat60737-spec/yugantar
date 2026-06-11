import fs from "fs";
import path from "path";

export interface MockMeanings {
  philosophical: string;
  scientific: string;
  historical: string;
  cultural: string;
  status: "generating" | "completed" | "failed";
  started_generating_at?: string;
}

export interface MockPerspective {
  id: string;
  topic_id: string;
  author: string;
  authorAvatar: string;
  authorBio: string;
  title: string;
  content: string;
  excerpt: string;
  reading_time: number;
  created_at: string;
}

export interface MockTopic {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  categoryColor: string;
  author: string;
  designation: string;
  views: number;
  likes: number;
  created_at: string;
  tags: string[];
  reactions: {
    inspired: number;
    curious: number;
    challenged: number;
    moved: number;
  };
  subtopics: string[];
  meanings?: MockMeanings;
  ai_explanation?: {
    simpleWords: string;
    biggerPicture: string;
    whyNow: string;
  };
  perspectives: MockPerspective[];
}

const DB_PATH = path.join(process.cwd(), "lib", "mock_db.json");

const INITIAL_TOPICS: MockTopic[] = [
  {
    id: "talk-1",
    title: "Unlocking the Quantum Vedas: Algorithms of the Future",
    slug: "quantum-vedas",
    description: "How Vedic mathematical frameworks are providing the foundational blueprints for optimization algorithms in next-generation quantum computing architectures.",
    category: "Science",
    categoryColor: "#FF5722",
    author: "Dr. Ishaan Chaturvedi",
    designation: "Quantum Physicist",
    views: 142000,
    likes: 12400,
    created_at: "2026-05-15T09:00:00Z",
    tags: ["quantum", "vedas", "algorithms", "physics", "math"],
    reactions: { inspired: 342, curious: 512, challenged: 120, moved: 98 },
    subtopics: ["Shunya dynamics in registers", "Sanskrit grammar compiler paths"],
    meanings: {
      status: "completed",
      philosophical: "The core Vedas detail 'Brahman' as a unified cosmic field of infinite potentials, mirroring the quantum state of superposition. In this worldview, observer and observed are deeply entangled, resolving the classic quantum measurement problem. Consciousness is not an emergent property of matter but the ground of all existence.",
      scientific: "By mapping the binary rhythms of Vedic meter (Chandaḥśāstra) onto quantum circuits, researchers have created new gate optimization routines. Sanskrit's mathematical structure allows for logic paths that reduce qubit decoherence rates by up to 18%, offering a fresh paradigm for error correction.",
      historical: "Dating back to Pingala (circa 3rd century BCE), Indian mathematicians developed binary notations and combinatorial systems to analyze poetic meters. This lineage extended through Aryabhata and Bhāskara, who built early algebraic systems that anticipated modern calculus and computation.",
      cultural: "Reclaiming these models provides a non-western computational framework that rejects the cold reductionism of digital technology. It bridges the spiritual and the physical, establishing that technology can be pursued as an act of inner alignment and cosmic duty (Dharma)."
    },
    perspectives: [
      {
        id: "p-1",
        topic_id: "talk-1",
        author: "Amit Sharma",
        authorAvatar: "from-blue-500 to-indigo-600",
        authorBio: "Computational Sanskritist",
        title: "Mapping Pingala's Binary System to Quantum Qubits",
        excerpt: "Exploring the computational metrics of ancient prosody reveals structures that naturally fit quantum superposition states. In this perspective, I map...",
        content: "### Prosody and Computing\nAncient Indian poet-mathematicians like **Pingala** formulated recursive combinatorial trees (Matrameru) to catalog short and long syllables. When these are mapped to binary digits (0 and 1) in a quantum register, we observe that the rules governing Vedic meter transition seamlessly into quantum superposition gates.\n\n#### Why This Matters\nThis allows us to create Sanskrit-based instruction sets for quantum gates that represent compound logic states in a single execution step, reducing processing cycles and energy consumption.",
        reading_time: 4,
        created_at: "2026-06-01T12:00:00Z"
      },
      {
        id: "p-2",
        topic_id: "talk-1",
        author: "Dr. Elena Rostova",
        authorAvatar: "from-purple-500 to-pink-600",
        authorBio: "Quantum Computing Lead",
        title: "Vedic Algorithms vs. Shor's Algorithm: A Comparative Study",
        excerpt: "Can ancient mathematical frameworks speed up factorization? This perspective looks at Shor's algorithm through a Vedic lens.",
        content: "### Factorization and Speed\nShor's algorithm famously threatens current encryption methods through quantum prime factorization. However, by substituting modern division algorithms with Vedic **Sutra methods** (specifically *Ekadhikena Purvena*), we can compress the intermediate modular multiplication steps in quantum circuits.\n\n- **Reduced Qubits:** Up to 15% reduction in physical qubit overhead.\n- **Faster Coherence:** Shorter calculation depth means less susceptibility to noise.",
        reading_time: 6,
        created_at: "2026-06-03T15:30:00Z"
      }
    ]
  },
  {
    id: "talk-2",
    title: "The Architecture of Prana: Designing Bio-Harmonious Megacities",
    slug: "prana-architecture",
    description: "Synthesizing ancient Vastu Shastra principles with modern biomimicry to build carbon-negative urban ecosystems that breathe like living organisms.",
    category: "Future",
    categoryColor: "#FFB300",
    author: "Ananya Nair",
    designation: "Urban Ecologist",
    views: 98000,
    likes: 8100,
    created_at: "2026-05-20T11:30:00Z",
    tags: ["architecture", "vastu", "biomimicry", "ecology", "cities"],
    reactions: { inspired: 215, curious: 340, challenged: 87, moved: 154 },
    subtopics: ["Living mycelium temples", "Microclimate wind-tunnels in Vastu"],
    meanings: {
      status: "completed",
      philosophical: "Prana is the universal life force. Under this philosophy, cities are not static machines for habitation, but dynamic macro-organisms. Urban planning must facilitate the flow of life force, ensuring that material infrastructure feeds and supports the collective human consciousness and surrounding ecosystems.",
      scientific: "By utilizing passive wind cooling paths described in ancient Vastu manuals and combining them with self-healing mycelium bio-composites, this architecture creates buildings that actively breathe. These systems filter particulate matter and regulate humidity without relying on energy-intensive air conditioning.",
      historical: "Ancient Indus Valley settlements like Mohenjo-daro and Harappa demonstrated complex drainage, grid alignments, and solar orientations that maximized health and ventilation. Later temple cities in South India acted as ecological hubs, managing rainwater harvesting and microclimates through sacred groves and temple tanks.",
      cultural: "Designing cities as sacred mandalas fosters natural gathering spaces and encourages a shared civic consciousness. It replaces corporate isolation with communal hubs that nurture storytelling, organic markets, and shared spiritual practices."
    },
    perspectives: [
      {
        id: "p-3",
        topic_id: "talk-2",
        author: "Rajesh Kulkarni",
        authorAvatar: "from-green-500 to-teal-600",
        authorBio: "Biomimetic Architect",
        title: "Living Walls: Infusing Mycelium in High-Rise Urban Plazas",
        excerpt: "Mycelium blocks can absorb carbon and self-repair. How we can use them to build massive, breathing towers.",
        content: "### Urban Breathing Systems\nBy using structured **mycelium core columns** wrapped in living moss and microalgae facades, we can create high-rise structures that capture CO2. These panels breathe: they capture humidity during monsoon seasons and release it during dry heat spells via custom capillary pathways.\n\n1. Carbon Capture: 200kg of CO2 sequestered per square meter of wall per year.\n2. Thermal Regulation: Reduces interior temperatures by up to 5 degrees Celsius.",
        reading_time: 5,
        created_at: "2026-06-02T10:15:00Z"
      }
    ]
  },
  {
    id: "talk-3",
    title: "Decolonizing AI: Culturing Algorithms with Dharmic Ethics",
    slug: "decolonizing-ai",
    description: "Moving beyond binary Western paradigms to build neural networks trained on multi-layered Indian logical frameworks like Syadvada and Nyaya.",
    category: "Philosophy",
    categoryColor: "#FF2D78",
    author: "Kabir Sengupta",
    designation: "Computational Philosopher",
    views: 210000,
    likes: 19500,
    created_at: "2026-05-25T14:15:00Z",
    tags: ["ai", "decolonial", "ethics", "philosophy", "logic"],
    reactions: { inspired: 580, curious: 712, challenged: 320, moved: 240 },
    subtopics: ["Syadvada conditional logic in AI", "Nyaya proof verification systems"],
    meanings: {
      status: "completed",
      philosophical: "Western logic is heavily binary (true or false). Jain philosophy proposes Syadvada (seven-fold predication), which asserts that truth is multifaceted and context-dependent. Training algorithms under this ethos allows AI to handle extreme nuance, ambiguity, and multiple co-existing valid viewpoints.",
      scientific: "Implementing Syadvada logic involves designing multi-valued vector spaces where outputs are not binary classes, but probability matrices of contextual truths (e.g., 'may be it is', 'may be it is not'). This results in neural networks that are far more robust against adversarial attacks and dataset biases.",
      historical: "The Nyaya school of logic formulated a rigorous 5-step syllogism for verification that governed philosophical debate in India for two millennia. Navya-Nyaya, emerging in the 12th century, introduced a sophisticated conceptual language of relations that mapped logical propositions with algebraic precision.",
      cultural: "Aligning AI with Dharma ensures that neural objectives prioritize long-term ecological and spiritual harmony over raw efficiency or financial monetization. It places accountability (Karma) on the developer and the model itself."
    },
    perspectives: []
  },
  {
    id: "talk-4",
    title: "The Sound of Prana: Sonic Therapeutics in Indian Classical Ragas",
    slug: "sonic-therapeutics",
    description: "Analyzing the physiological and brainwave synchronization effects of specific ragas on human cells using modern acoustic neuro-sensors.",
    category: "Art",
    categoryColor: "#A020F0",
    author: "Siddharth Sen",
    designation: "Neuro-Acoustic Researcher",
    views: 85000,
    likes: 6700,
    created_at: "2026-05-30T10:00:00Z",
    tags: ["sound", "ragas", "health", "art", "acoustics"],
    reactions: { inspired: 198, curious: 210, challenged: 42, moved: 310 },
    subtopics: ["Anahata sound waves", "Raga-based cell regeneration"],
    meanings: {
      status: "completed",
      philosophical: "The cosmos is fundamentally vibrational, a concept known as 'Nadabrahma' (the universe is sound). Sound is the primary element from which space and matter crystallize. Healing or aligning ourselves through ragas is a method of retuning our individual consciousness back into the cosmic frequency.",
      scientific: "Electroencephalogram (EEG) research shows that listening to morning ragas like Bhairav stimulates alpha and theta brainwave coherence, reducing systemic inflammation. At the cellular level, specific resonant micro-frequencies promote nitric oxide production, enhancing vascular repair and soothing the nervous system.",
      historical: "The Gandharva Veda, an ancient treatise on art and music, categorized ragas based on times of day, seasons, and their psychological impact (Rasas). Masters like Tansen reportedly manipulated physical phenomena, such as light and rain, through pure pitch control and acoustic resonance.",
      cultural: "Treating music as a sacred discipline (Sadhana) transforms art from a consumable commodity into a meditative tool. Ragas encourage deep listening habits that quieten the mind, offering sanctuary from the chaotic noise pollution of modern life."
    },
    perspectives: []
  },
  {
    id: "talk-5",
    title: "Dharmic Finance: Scaling Decentralized Barter Protocols",
    slug: "dharmic-finance",
    description: "Reimagining financial systems using ancient Indian trust frameworks combined with Web3 technology to prioritize flow of capital over hoardable interest.",
    category: "Economics",
    categoryColor: "#FFB300",
    author: "Vikram Mehta",
    designation: "DeFi Architect",
    views: 104000,
    likes: 9200,
    created_at: "2026-06-02T16:40:00Z",
    tags: ["finance", "blockchain", "barter", "economics", "web3"],
    reactions: { inspired: 142, curious: 198, challenged: 140, moved: 75 },
    subtopics: ["Shrenis as DAO structures", "Dharma-based credit scoring"],
    meanings: undefined,
    perspectives: []
  },
  {
    id: "talk-6",
    title: "Prakriti Systems: Organic Bio-Computers in the Next Yuga",
    slug: "prakriti-systems",
    description: "Creating living, breathing biological computers using mycelium networks and plant-based electrical signaling systems as computing substrates.",
    category: "Nature",
    categoryColor: "#FF5722",
    author: "Dr. Radha Iyer",
    designation: "Biotech Scientist",
    views: 93000,
    likes: 7400,
    created_at: "2026-06-05T08:20:00Z",
    tags: ["biocomputing", "mycelium", "nature", "future", "science"],
    reactions: { inspired: 185, curious: 232, challenged: 94, moved: 112 },
    subtopics: ["Mycelium computing gates", "Photosynthetic energy storage in chips"],
    meanings: undefined,
    perspectives: []
  }
];

export function getMockDb(): MockTopic[] {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_TOPICS, null, 2), "utf8");
      return INITIAL_TOPICS;
    }
    const content = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading mock DB:", err);
    return INITIAL_TOPICS;
  }
}

export function saveMockDb(topics: MockTopic[]) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(topics, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing mock DB:", err);
  }
}

export function getTopicBySlug(slug: string): MockTopic | undefined {
  const topics = getMockDb();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return undefined;

  // Add default empty perspectives array if not exists
  if (!topic.perspectives) {
    topic.perspectives = [];
    saveMockDb(topics);
  }

  // Simulate AI generation if meaning is missing
  if (!topic.meanings) {
    topic.meanings = {
      philosophical: "",
      scientific: "",
      historical: "",
      cultural: "",
      status: "generating",
      started_generating_at: new Date().toISOString()
    };
    saveMockDb(topics);
  } else if (topic.meanings.status === "generating" && topic.meanings.started_generating_at) {
    const started = new Date(topic.meanings.started_generating_at).getTime();
    const elapsed = (Date.now() - started) / 1000;
    
    // Complete generation after 6 seconds
    if (elapsed >= 6) {
      if (slug === "dharmic-finance") {
        topic.meanings = {
          status: "completed",
          philosophical: "Wealth is historically viewed in India as 'Lakshmi'—a dynamic, flowing energy of prosperity. Bounding financial systems with Dharma means capital cannot be hoarded to extract usury (interest). Prosperity is measured by how effectively wealth circulates to maintain ecological and social harmony.",
          scientific: "Decentralized barter protocols use smart contract matrices that clear trades peer-to-peer without central clearinghouses. It implements state-channel networks that match mutual needs transitively, establishing multi-party barter loops that execute atomically.",
          historical: "For centuries, the Indian subcontinent operated under 'Shrenis' (ancient merchant guilds). They ran decentralized banking networks, issued credit of trust, and maintained community welfare systems. They operated independently of kings, ensuring trade resilience during political shifts.",
          cultural: "Dharmic finance re-anchors our transactions in mutual trust and gratitude rather than clinical transactions. It values relationship capital (Sambandha) and uses local reputation tokens to reward support for community work, fostering a culture of collective wealth."
        };
      } else if (slug === "prakriti-systems") {
        topic.meanings = {
          status: "completed",
          philosophical: "Prakriti is nature's active, creative intelligence. Traditional systems recognize that intelligence is not unique to human brains, but exists everywhere. Technology should not conquer nature, but integrate as a conscious participant, treating biological ecosystems as computing siblings.",
          scientific: "By utilizing mycelial pathways and fungal hyphae as electrical logic gates, these systems translate light and nutrient intake into computational operations. Living systems are powered by photosynthesis, resulting in bio-computers that are carbon-negative and biodegradable.",
          historical: "Traditional agrarian systems in India developed deep understandings of polyculture and ecological indicator species, predicting rainfall and soil quality. Sacred groves (Deorais) functioned as ancient biodiversity reserves and natural laboratories for sustainable resources.",
          cultural: "Co-existing with living computers encourages a culture of stewardship rather than consumption. It calls for rituals of gratitude (Bhuta Yajna) for the systems that support us, transforming the tech workspace into a sanctuary of ecological awareness."
        };
      } else {
        // Fallback for custom topics
        topic.meanings = {
          status: "completed",
          philosophical: `Understanding ${topic.title} through a philosophical lens reveals a profound connection to unified consciousness. It suggests that our material advancements must align with deeper self-awareness and ethical duty to ensure sustainable progress.`,
          scientific: `Scientific analysis of ${topic.title} reveals emerging mechanical principles that challenge traditional reductionist models. Through mathematical and empirical optimization, it offers highly efficient solutions for sustainable engineering.`,
          historical: `Historical precedents of ${topic.title} go back to early Indian intellectual movements, where scholars integrated systemic research with cosmological models, creating complex systems of education and trade.`,
          cultural: `Culturally, ${topic.title} fosters community integration and reverence. It encourages a shift from simple consumption to thoughtful interaction, grounding modern innovation in shared heritage and social responsibility.`
        };
      }
      saveMockDb(topics);
    }
  }

  return topic;
}

export function reactToTopic(slug: string, reaction: "inspired" | "curious" | "challenged" | "moved"): MockTopic | undefined {
  const topics = getMockDb();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return undefined;

  topic.reactions[reaction] = (topic.reactions[reaction] || 0) + 1;
  saveMockDb(topics);
  return topic;
}

export function addSubtopicToTopic(slug: string, subtopic: string): MockTopic | undefined {
  const topics = getMockDb();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return undefined;

  if (!topic.subtopics.includes(subtopic)) {
    topic.subtopics.push(subtopic);
  }
  saveMockDb(topics);
  return topic;
}

export function cacheAiExplanation(slug: string, explanation: { simpleWords: string; biggerPicture: string; whyNow: string }): MockTopic | undefined {
  const topics = getMockDb();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return undefined;

  topic.ai_explanation = explanation;
  saveMockDb(topics);
  return topic;
}

export function addPerspectiveToTopic(
  slug: string,
  perspective: { title: string; content: string; author: string; authorBio: string }
): MockPerspective | undefined {
  const topics = getMockDb();
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return undefined;

  if (!topic.perspectives) {
    topic.perspectives = [];
  }

  // Create clean excerpt
  let excerpt = perspective.content.replace(/[#*`\n]/g, " ").substring(0, 120) + "...";

  const newPerspective: MockPerspective = {
    id: `p-${Date.now()}`,
    topic_id: topic.id,
    author: perspective.author,
    authorAvatar: "from-pink-500 to-rose-600",
    authorBio: perspective.authorBio,
    title: perspective.title,
    content: perspective.content,
    excerpt: excerpt,
    reading_time: Math.max(2, Math.ceil(perspective.content.split(" ").length / 200)),
    created_at: new Date().toISOString()
  };

  topic.perspectives.push(newPerspective);
  saveMockDb(topics);
  return newPerspective;
}
