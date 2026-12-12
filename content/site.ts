// Single source of site content. Facts come from resume.txt; edit here when the resume changes.

export const siteUrl = "https://smitportfolio-three.vercel.app";

export const person = {
  name: "Smit Faldu",
  role: "AI Engineer",
  tags: ["Agentic AI", "Multi-Agent Systems", "RAG & GraphRAG"],
  location: "Ahmedabad, Gujarat",
  now: "AI Programming Intern at Mimic Productions",
  quote: "Agents that reason in steps, retrieve what they know, and speak in real time.",
  summary:
    "AI Engineer focused on agentic AI and LLM applications. Builds stateful multi-agent workflows with LangChain and LangGraph, and RAG and GraphRAG pipelines with LlamaIndex and FAISS. Currently bringing AI conversation to 3D personas at Mimic Productions. Also builds real-time voice agents, full-stack interfaces with React and Next.js, and ships FastAPI services with Docker on GCP and Hugging Face Spaces.",
};

export const contact = {
  email: "smitfaldu2006@gmail.com",
  linkedin: "https://www.linkedin.com/in/smit-faldu-450b9a23a/",
  github: "https://github.com/smit-faldu",
};

export const skills = [
  { group: "Agentic AI & LLMs", items: ["LangChain", "LangGraph", "AutoGen", "LlamaIndex", "Multi-agent orchestration", "Tool calling", "Structured output", "Guardrails", "LLM-as-a-judge", "Prompt engineering"] },
  { group: "Retrieval", items: ["RAG", "GraphRAG", "Knowledge graphs", "FAISS", "sentence-transformers", "Query rewriting", "NetworkX"] },
  { group: "Voice AI", items: ["LiveKit", "Pipecat", "WebRTC", "STT", "TTS", "Voice activity detection", "Turn detection"] },
  { group: "Models & Local LLMs", items: ["Gemini", "Ollama", "Hugging Face Transformers", "PyTorch", "TensorFlow", "Scikit-learn"] },
  { group: "Languages & Backend", items: ["Python", "JavaScript", "SQL", "FastAPI", "WebSockets", "MongoDB", "SQLite", "Pandas", "NumPy", "Playwright"] },
  { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "Streamlit"] },
  { group: "Deployment", items: ["Docker", "GCP Cloud Run", "Hugging Face Spaces", "CI/CD"] },
];

export const experience = [
  {
    company: "Mimic Productions",
    role: "AI Programming Intern",
    period: "Jul 2026 – Present",
    place: "",
    points: [
      "Implementing AI conversation for the company's existing 3D personas, so the characters can hold natural, context-aware dialogue.",
      "Designing the LangGraph workflow and building LangChain agents that drive the persona's conversation logic, with a RAG pipeline to ground answers in persona and company knowledge.",
      "Managing the company's internal AI features and helping internal teams integrate AI into their day-to-day work.",
      "Researching new AI models, frameworks and techniques, and turning the findings into improvements for the persona and internal tools.",
    ],
  },
  {
    company: "VertxAI",
    role: "AI/ML Intern",
    period: "Mar 2025 – Aug 2025",
    place: "Remote, India",
    points: [
      "Developed Generative AI and agentic pipelines focused on LLM integration and retrieval-augmented generation (RAG).",
      "Designed LangChain and LangGraph workflows enabling multi-agent reasoning and task automation.",
      "Built and deployed FastAPI backend services for AI-powered applications.",
      "Optimized FAISS vector retrieval and embedding pipelines to improve accuracy and latency in production workloads.",
      "Deployed AI services on GCP (Cloud Run) with Docker alongside senior engineers, following CI/CD practices.",
    ],
  },
];

export const education = [
  { school: "SAL Institute of Technology & Engineering Research", degree: "B.Tech in Computer Engineering", period: "May 2024 – Present", place: "Ahmedabad, Gujarat" },
  { school: "Government Polytechnic, Ahmedabad", degree: "Diploma in Computer Engineering", period: "Aug 2021 – May 2024", place: "Ahmedabad, Gujarat" },
];

export const projects = [
  {
    slug: "clouddash",
    repo: "https://github.com/smit-faldu/cloudedash",
    blurb: "Four LangGraph agents triage, answer, bill and escalate B2B support, with cited RAG answers and two-tier guardrails.",
    facts: ["4 agents","FAISS RAG + citations","LLM-as-a-judge"],
    title: "CloudDash",
    kind: "Multi-Agent Customer Support System",
    points: [
      "Stateful LangGraph system of four agents (triage, technical, billing, escalation) for a B2B SaaS platform; triage classifies intent with Gemini structured output and routes low-confidence queries to escalation.",
      "Technical agent runs context-aware RAG with query rewriting over FAISS and cites source article IDs in every answer.",
      "Billing agent uses ReAct tool calls with parameterized SQL on SQLite; refunds hand off to a human.",
      "Two-tier guardrails: input filters for prompt injection, PII and SQL injection, plus output checks backed by an LLM-as-a-judge.",
    ],
    stack: ["Python", "LangChain", "LangGraph", "Gemini", "FAISS", "SQLite", "FastAPI", "Docker", "Hugging Face Spaces"],
  },
  {
    slug: "graphrag",
    repo: "https://github.com/smit-faldu/AI-Article-GraphRAG",
    blurb: "Multi-hop retrieval over a weighted Wikipedia knowledge graph, answering the questions plain RAG misses.",
    facts: ["535 articles","4,471 chunks","~60K links"],
    title: "AI-Article GraphRAG",
    kind: "Knowledge-graph retrieval",
    points: [
      "Scraped 535 AI-related Wikipedia articles into a knowledge graph of 4,471 chunks and ~60K weighted links, with PageRank importance and Louvain topic communities.",
      "Edge weights (1–4) from hyperlinks and real prose mentions, so retrieval follows strong relationships.",
      "Custom LlamaIndex GraphRAG retriever: vector seeds, multi-hop expansion over strong edges, token-budgeted breadth-first ranking.",
      "Cited Gemini answers showing the graph path to each source; FastAPI API, interactive graph explorer and a RAG-vs-GraphRAG CLI.",
    ],
    stack: ["Python", "LlamaIndex", "Gemini", "sentence-transformers", "NetworkX", "FastAPI", "D3.js", "Tailwind CSS"],
  },
  {
    slug: "voice",
    repo: "https://github.com/smit-faldu/livekit-voice-agent",
    blurb: "A fully local voice assistant: audio stays on the CPU and only transcribed text reaches the LLM.",
    facts: ["Silero VAD","faster-whisper","Piper TTS"],
    title: "Local Voice Assistant",
    kind: "LiveKit Agents",
    points: [
      "Browser voice assistant on a self-hosted LiveKit server over WebRTC; audio processed locally on CPU, only transcribed text reaches the LLM.",
      "Real-time pipeline: Silero VAD → turn detector → faster-whisper STT → LangGraph + Gemini with tools → Piper TTS, with custom LiveKit STT and TTS plugins.",
      "Lower latency via preemptive generation and tuned endpointing; per-turn latency logs and a word-error-rate STT comparison tool.",
      "React (Vite) client and a FastAPI token API with access-key authentication.",
    ],
    stack: ["Python", "LiveKit Agents", "WebRTC", "faster-whisper", "Piper", "Silero VAD", "LangGraph", "Gemini", "React", "FastAPI"],
  },
  {
    slug: "mock-pitch",
    repo: "https://github.com/smit-faldu/Ai_Mock_Pitching",
    blurb: "Rehearse a pitch against an AI investor that questions, evaluates and adapts in real time.",
    facts: ["Whisper","ElevenLabs","WebSockets"],
    title: "AI Mock Pitch",
    kind: "Voice agent",
    points: [
      "Voice agent that simulates investor Q&A so founders can rehearse, with Whisper STT and ElevenLabs TTS.",
      "LangChain + LangGraph workflows for context-aware questioning, answer evaluation and adaptive flow.",
      "Audio streamed over FastAPI WebSockets, sessions in MongoDB for feedback analytics, deployed on GCP Cloud Run with Docker.",
    ],
    stack: ["Python", "FastAPI", "WebSockets", "LangChain", "LangGraph", "Whisper", "ElevenLabs", "MongoDB", "Docker", "GCP"],
  },
  {
    slug: "arxiv",
    repo: "https://github.com/smit-faldu/ArXiv_Research_AI",
    blurb: "AutoGen agents that retrieve, summarize and answer questions on ArXiv papers.",
    facts: ["AutoGen","Streamlit","HF Spaces"],
    title: "ArXiv Research Agent",
    kind: "Multi-agent research assistant",
    points: [
      "AutoGen multi-agent assistant that retrieves, summarizes and answers questions on ArXiv papers.",
      "Specialized retrieval and summarization agents collaborate on concise, structured answers.",
      "Streamlit interface with JSON and Markdown export; Docker on Hugging Face Spaces.",
    ],
    stack: ["Python", "AutoGen", "Hugging Face Transformers", "Streamlit", "Docker", "Hugging Face Spaces"],
  },
];
