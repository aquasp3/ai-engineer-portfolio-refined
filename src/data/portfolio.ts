export const contact = {
  email: "sathvikkonduri14@gmail.com",
  mailto: "mailto:sathvikkonduri14@gmail.com",
  linkedin: "https://www.linkedin.com/in/sathvik-konduri",
  github: "https://github.com/aquasp3",
  medium: "https://medium.com/@sathvikkonduri14",
  portfolio: "https://sathvikkonduri.vercel.app",
  resume: "/Sathvik-Konduri-Resume.pdf",
};

export type ProjectCategory = "RAG & Agents" | "Speech & CV" | "Full-Stack & ML";

export type Project = {
  title: string;
  tag: string;
  category: ProjectCategory;
  summary: string;
  outcome: string;
  repo: string;
  liveUrl?: string;
  metrics?: string[];
  stack: string[];
  stages: { label: string; note: string }[];
};

export type BlogPost = {
  title: string;
  subtitle: string;
  date: string;
  readTime: string;
  tags: string[];
  url: string;
};

export const projects: Project[] = [
  {
    title: "Hybrid Semantic FAQ Retrieval Engine",
    tag: "FAISS / BGE-SMALL / CROSS-ENCODER / FASTAPI",
    category: "RAG & Agents",
    summary: "Two-stage lexical and dense banking FAQ search engine with cross-encoder re-ranking and out-of-scope rejection.",
    outcome: "0.906 Top-3 accuracy, 81.2% out-of-scope rejection, and ~82ms P95 latency across 80 queries.",
    repo: "deccan-faq-search",
    metrics: ["Top-3: 0.906", "P95: ~82ms", "OOS Rejection: 81.2%"],
    stack: ["Python", "FastAPI", "FAISS", "Sentence Transformers", "TF-IDF"],
    stages: [
      { label: "Hybrid Search", note: "Combines TF-IDF sparse matching with BAAI/bge-small-en-v1.5 FAISS embeddings." },
      { label: "Re-Ranker", note: "Cross-encoder (ms-marco-MiniLM-L-6-v2) re-scores top candidates for precision." },
      { label: "OOS Guardrail", note: "Confidence thresholding rejects 81.2% of out-of-scope queries cleanly." },
      { label: "FastAPI", note: "Serves ranked answers at ~82ms P95 end-to-end latency." },
    ],
  },
  {
    title: "Dual-Language English–Telugu TTS Pipeline",
    tag: "FASTSPEECH 2 / PYTORCH / SPEECH AI",
    category: "Speech & CV",
    summary: "End-to-end FastSpeech 2 acoustic Text-to-Speech model trained across English (Svarah) and Telugu speech corpora.",
    outcome: "12,000 training steps with custom character-level alignment and variance adaptor analysis.",
    repo: "fastspeech2-dual-tts-english-telugu",
    metrics: ["12k Steps", "Bilingual: EN + TE"],
    stack: ["Python", "PyTorch", "FastSpeech 2", "Speech Processing"],
    stages: [
      { label: "Alignment", note: "Custom character-level alignment maps bilingual phonemes and durations." },
      { label: "Variance", note: "Variance adaptor models pitch, energy, and duration contours across languages." },
      { label: "Training", note: "Trained for 12,000 steps on Svarah (English) and Telugu datasets." },
      { label: "Synthesis", note: "Generates mel-spectrograms and intelligible speech waveforms in both languages." },
    ],
  },
  {
    title: "ER Crowd Forecasting & CCTV Monitoring",
    tag: "YOLOV8 / OPENCV / GRU-LSTM / STREAMLIT",
    category: "Speech & CV",
    summary: "Real-time emergency room occupancy detection and short-horizon crowd forecasting dashboard.",
    outcome: "Automated CCTV headcount tracking paired with GRU/LSTM surge forecasting.",
    repo: "er-crowd-forecasting",
    metrics: ["Real-Time CV", "GRU / LSTM"],
    stack: ["Python", "YOLOv8", "OpenCV", "PyTorch", "Streamlit"],
    stages: [
      { label: "CCTV Feed", note: "OpenCV ingests video streams and extracts frames for occupancy analysis." },
      { label: "YOLOv8", note: "Detects and counts waiting-area crowd density in real time." },
      { label: "GRU / LSTM", note: "Sequence models forecast upcoming emergency room congestion trends." },
      { label: "Dashboard", note: "Streamlit interface surfaces live occupancy counts and surge alerts." },
    ],
  },
  {
    title: "RAG-Based SaaS Billing Assistant (HITL)",
    tag: "LANGGRAPH / OLLAMA / CHROMADB / PYTHON",
    category: "RAG & Agents",
    summary: "Grounded enterprise billing assistant with intent routing and discrete retrieval and generation stages.",
    outcome: "HITL approval before refund actions.",
    repo: "rag-billing-assistant-hitl",
    metrics: ["Local LLM: phi3:mini", "HITL Gated"],
    stack: ["LangGraph", "Ollama", "ChromaDB", "Python"],
    stages: [
      { label: "Docs", note: "Enterprise billing documentation is the grounded source." },
      { label: "ChromaDB", note: "Relevant documentation chunks are retrieved from the vector store." },
      { label: "LangGraph", note: "Retrieval and generation run as explicit workflow stages." },
      { label: "HITL approval", note: "Refund requests pause for a human approval before action." },
    ],
  },
  {
    title: "PlayNest — Kids' Play Zone Booking Platform",
    tag: "REACT / TYPESCRIPT / TAILWIND / SUPABASE",
    category: "Full-Stack & ML",
    summary: "Web platform for discovering and booking kids' play zones (ages 0–8) in Tier-2 and Tier-3 Indian cities.",
    outcome: "Responsive production app with live venue discovery and slot booking.",
    repo: "playnest",
    metrics: ["Ages 0–8", "Full-Stack"],
    stack: ["React", "TypeScript", "Tailwind CSS", "Supabase"],
    stages: [
      { label: "Discovery", note: "Parents filter verified play zones by city, age group, and amenities." },
      { label: "Availability", note: "Slot checks prevent double-booking across time windows." },
      { label: "Supabase", note: "Handles authentication, venue listings, and booking records." },
      { label: "Frontend", note: "Responsive React + TypeScript interface deployed on Vercel." },
    ],
  },
  {
    title: "India Post Decision Support System (DSS)",
    tag: "PYTHON / STREAMLIT / PANDAS / PLOTLY",
    category: "Full-Stack & ML",
    summary: "Modular 12-month rural outreach planner using demographic and environmental data.",
    outcome: "Explainable rules, multilingual UI, PDF/CSV export.",
    repo: "India-Post-Decision-support-system",
    metrics: ["Multilingual UI", "PDF/CSV Export"],
    stack: ["Python", "Streamlit", "Pandas", "Plotly", "Scikit-Learn"],
    stages: [
      { label: "Village data", note: "Demographic and environmental inputs establish local context." },
      { label: "Risk assessment", note: "Environmental risk and lifecycle signals shape recommendations." },
      { label: "Planning engine", note: "Explainable business rules generate a diverse 12-month plan." },
      { label: "Officer dashboard", note: "English, Hindi, Telugu, Tamil, and Kannada support field use." },
    ],
  },
  {
    title: "Medical Appointment Booking System",
    tag: "PYTHON / FASTAPI / REST",
    category: "Full-Stack & ML",
    summary: "REST APIs for scheduling, doctor availability, patient bookings, and CRUD operations.",
    outcome: "Specialty and availability search included.",
    repo: "fastapi-medical-appointment-system",
    metrics: ["FastAPI + Pydantic", "CRUD + Search"],
    stack: ["Python", "FastAPI"],
    stages: [
      { label: "Request", note: "Validated API requests enter the booking workflow." },
      { label: "Availability", note: "Doctor schedules are managed and filtered by availability." },
      { label: "Booking", note: "Patient appointments are created and updated through CRUD APIs." },
      { label: "Search", note: "Specialty and availability filters help locate suitable doctors." },
    ],
  },
  {
    title: "Air Quality Index (AQI) Prediction",
    tag: "PYTHON / PANDAS / SCIKIT-LEARN",
    category: "Full-Stack & ML",
    summary: "Regression modeling with exploratory analysis of environmental data.",
    outcome: "R² score of 0.85.",
    repo: "ai-engineer-portfolio-refined",
    metrics: ["R² = 0.85"],
    stack: ["Python", "Pandas", "Scikit-Learn"],
    stages: [
      { label: "Air data", note: "Environmental measurements are prepared for analysis." },
      { label: "EDA", note: "Exploratory analysis identifies useful relationships and features." },
      { label: "Regression", note: "A regression model estimates air-quality values." },
      { label: "R² = 0.85", note: "The verified reported model score is 0.85." },
    ],
  },
  {
    title: "Fake News Detection",
    tag: "PYTHON / SCIKIT-LEARN / NLP / TF-IDF",
    category: "Full-Stack & ML",
    summary: "NLP classification pipeline with preprocessing, feature engineering, and evaluation.",
    outcome: "87% reported accuracy.",
    repo: "fake-news-detection",
    metrics: ["Accuracy: 87%"],
    stack: ["Python", "Scikit-Learn", "NLP", "TF-IDF"],
    stages: [
      { label: "News text", note: "Input articles are normalized for downstream modeling." },
      { label: "TF-IDF", note: "Term frequency and inverse document frequency create features." },
      { label: "Classifier", note: "Candidate models are trained and compared on labeled data." },
      { label: "Evaluation", note: "The reported best result is 87% accuracy." },
    ],
  },
];

export const blogs: BlogPost[] = [
  {
    title: "Building AI Apps Isn't About Accuracy — It's About Vibes: What I Learned as a Student Developer",
    subtitle: "Why latency, predictable failure modes, and UX trust matter more than raw benchmark scores when shipping real AI tools.",
    date: "Nov 2026",
    readTime: "5 min read",
    tags: ["AI Engineering", "Product", "LLM Systems"],
    url: "https://medium.com/@sathvikkonduri14",
  },
  {
    title: "AI Shouldn't Have the Last Word — What Building a RAG + HITL System Taught Me",
    subtitle: "Designing deterministic LangGraph checkpoints and human approval gates for high-stakes SaaS billing workflows.",
    date: "Apr 2026",
    readTime: "6 min read",
    tags: ["RAG", "LangGraph", "HITL"],
    url: "https://medium.com/@sathvikkonduri14",
  },
  {
    title: "How Does AI Know 'Apple' Is a Company and Not a Fruit?",
    subtitle: "Fine-tuning transformers for token classification—breaking down POS tagging, NER, and contextual embeddings.",
    date: "Apr 2026",
    readTime: "5 min read",
    tags: ["NLP", "Transformers", "NER"],
    url: "https://medium.com/@sathvikkonduri14",
  },
  {
    title: "From Raw Text to Meaning: Building a Complete NLP Pipeline",
    subtitle: "A practical walkthrough of tokenization, vectorization, model selection, and evaluation from scratch.",
    date: "Mar 2026",
    readTime: "4 min read",
    tags: ["NLP", "Python", "Machine Learning"],
    url: "https://medium.com/@sathvikkonduri14",
  },
];

export const experience = [
  ["Vice President", "Street Cause, MCET", "Aug 2025 – May 2026", "Led a team of 10+ volunteers to organize campus social-impact initiatives and community outreach programs."],
  ["Machine Learning Intern", "Internship.com", "Apr 2025 – Jun 2025", "Developed regression and classification models using Scikit-Learn and Pandas, improving prediction accuracy by 12% through feature engineering and preprocessing."],
  ["AI-ML Virtual Intern", "Google (EduSkills | AICTE)", "Jan 2025 – Mar 2025", "Practiced supervised learning, data handling, and model evaluation workflows using TensorFlow, Google Colab, and Jupyter Notebooks."],
  ["Python Full Stack Virtual Intern", "EduSkills (AICTE)", "Oct 2024 – Dec 2024", "Developed Python-based web applications implementing CRUD workflows and REST APIs."],
];

export const skills = {
  Programming: ["Python", "Java", "C", "SQL", "TypeScript"],
  "AI & Machine Learning": ["Machine Learning", "NLP", "RAG", "LangGraph", "FAISS", "Sentence Transformers", "PyTorch", "YOLOv8", "Ollama", "ChromaDB", "Scikit-Learn", "TensorFlow"],
  "Backend & Data": ["FastAPI", "REST APIs", "CRUD Architecture", "React", "Supabase", "Pandas", "NumPy", "Plotly"],
  Tools: ["Git", "GitHub", "Docker", "Streamlit", "OpenCV", "Jupyter"],
};

export const certifications = [
  "Machine Learning Workshop — Innomatics (2025)",
  "Python Programming Certification — Udemy",
  "Data Analytics Essentials",
  "Introduction to Modern AI",
];
