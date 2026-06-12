// src/data/keywords.js

// ── General ──────────────────────────────────────────────────────
export const TOPICS = [
  {
    category: "Development & Programming",
    items: ["Full-Stack Dev", "Mobile Apps", "Python & AI", "DevOps", "Cybersecurity", "Cloud Architecture"],
  },
  {
    category: "Design & Creativity",
    items: ["UI/UX Design", "Brand Strategy", "Motion Graphics", "Typography", "Product Design"],
  },
  {
    category: "Emerging Technologies",
    items: ["Web3 & Crypto", "Quantum Computing", "Generative AI", "Robotics", "VR/AR"],
  },
  {
    category: "Business & Management",
    items: ["Growth Hacking", "VC Funding", "Product Management", "Marketing Automation"],
  },
];

export const COURSES = [
  { id: 1, title: "Full-Stack Web Development", instructor: "John Doe", duration: "12 weeks", level: "Intermediate", tags: ["React", "Node.js", "MongoDB"] },      
  { id: 2, title: "Advanced React Patterns", instructor: "Jane Smith", duration: "6 weeks", level: "Advanced", tags: ["React", "Design Patterns"] },
  { id: 3, title: "Introduction to Python for Data Science", instructor: "Mike Johnson", duration: "8 weeks", level: "Beginner", tags: ["Python", "Data Science"] },
  { id: 4, title: "UI/UX Design Fundamentals", instructor: "Sarah Wilson", duration: "10 weeks", level: "Beginner", tags: ["Design", "UI", "UX"] },
];

export const SEARCH_KEYWORDS = [
  "Web Development", "ReactJS", "Frontend", "Backend", "Full Stack",
  "JavaScript", "UI/UX Design", "Artificial Intelligence", "Machine Learning",
  "Data Science", "Cybersecurity", "Cloud Computing",
];

export const NAV_LINKS = ["Community", "nAcademy", "Articles", "Abyasa", "nCareer", "Hire From Us", "Reach Out"];

export const SHORTCUTS = ["My Groups", "Events", "Course Progress", "Saved Items"];

// ── Current User (shared across app) ────────────────────────────
export const CURRENT_USER = {
  name: "Felix Anderson",
  designation: "Senior Data Architect",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
  status: "Active Member",
  profileViews: 0,
  comments: 0,
};

// ── Home Feed Posts ──────────────────────────────────────────────
export const FEED_POSTS = [
  {
    id: 1,
    type: "post",
    isFeatured: false,
    author: {
      name: "Sarah Jenkins",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop",
      role: "Senior Cloud Architect",
    },
    title: "The Shift to Multi-Cloud: Lessons from 500 Migrations",
    content: "After analyzing over 500 cloud migration projects across various industries, we've identified key patterns that separate success from failure. The most critical factor isn't technical—it's organizational readiness and a unified data strategy across providers.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
    timestamp: "2 hours ago",
    tag: "@CLOUD ARCHITECTURE",
    engagement: { likes: 24, comments: 12 },
  },
  {
    id: 2,
    type: "post",
    isFeatured: true,
    title: "Future of Decentralized Identity in Enterprise",
    author: {
      name: "Marcus Thorne",
      org: "Global Tech Council",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1000&auto=format&fit=crop",
    },
    content: "As regulatory compliance requirements grow stricter, self-sovereign identity solutions are becoming essential for enterprise security frameworks. We explore how blockchain-based identity can coexist with legacy systems.",
    hashtags: ["#DigitalIdentity", "#Web3"],
    timestamp: "3 hours ago",
    engagement: { views: 234, comments: 45 },
  },
  {
    id: 3,
    type: "post",
    isFeatured: false,
    author: {
      name: "Elena Rodriguez",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop",
      role: "Lead Researcher at AI Lab",
    },
    title: "Scaling Machine Learning Models in Production: Real-World Challenges",
    content: "Moving from prototype to production ML systems requires more than just good algorithms. We discuss infrastructure, monitoring, and the human factors that determine success in real-world deployments.",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop",
    timestamp: "4 hours ago",
    tag: "@MACHINE LEARNING",
    engagement: { likes: 156, comments: 34 },
  },
  {
    id: 4,
    type: "post",
    isFeatured: false,
    author: {
      name: "David Chen",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000&auto=format&fit=crop",
      role: "Cybersecurity Consultant",
    },
    title: "Zero Trust Architecture: Beyond the Buzzword",
    content: "Zero Trust isn't just a security model—it's a fundamental shift in how we think about access control. Learn how Fortune 500 companies are implementing this approach and the lessons they've learned.",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800&auto=format&fit=crop",
    timestamp: "5 hours ago",
    tag: "@CYBERSECURITY",
    engagement: { likes: 89, comments: 28 },
  },
  {
    id: 5,
    type: "post",
    isFeatured: false,
    author: {
      name: "Priya Nair",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1000&auto=format&fit=crop",
      role: "Product Designer at Figma",
    },
    title: "Design Systems at Scale: Lessons from Building Figma's Component Library",
    content: "Creating a design system that scales across hundreds of products is challenging. We share our approach to component architecture, documentation, and team collaboration that keeps everything in sync.",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=800&auto=format&fit=crop",
    timestamp: "6 hours ago",
    tag: "@DESIGN SYSTEMS",
    engagement: { likes: 203, comments: 51 },
  },
  {
    id: 6,
    type: "post",
    isFeatured: false,
    author: {
      name: "James Okafor",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
      role: "Data Scientist",
    },
    title: "From Data to Insights: Building Effective Analytics Pipelines",
    content: "Raw data is worthless without proper processing. Discover how to build robust analytics pipelines that transform terabytes of data into actionable business intelligence.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
    timestamp: "7 hours ago",
    tag: "@DATA SCIENCE",
    engagement: { likes: 142, comments: 39 },
  },
  {
    id: 7,
    type: "post",
    isFeatured: false,
    author: {
      name: "Lena Fischer",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=1000&auto=format&fit=crop",
      role: "Cloud Architect",
    },
    title: "Kubernetes in Production: Lessons from Running 10,000+ Containers",
    content: "Container orchestration at scale requires careful planning and operational discipline. We share battle-tested strategies for managing Kubernetes clusters in production environments.",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800&auto=format&fit=crop",
    timestamp: "8 hours ago",
    tag: "@DEVOPS",
    engagement: { likes: 178, comments: 45 },
  },
  {
    id: 8,
    type: "post",
    isFeatured: false,
    author: {
      name: "Ravi Shankar",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1000&auto=format&fit=crop",
      role: "DevOps Engineer",
    },
    title: "Infrastructure as Code: Automating Your Entire Stack",
    content: "IaC transforms how we manage infrastructure. Learn how to version control your entire cloud setup, reduce manual errors, and enable faster deployments across your organization.",
    image: "https://images.unsplash.com/photo-1516534775068-bb57e39c8ac0?q=80&w=800&auto=format&fit=crop",
    timestamp: "9 hours ago",
    tag: "@INFRASTRUCTURE",
    engagement: { likes: 95, comments: 22 },
  },
];


// ── Expert Connections (RightSidebar) ────────────────────────────
export const EXPERT_CONNECTIONS = [
  {
    name: "Elena Rodriguez",
    role: "Lead Researcher at AI Lab, Ex-DeepMind",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop",
  },
  {
    name: "David Chen",
    role: "Cybersecurity Consultant for Fortune 100",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000&auto=format&fit=crop",
  },
];

// ── My Gronetters Page ───────────────────────────────────────────
export const GRONETTERS_TABS = ["All Gronetters", "Pending", "Suggestions", "Following"];

export const GRONETTERS_INVITATIONS = [
  { id: 1, name: "Elena Rodriguez", role: "Lead Researcher at AI Lab", mutual: "12 mutual connections", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop" },
  { id: 2, name: "David Chen", role: "Cybersecurity Consultant", mutual: "8 mutual connections", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop" },
  { id: 3, name: "Priya Nair", role: "Product Designer at Figma", mutual: "5 mutual connections", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop" },
];

export const GRONETTERS_LIST = [
  { id: 1, name: "Sarah Chen", role: "AI Researcher", online: true, avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop" },
  { id: 2, name: "Marcus Reid", role: "Full Stack Dev", online: true, avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop" },
  { id: 3, name: "Priya Nair", role: "UX Designer", online: false, avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop" },
  { id: 4, name: "James Okafor", role: "Data Scientist", online: true, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" },
  { id: 5, name: "Lena Fischer", role: "Cloud Architect", online: false, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop" },
  { id: 6, name: "Ravi Shankar", role: "DevOps Engineer", online: true, avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop" },
  { id: 7, name: "Amara Diallo", role: "Blockchain Dev", online: false, avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=200&auto=format&fit=crop" },
  { id: 8, name: "Tom Nakamura", role: "ML Engineer", online: true, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop" },
];

// ── Explore Page Data ────────────────────────────────────────────
export const EXPLORE_CARDS = [
  {
    id: 1,
    tag: "AI PROFESSIONAL DISCUSSION",
    tagColor: "bg-blue-100 text-blue-700",
    title: "The Ethical Implication of Generative Models in Enterprise Workflows",
    description: "As generative AI becomes embedded in enterprise systems, organizations must navigate complex ethical terrain around data privacy, bias, and accountability.",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop",
    author: { name: "Sarah Chen", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop" },
    engagement: 142,
    size: "large",
  },
  {
    id: 2,
    tag: "PROFESSIONAL TIP",
    tagColor: "bg-purple-100 text-purple-700",
    title: "Maximizing Deep Work in Asynchronous Teams",
    description: "Remote-first teams face unique challenges in maintaining focus. Here's how top performers structure their day to achieve deep work consistently.",
    image: null,
    author: { name: "Marcus Reid", avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop" },
    engagement: 89,
    size: "medium",
  },
  {
    id: 3,
    tag: "INDUSTRY INSIGHT",
    tagColor: "bg-green-100 text-green-700",
    title: "Why Neobanks are Pivoting to B2B Lending",
    description: "The consumer neobank market is saturating. Forward-thinking fintech players are now targeting SME lending as the next growth frontier.",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=800&auto=format&fit=crop",
    author: { name: "Priya Nair", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop" },
    engagement: 217,
    size: "medium",
  },
];

// ── Create Post/Discussion Page Data ────────────────────────────
export const COMMUNITIES = ["AI Professionals", "Web Developers", "Data Scientists", "UX Designers"];
export const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Education", "Marketing"];
export const POST_TAGS = ["#Leadership", "#AITrends", "#Networking"];
export const DISCUSSION_TAGS = ["#Innovation", "#TechTalks", "#FutureOfWork"];

// ── Article Detail Page Data ─────────────────────────────────────
export const ARTICLE = {
  title: "The Future of Algorithmic Networking: Beyond the Feed",
  author: {
    name: "Dr. Elias Thorne",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
    meta: "Advanced Systems Group • 4 hours ago",
  },
  tags: ["#networking", "#algorithms", "#web3"],
  categories: ["Strategy", "Growth"],
  quote: "The next decade of professional exchange won't be defined by who you know, but by how accurately your expertise is indexed and surfaced.",
  paragraphs: [
    "For the past two decades, professional networking has been dominated by social graphs — systems that prioritize connections over competence. LinkedIn, Twitter, and their successors built empires on the premise that proximity to the right people was the key to professional advancement.",
    "But a new paradigm is emerging. Driven by advances in large language models, semantic search, and decentralized identity protocols, the next generation of professional platforms will surface expertise algorithmically — matching people not by who they know, but by what they know and how deeply they know it.",
    "This shift has profound implications for how we think about professional visibility, career development, and the very nature of networking itself. In an expertise-indexed world, the quality of your thinking — as expressed through writing, code, design, or data — becomes your primary professional asset.",
    "Early signals of this transition are already visible. Platforms like GitHub, Substack, and emerging Web3 credential systems are building the infrastructure for a more meritocratic professional internet — one where your work speaks louder than your connections.",
  ],
  engagement: { likes: 234, comments: 45, shares: 12 },
};

export const ARTICLE_COMMENTS = [
  {
    id: 1,
    name: "Sarah Miller",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
    time: "2 hours ago",
    text: "This is a fascinating perspective on algorithmic networking. The idea of expertise indexing over social graphs is something I've been thinking about for a while.",
    likes: 12,
    replies: [
      {
        id: 11,
        name: "Dr. Elias Thorne",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
        time: "1 hour ago",
        text: "Exactly, Sarah. The shift from social proximity to semantic relevance is the core thesis here.",
        likes: 5,
      },
    ],
  },
  {
    id: 2,
    name: "Marcus Reid",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop",
    time: "3 hours ago",
    text: "The Web3 angle is interesting but I wonder if decentralized identity systems are mature enough to support this kind of expertise graph at scale.",      
    likes: 8,
    replies: [],
  },
];

// ── Profile Page Data ────────────────────────────────────────────
export const PROFILE_USER = {
  name: "Dr. Elias Thorne",
  subtitle: "Advanced Systems Group",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&auto=format&fit=crop",
  tags: [
    { label: "Web Developer", color: "bg-blue-100 text-blue-700" },
    { label: "Zurich, CH", color: "bg-gray-100 text-gray-600" },
  ],
  about: "Leading architectural innovation in neural networks. Focused on the intersection of human cognitive patterns and silicon environments.",
  location: "Zurich, Switzerland",
  organization: "Advanced Systems Group",
};

export const PROFILE_TABS = ["All", "Posts", "Discussions"];

export const PROFILE_POSTS = [
  {
    id: 1,
    label: "Shared in Systems Research",
    title: "Beyond Binary: The Future of Cognitive Computing Architectures",
    description: "Exploring how next-generation neural architectures are blurring the line between biological cognition and machine intelligence, with implications for distributed systems.",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop",
    likes: 142,
    comments: 38,
    time: "2h ago",
  },
  {
    id: 2,
    label: "Shared in Web Dev",
    title: "Rethinking State Management in Large-Scale React Applications",
    description: "A deep dive into modern patterns for managing complex state trees without sacrificing performance or developer experience.",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop",
    likes: 89,
    comments: 21,
    time: "1d ago",
  },
];

// ── Popular Discussions Page Data ────────────────────────────────
export const FEATURED_DISCUSSIONS = [
  {
    id: 1,
    type: "discussion",
    rank: 1,
    title: "The Future of Decentralized Identity in Enterprise",
    description: "As regulatory compliance requirements grow stricter, self-sovereign identity solutions are becoming essential for enterprise security frameworks.",
    category: "Strategy",
    image: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?q=80&w=800&auto=format&fit=crop",
    time: "2h ago",
    author: {
      name: "Marcus Thorne",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
    },
    engagement: { comments: 45, views: 234, shares: 12 },
  },
  {
    id: 2,
    type: "discussion",
    rank: 2,
    title: "Scaling Machine Learning Models in Production: Real-World Challenges",
    description: "Moving from prototype to production ML systems requires more than just good algorithms. We discuss infrastructure, monitoring, and human factors.",
    category: "Knowledge",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop",
    time: "3h ago",
    author: {
      name: "Elena Rodriguez",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
    },
    engagement: { comments: 34, views: 156, shares: 8 },
  },
  {
    id: 3,
    type: "discussion",
    rank: 3,
    title: "Zero Trust Architecture: Beyond the Buzzword",
    description: "Zero Trust isn't just a security model—it's a fundamental shift in how we think about access control and network security.",
    category: "Markets",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800&auto=format&fit=crop",
    time: "4h ago",
    author: {
      name: "David Chen",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop",
    },
    engagement: { comments: 28, views: 89, shares: 5 },
  },
];

export const DISCUSSIONS_LIST = [
  {
    id: 1,
    type: "discussion",
    slug: "the-future-of-remote-work",
    title: "The Future of Remote Work",
    description: "Remote work has evolved from a temporary solution into a long-term workplace strategy adopted by organizations worldwide.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
    author: { name: "Sarah Chen", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop" },
    content: "Remote work has evolved from a temporary solution into a long-term workplace strategy adopted by organizations worldwide. Advances in cloud computing, collaboration tools, and digital communication platforms have enabled teams to work effectively regardless of location. While remote work offers flexibility, reduced commuting time, and access to global talent, it also presents challenges such as maintaining team culture, ensuring productivity, and preventing employee burnout. Organizations are now experimenting with hybrid models that combine the benefits of remote and in-office work. As technology continues to improve, remote work is expected to become an integral part of the future workplace.\n\nDiscussion Question: What strategies have helped you stay productive and connected while working remotely?",
    engagement: { likes: 342, comments: 128, shares: 45 },
    views: 2850,
  },
  {
    id: 2,
    type: "discussion",
    slug: "web3-and-blockchain-opportunities",
    title: "Web3 and Blockchain Opportunities",
    description: "Blockchain technology is transforming industries beyond cryptocurrency with DeFi and smart contracts.",
    image: "https://images.unsplash.com/photo-1639762681033-6461ffad8d80?q=80&w=800&auto=format&fit=crop",
    author: { name: "James Wilson", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" },
    content: "Blockchain technology is transforming industries beyond cryptocurrency. From decentralized finance (DeFi) and smart contracts to supply chain management and digital identity verification, blockchain offers innovative solutions for transparency and security. As Web3 continues to grow, professionals with skills in blockchain development, cryptography, and decentralized applications are increasingly in demand. Learning platforms, open-source projects, and industry certifications provide excellent opportunities for entering this exciting field.\n\nDiscussion Question: Which blockchain use case do you believe has the greatest potential for mainstream adoption?",
    engagement: { likes: 289, comments: 95, shares: 34 },
    views: 2100,
  },
  {
    id: 3,
    type: "discussion",
    slug: "sustainable-tech-solutions",
    title: "Sustainable Tech Solutions",
    description: "Technology plays a crucial role in addressing environmental challenges and promoting sustainability.",
    image: "https://images.unsplash.com/photo-1519452575417-564c1401ecc0?q=80&w=800&auto=format&fit=crop",
    author: { name: "Emma Davis", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop" },
    content: "Technology plays a crucial role in addressing environmental challenges and promoting sustainability. Smart energy systems, AI-powered resource optimization, electric vehicles, and green cloud computing are helping organizations reduce their environmental impact. Sustainable technology initiatives not only benefit the environment but also create new business opportunities and improve operational efficiency. As climate concerns continue to rise, innovation in sustainable technology will become increasingly important.\n\nDiscussion Question: How can technology companies balance innovation with environmental responsibility?",
    engagement: { likes: 267, comments: 112, shares: 28 },
    views: 1950,
  },
  {
    id: 4,
    type: "discussion",
    slug: "building-inclusive-tech-teams",
    title: "Building Inclusive Tech Teams",
    description: "Diversity and inclusion are essential for creating innovative and high-performing teams.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
    author: { name: "Michael Rodriguez", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop" },
    content: "Diversity and inclusion are essential for creating innovative and high-performing teams. Inclusive workplaces encourage collaboration, improve employee satisfaction, and bring diverse perspectives to problem-solving. Organizations can foster inclusivity by implementing fair hiring practices, promoting equal opportunities, encouraging open communication, and supporting employee development. Building a culture where everyone feels valued helps teams achieve stronger outcomes and drive innovation.\n\nDiscussion Question: What initiatives have you seen that successfully promote diversity and inclusion in technology teams?",
    engagement: { likes: 401, comments: 156, shares: 67 },
    views: 3200,
  },
  {
    id: 5,
    type: "discussion",
    slug: "ai-ethics-in-practice",
    title: "AI Ethics in Practice",
    description: "As artificial intelligence becomes more integrated into business and society, ethical considerations are increasingly important.",
    image: "https://images.unsplash.com/photo-1677442d019cecf8cbb5cdfcc0b1d1c27eed1b3e?q=80&w=800&auto=format&fit=crop",
    author: { name: "Lisa Anderson", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" },
    content: "As artificial intelligence becomes more integrated into business and society, ethical considerations are becoming increasingly important. AI systems must be designed with fairness, transparency, accountability, and privacy in mind. Organizations need to address issues such as algorithmic bias, data protection, and responsible decision-making. Ethical AI practices help build trust among users and ensure that technological advancements benefit society as a whole.\n\nDiscussion Question: What measures should organizations implement to ensure responsible AI development and deployment?",
    engagement: { likes: 378, comments: 143, shares: 58 },
    views: 2750,
  },
  {
    id: 6,
    type: "discussion",
    slug: "cloud-architecture-patterns",
    title: "Cloud Architecture Patterns",
    description: "Modern applications require scalable, secure, and resilient cloud architectures.",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
    author: { name: "David Kim", avatar: "https://images.unsplash.com/photo-1519085360771-9852bc1d3735?q=80&w=200&auto=format&fit=crop" },
    content: "Modern applications require scalable, secure, and resilient cloud architectures. Patterns such as microservices, serverless computing, event-driven systems, and multi-cloud deployments enable organizations to build flexible and efficient solutions. Selecting the right architecture depends on factors such as application requirements, performance expectations, and budget constraints. Understanding cloud architecture patterns helps developers design systems that can grow and adapt to changing business needs.\n\nDiscussion Question: Which cloud architecture pattern has delivered the best results in your projects, and why?",
    engagement: { likes: 312, comments: 118, shares: 42 },
    views: 2400,
  },
];

// ── Create Group Asset ──────────────────────────────────────────
export const createGroupAsset = {
  image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop",
};
