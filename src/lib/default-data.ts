import { PortfolioContent, PortfolioStore, MediaAsset } from "@/types/portfolio";

export const DRIVE_PRESET_SOURCES = [
  {
    id: "drive-folder-1",
    label: "Google Drive Photo Folder",
    url: "https://drive.google.com/drive/folders/1CiBIBcCDh47F8H6Cz7wRoaDdF9-3b1aR?usp=drive_link",
    kind: "folder" as const,
  },
  {
    id: "drive-file-1",
    label: "Drive Asset 1",
    url: "https://drive.google.com/file/d/1qzDpFwjU729uk2k5UfA5cZAnBPXcqkfs/view?usp=drive_link",
    kind: "file" as const,
  },
  {
    id: "drive-file-2",
    label: "Drive Asset 2",
    url: "https://drive.google.com/file/d/1iIW8fhWUr3khsJDlKaNAt6vw0Ja33OsR/view?usp=sharing",
    kind: "file" as const,
  },
  {
    id: "drive-file-3",
    label: "Drive Asset 3",
    url: "https://drive.google.com/file/d/1pH4YRPN_m5dgNiiQNWnN9ecY_OOx7b8n/view?usp=sharing",
    kind: "file" as const,
  },
];

export const DEFAULT_CONTENT: PortfolioContent = {
  hero: {
    monogram: "NR.",
    name: "Nandakumar Reddy",
    fullLegalName: "Nandakumar Reddy A",
    headline: "Building Intelligent Software. Solving Real-World Problems.",
    highlightedWords: ["Intelligent", "Real-World"],
    roleLine: "Software Developer | AI/ML Engineer | Cybersecurity Enthusiast",
    introduction:
      "I'm a Computer Science and Engineering student specializing in Cyber Security, focused on software development, artificial intelligence, and practical security engineering.",
    location: "Madanapalle / Chennai, India",
    availabilityText: "Open to Software, AI/ML & Security Opportunities",
    placementHighlight: "Placed at TCS: Assistant System Engineer-Trainee (2026)",
    showPlacementHighlight: true,
    profileImageUrl: "/uploads/profile-nandakumar.jpg",
    profileImageAlt: "Nandakumar Reddy portrait photograph",
  },
  about: {
    sectionLabel: "02: ABOUT ME",
    title: "Engineering reliable systems at the intersection of software, AI, and security.",
    paragraphs: [
      "I am a Computer Science and Engineering undergraduate specializing in Cyber Security at Saveetha School of Engineering, Chennai (2023–2027), maintaining a CGPA of 8.94/10.",
      "My core interest lies in translating foundational computer science concepts: data structures, algorithms, backend architecture, and machine learning: into practical applications that solve real problems such as digital payment fraud detection, URL safety analysis, and biometric identification.",
      "Through my internships as an AI Intern & Trainee at iStudio and a Web Development Intern at Labmentix Pvt. Ltd., I worked hands-on across preprocessing pipelines, TensorFlow models, frontend interfaces, and backend logic with disciplined Git workflows.",
    ],
    problemSolvingApproach:
      "I break complex engineering tasks into verifiable stages: starting with clean data structures and input validation, building transparent prototypes, and validating edge cases before refinement.",
    careerGoals:
      "Seeking to contribute as a Software Developer, Full Stack Developer, or AI/ML & Security Engineer building dependable, scalable systems.",
    photoUrl: "/uploads/profile-nandakumar.jpg",
    photoAlt: "Nandakumar Reddy: CSE (Cyber Security) Student",
    profilePanel: {
      degree: "B.E.: CSE (Cyber Security)",
      institution: "Saveetha School of Engineering, Chennai",
      graduationYear: "2023 – 2027",
      cgpa: "8.94 / 10",
      focusAreas: [
        "Full Stack & Backend Engineering",
        "Applied AI / ML & NLP",
        "Cybersecurity & Scam Analysis",
      ],
      currentStatus: "TCS Offer Holder (ASE-Trainee) · Final-Year Candidate",
    },
  },
  skills: [
    {
      id: "prog",
      name: "Programming",
      icon: "code",
      items: ["Python", "Java", "C", "C++", "JavaScript", "SQL"],
    },
    {
      id: "web",
      name: "Web Development",
      icon: "globe",
      items: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Flask",
        "Responsive Web Design",
        "Frontend & Backend Fundamentals",
      ],
    },
    {
      id: "aiml",
      name: "AI & Machine Learning",
      icon: "brain",
      items: [
        "Machine Learning",
        "NLP",
        "Generative AI",
        "Scikit-learn",
        "TensorFlow",
        "NumPy",
        "Pandas",
        "OpenCV",
        "Matplotlib",
      ],
    },
    {
      id: "sec",
      name: "Cybersecurity",
      icon: "shield",
      items: [
        "Cybersecurity Fundamentals",
        "Phishing Detection",
        "URL Safety Analysis",
        "UPI Scam Detection",
        "Threat Risk Scoring",
      ],
    },
    {
      id: "tools",
      name: "Tools & Cloud",
      icon: "wrench",
      items: [
        "Git",
        "GitHub",
        "VS Code",
        "Chrome Extension APIs",
        "WordPress",
        "Oracle Cloud Infrastructure (OCI)",
      ],
    },
    {
      id: "cs",
      name: "CS Fundamentals",
      icon: "cpu",
      items: [
        "Data Structures & Algorithms",
        "Object-Oriented Programming",
        "DBMS",
        "Operating Systems",
        "Computer Networks",
      ],
    },
  ],
  projects: [
    {
      id: "upi-scam-analyzer",
      slug: "upi-scam-analyzer",
      name: "UPI Scam Analyzer",
      category: "Cybersecurity",
      shortDescription:
        "Multi-surface security tool for inspecting UPI payment handles, suspicious URLs, and fraudulent SMS indicators across a web dashboard and Android workflow.",
      problemStatement:
        "Digital payment users frequently receive deceptive UPI collect requests, spoofed handles, and phishing links via SMS with little clarity on risk indicators before approving a transaction.",
      keyFeatures: [
        "Analyzes UPI payment patterns, suspicious domains, and scam SMS cues",
        "Web dashboard for inspecting threat indicators and alert categorization",
        "Android companion workflow for mobile-first scam verification",
        "Clear risk categorization (Safe, Suspicious, High Risk) for end users",
      ],
      contribution:
        "Designed the scam indicator extraction logic, risk classification rules, and connected both the web dashboard and mobile security workflow.",
      architectureSummary:
        "Input Layer (UPI ID / SMS / URL) -> Feature & Heuristic Parser -> Risk Scoring Engine -> Alert Tiering (Safe / Suspicious / High Risk) -> Web Dashboard & Android UI.",
      workflowSteps: [
        "User submits a UPI handle, SMS snippet, or payment link",
        "Parser extracts domain signals, urgent social-engineering phrases, and handle anomalies",
        "Risk engine assigns a threat category with human-readable reasons",
        "Dashboard logs and visualizes inspection insights for quick review",
      ],
      techStack: ["Python", "Flask", "NLP", "Scikit-learn", "Android", "Security Heuristics"],
      thumbnailUrl: "",
      screenshots: [],
      githubUrl: "https://github.com/nandareddy24",
      liveDemoUrl: "",
      featured: true,
    },
    {
      id: "ai-scam-detection",
      slug: "ai-scam-detection-system",
      name: "AI-Based Scam Detection & Scam Analysis System",
      category: "AI / ML",
      shortDescription:
        "AI-powered scam detection platform combining NLP classification, suspicious URL inspection, and an interactive Flask dashboard for threat monitoring.",
      problemStatement:
        "Rule-only filters miss evolving phrasing in phishing SMS and fraudulent UPI messages, requiring ML/NLP classification paired with structured risk scoring.",
      keyFeatures: [
        "Classifies scam SMS messages and suspicious URLs using ML and NLP models",
        "Assesses transaction risk and classifies outputs into Safe, Suspicious, or High Risk",
        "Interactive web dashboard for real-time scam analysis and security insights",
        "Structured data processing pipeline built with Pandas and Scikit-learn",
      ],
      contribution:
        "Built the data preprocessing pipeline in Pandas, trained and evaluated Scikit-learn NLP classifiers, implemented the risk scoring mechanism, and developed the Flask dashboard.",
      architectureSummary:
        "Text & URL Ingestion -> Pandas Cleaning & Tokenization -> Scikit-learn NLP Classifier + URL Feature Extractor -> Flask REST API -> Real-time Risk Dashboard.",
      workflowSteps: [
        "Clean and normalize incoming SMS text and embedded URLs",
        "Vectorize text features and extract lexical URL signals",
        "Predict scam likelihood and map score to Safe / Suspicious / High Risk",
        "Display diagnostic breakdown in the Flask monitoring dashboard",
      ],
      techStack: ["Python", "Machine Learning", "NLP", "Scikit-learn", "Flask", "Pandas"],
      thumbnailUrl: "",
      screenshots: [],
      githubUrl: "https://github.com/nandareddy24",
      liveDemoUrl: "",
      featured: true,
    },
    {
      id: "face-recognition-pca-ann",
      slug: "face-recognition-pca-ann",
      name: "Face Recognition System: PCA & ANN",
      category: "AI / ML",
      shortDescription:
        "End-to-end biometric face recognition pipeline using Principal Component Analysis for dimensionality reduction and an Artificial Neural Network for classification.",
      problemStatement:
        "Raw facial image matrices have high dimensionality that increases training overhead and noise sensitivity when building lightweight recognition pipelines.",
      keyFeatures: [
        "Automated face image preprocessing and normalization with OpenCV and NumPy",
        "Eigenface dimensionality reduction via Principal Component Analysis (PCA)",
        "Artificial Neural Network (ANN) classifier built with TensorFlow",
        "Training visualization and evaluation plots generated with Matplotlib",
      ],
      contribution:
        "Engineered the complete preprocessing pipeline, PCA projection workflow, ANN model architecture, and optimization pass to reduce computational complexity while preserving recognition accuracy.",
      architectureSummary:
        "Raw Face Dataset -> OpenCV Grayscale & Alignment -> NumPy Matrix Normalization -> PCA Eigenface Projection -> TensorFlow ANN Classifier -> Prediction & Matplotlib Diagnostics.",
      workflowSteps: [
        "Detect, crop, and normalize facial images into uniform vectors",
        "Compute principal components (eigenfaces) to compress feature space",
        "Train TensorFlow ANN classifier on reduced-dimension embeddings",
        "Evaluate recognition performance and visualize curves via Matplotlib",
      ],
      techStack: ["Python", "NumPy", "OpenCV", "TensorFlow", "Matplotlib", "PCA / ANN"],
      thumbnailUrl: "",
      screenshots: [],
      githubUrl: "https://github.com/nandareddy24",
      liveDemoUrl: "",
      featured: true,
    },
    {
      id: "url-safety-checker",
      slug: "url-safety-checker",
      name: "URL Safety Checker",
      category: "Cybersecurity",
      shortDescription:
        "Focused URL inspection utility engineered to identify potentially unsafe, deceptive, and phishing web addresses before users open them.",
      problemStatement:
        "Users often cannot distinguish legitimate links from obfuscated or lookalike phishing URLs at a glance across emails, chats, and browser sessions.",
      keyFeatures: [
        "Lexical and structural URL inspection for suspicious patterns and obfuscation",
        "Checks protocol security, domain anomalies, and phishing indicators",
        "Clean, fast verification interface built for quick pre-click safety checks",
        "Modular inspection rules extendable to browser extension workflows",
      ],
      contribution:
        "Implemented the URL feature parser, safety heuristic checks, and user-facing risk summary.",
      architectureSummary:
        "Raw URL Input -> Scheme & Host Decomposition -> Suspicious Token & Structure Checks -> Risk Verdict Output.",
      workflowSteps: [
        "Parse scheme, subdomain depth, path tokens, and query parameters",
        "Flag suspicious indicators such as IP hosts, excessive redirects, or deceptive patterns",
        "Return clear safety status with specific reasoning",
      ],
      techStack: ["Python", "JavaScript", "Chrome Extension APIs", "Cybersecurity", "URL Parsing"],
      thumbnailUrl: "",
      screenshots: [],
      githubUrl: "https://github.com/nandareddy24",
      liveDemoUrl: "",
      featured: false,
    },
  ],
  experiences: [
    {
      id: "tcs-placement",
      role: "Assistant System Engineer-Trainee (Offer Received)",
      organization: "Tata Consultancy Services (TCS)",
      period: "Selected: July 2026",
      type: "Placement",
      description:
        "Selected through the TCS campus/initial selection process for the Assistant System Engineer-Trainee role.",
      highlights: [
        "Cleared TCS selection process and received formal offer of employment",
        "Preparing for TCS Xplore / Initial Learning Program (ILP) alongside final-year CSE coursework",
      ],
    },
    {
      id: "labmentix-intern",
      role: "Web Development Intern",
      organization: "Labmentix Pvt. Ltd.",
      period: "Nov 2025 – Dec 2025",
      type: "Internship",
      description:
        "Contributed to backend logic and frontend features across multiple real-world web development projects.",
      highlights: [
        "Implemented responsive frontend components and server-side application logic",
        "Collaborated through structured Git and GitHub branching and code review workflows",
      ],
    },
    {
      id: "istudio-intern",
      role: "AI Intern & Trainee",
      organization: "iStudio",
      period: "Aug 2025 – Nov 2025",
      type: "Internship",
      description:
        "Developed and optimized an AI-based face recognition model using Python, OpenCV, and TensorFlow.",
      highlights: [
        "Engineered image preprocessing pipelines applying Data Structures & Algorithms to improve biometric efficiency",
        "Maintained reproducible experiments and model iterations using Git version control",
      ],
    },
  ],
  education: [
    {
      id: "be-cse",
      degree: "B.E.: Computer Science & Engineering (Cyber Security)",
      institution: "Saveetha School of Engineering (SIMATS)",
      location: "Chennai, Tamil Nadu",
      period: "2023 – 2027",
      scoreLabel: "CGPA",
      scoreValue: "8.94 / 10",
      notes: "Core coursework in DSA, OOP, DBMS, OS, Computer Networks, AI/ML, and Cyber Security.",
    },
    {
      id: "class-12",
      degree: "Class XII (Intermediate)",
      institution: "Sri Chaitanya Junior College",
      location: "Andhra Pradesh",
      period: "2021 – 2023",
      scoreLabel: "Percentage",
      scoreValue: "86.5%",
    },
    {
      id: "class-10",
      degree: "Class X (Secondary School)",
      institution: "Sri Chaitanya Children's Academy",
      location: "Andhra Pradesh",
      period: "2020 – 2021",
      scoreLabel: "Percentage",
      scoreValue: "98.5%",
    },
  ],
  certifications: [
    {
      id: "oracle-java-11",
      name: "Oracle Certified Professional: Java SE 11 Developer",
      issuer: "Oracle University",
      issueDate: "December 19, 2024",
      credentialId: "101024476OCPJSE11",
      verifyUrl: "",
      imageUrl: "/uploads/Oracle_Java_SE_11_Developer.pdf",
    },
    {
      id: "oracle-db-sql",
      name: "Oracle Certified Specialist: Oracle Database SQL",
      issuer: "Oracle University",
      issueDate: "July 09, 2025",
      credentialId: "101024476OCSSQL12C",
      verifyUrl: "",
      imageUrl: "/uploads/Oracle_Database_SQL_Specialist.pdf",
    },
    {
      id: "oci-genai-2025",
      name: "Oracle Certified Professional: OCI 2025 Generative AI Professional",
      issuer: "Oracle Cloud Infrastructure",
      issueDate: "2025",
      credentialId: "",
      verifyUrl: "",
      imageUrl: "",
    },
    {
      id: "oci-ai-foundations-2025",
      name: "Oracle Certified Foundations Associate: OCI 2025 AI Foundations",
      issuer: "Oracle Cloud Infrastructure",
      issueDate: "2025",
      credentialId: "",
      verifyUrl: "",
      imageUrl: "",
    },
  ],
  achievements: [
    {
      id: "sa-quiz-debugging",
      title: "Top Position: Technical Quiz & Code Debugging",
      eventOrIssuer: "SA Engineering College, Chennai",
      date: "Oct 2024",
      description:
        "Secured top placement in competitive technical quizzing and rapid code debugging challenges.",
    },
    {
      id: "simats-best-poster",
      title: "Best Poster Presentation Award: Tech Star Summit 2025",
      eventOrIssuer: "SIMATS Engineering College",
      date: "2025",
      description:
        "Awarded at the Saveetha Transdisciplinary Annual Research Summit (Tech Star Summit 2025) for technical communication and poster presentation.",
      certificateUrl: "/uploads/SIMATS_Best_Poster_Award_2025.jpg",
    },
    {
      id: "leetcode-dsa",
      title: "Consistent DSA & LeetCode Problem Solving",
      eventOrIssuer: "LeetCode",
      date: "Ongoing",
      description:
        "Solved algorithmic challenges spanning arrays, trees, graphs, dynamic programming, and system logic.",
    },
    {
      id: "tech-presentations",
      title: "Technical Presentations on AI/ML & Scalable Systems",
      eventOrIssuer: "Academic & Technical Seminars",
      date: "2024 – 2025",
      description:
        "Delivered structured technical sessions covering applied AI/ML pipelines and scalable software design.",
    },
  ],
  blogPosts: [
    {
      id: "post-pca-ann",
      slug: "pca-and-ann-for-efficient-face-recognition",
      title: "Why Combining PCA with ANNs Simplifies Biometric Face Recognition",
      excerpt:
        "A practical breakdown of using Principal Component Analysis for eigenface compression before feeding features into a TensorFlow neural classifier.",
      content: `## Dimensionality Bottleneck in Image Classification

Raw facial images: even at modest grayscale resolutions: produce thousands of pixel features per sample. Feeding raw pixel vectors directly into dense neural layers increases parameter count, memory footprint, and sensitivity to lighting noise.

### 1. Preprocessing First
Using OpenCV and NumPy, consistent face detection, alignment, grayscale conversion, and pixel normalization ensure PCA captures structural identity variance rather than background clutter.

### 2. Compressing with PCA
Principal Component Analysis projects high-dimensional face vectors onto a compact orthogonal subspace (eigenfaces). Retaining components that capture dominant variance trims redundant dimensions significantly.

### 3. Classification with TensorFlow ANN
With compact feature vectors, a lightweight Artificial Neural Network trains faster, generalizes better on smaller datasets, and keeps inference latency low.`,
      tags: ["AI / ML", "OpenCV", "TensorFlow", "PCA"],
      publishedAt: "2025-11-18",
      readTime: "4 min read",
      published: true,
    },
    {
      id: "post-scam-signals",
      slug: "multi-signal-approach-to-upi-and-sms-scam-detection",
      title: "Designing Multi-Signal Risk Scoring for UPI & SMS Scam Detection",
      excerpt:
        "How combining NLP text classification with URL inspection and payment-context heuristics produces clearer Safe, Suspicious, and High Risk alerts.",
      content: `## Why Single-Rule Scam Filters Fall Short

Payment scams rarely rely on just one indicator. Fraudsters blend urgent social-engineering text ("account blocked", "collect request reward") with shortened or lookalike URLs and unfamiliar UPI handles.

### Combining NLP + URL Signals
1. **Text Classification (NLP & Scikit-learn):** Identifies urgency triggers, impersonation patterns, and phishing intent in SMS text.
2. **URL Safety Checks:** Parses domain structure, suspicious tokens, and redirect indicators.
3. **Tiered Risk Output:** Instead of an opaque binary label, categorizing results into **Safe**, **Suspicious**, or **High Risk** helps users understand *why* a message or link deserves caution.`,
      tags: ["Cybersecurity", "NLP", "Flask", "UPI Security"],
      publishedAt: "2025-12-05",
      readTime: "5 min read",
      published: true,
    },
  ],
  resume: {
    fileUrl: "/uploads/Nandakumar_Reddy_Resume.pdf",
    fileName: "Nandakumar_Reddy_Resume.pdf",
    lastUpdated: "2026-12-15",
  },
  documents: [
    {
      id: "doc-resume",
      title: "Nandakumar Reddy: Official Resume (PDF)",
      category: "Resume",
      fileUrl: "/uploads/Nandakumar_Reddy_Resume.pdf",
      updatedAt: "2026-12-15",
      fileType: "PDF",
    },
  ],
  contact: {
    email: "nandakumarreddy63@gmail.com",
    phone: "+91 9182259195",
    whatsappNumber: "+91 9182259195",
    whatsappMessage: "Hi NANDA REDDY, your profile looks amazing!",
    location: "Madanapalle, Andhra Pradesh, India",
    githubUrl: "https://github.com/nandareddy24",
    linkedinUrl: "https://www.linkedin.com/in/nanda-kumar-reddy-916204310/",
    leetcodeUrl: "https://leetcode.com/u/nandakumarreddy/",
    recruiterNote:
      "Available for Software Development, Full Stack, AI/ML, and Cybersecurity engineering discussions, project walkthroughs, and placement interviews.",
  },
  sectionOrder: [
    "about",
    "skills",
    "projects",
    "experience",
    "certifications",
    "resume",
    "blog",
    "contact",
  ],
  hiddenSections: [],
  features: {
    enableThemeToggle: true,
    enableBlog: true,
    enableResumePreview: true,
    enableQrCode: true,
    enablePrintView: true,
    enableGithubRepos: true,
    enableAnalytics: true,
    enableCustomCursor: false,
    customDomain: "",
  },
  seo: {
    siteTitle: "Nandakumar Reddy: Software Developer, AI/ML & Cybersecurity",
    siteDescription:
      "Portfolio of Nandakumar Reddy A, B.E. CSE (Cyber Security) student at Saveetha School of Engineering. Projects in AI-based scam detection, PCA/ANN face recognition, and web engineering.",
    ogTitle: "Nandakumar Reddy | Software Developer · AI/ML · Cybersecurity",
    ogDescription:
      "Building Intelligent Software. Solving Real-World Problems. Explore projects, internships, Oracle certifications, and resume.",
  },
};

export const INITIAL_MEDIA: MediaAsset[] = [
  {
    id: "media-profile-photo",
    fileName: "profile-nandakumar.jpg",
    url: "/uploads/profile-nandakumar.jpg",
    mimeType: "image/jpeg",
    sizeBytes: 257571,
    category: "hero",
    caption: "Official portrait photograph",
    alt: "Nandakumar Reddy portrait photograph",
    source: "initial",
    uploadedAt: "2026-12-15T11:15:00.000Z",
  },
  {
    id: "media-resume-pdf",
    fileName: "Nandakumar_Reddy_Resume.pdf",
    url: "/uploads/Nandakumar_Reddy_Resume.pdf",
    mimeType: "application/pdf",
    sizeBytes: 1096458,
    category: "resume",
    caption: "Nandakumar Reddy updated resume PDF",
    alt: "Nandakumar Reddy Resume PDF",
    source: "initial",
    uploadedAt: "2026-12-15T11:15:00.000Z",
  },
  {
    id: "media-oracle-java11",
    fileName: "Oracle_Java_SE_11_Developer.pdf",
    url: "/uploads/Oracle_Java_SE_11_Developer.pdf",
    mimeType: "application/pdf",
    sizeBytes: 884732,
    category: "certification",
    caption: "Oracle Certified Professional: Java SE 11 Developer (ID: 101024476OCPJSE11)",
    alt: "Oracle Certified Professional Java SE 11 Developer Certificate",
    source: "initial",
    uploadedAt: "2026-12-15T11:50:00.000Z",
  },
  {
    id: "media-oracle-sql",
    fileName: "Oracle_Database_SQL_Specialist.pdf",
    url: "/uploads/Oracle_Database_SQL_Specialist.pdf",
    mimeType: "application/pdf",
    sizeBytes: 883429,
    category: "certification",
    caption: "Oracle Certified Specialist: Oracle Database SQL (ID: 101024476OCSSQL12C)",
    alt: "Oracle Certified Specialist Database SQL Certificate",
    source: "initial",
    uploadedAt: "2026-12-15T11:50:00.000Z",
  },
  {
    id: "media-simats-poster-award",
    fileName: "SIMATS_Best_Poster_Award_2025.jpg",
    url: "/uploads/SIMATS_Best_Poster_Award_2025.jpg",
    mimeType: "image/jpeg",
    sizeBytes: 315294,
    category: "achievement",
    caption: "SIMATS Engineering Tech Star Summit 2025: Best Poster Presentation Award",
    alt: "Nandakumar Reddy receiving award at SIMATS Engineering Tech Star Summit 2025",
    source: "initial",
    uploadedAt: "2026-12-15T11:50:00.000Z",
  },
];

export const INITIAL_STORE: PortfolioStore = {
  published: DEFAULT_CONTENT,
  draft: DEFAULT_CONTENT,
  versions: [
    {
      id: "v-initial",
      createdAt: "2026-12-15T11:15:00.000Z",
      label: "Initial resume-seeded release",
      content: DEFAULT_CONTENT,
    },
  ],
  mediaLibrary: INITIAL_MEDIA,
  updatedAt: "2026-12-15T11:15:00.000Z",
};
