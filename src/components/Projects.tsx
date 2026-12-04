import { useInView } from "react-intersection-observer";
import { useState, useEffect, useCallback } from "react";
import StudyBackground from "./StudyBackground";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Lightweight lazy image component to avoid loading large thumbnails until needed
const LazyImage = ({ src, alt, className, forceLoad }: { src: string; alt: string; className?: string; forceLoad?: boolean }) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "200px" });
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState<string | null>(null);

  useEffect(() => {
    if (inView || forceLoad) {
      setImgSrc(encodeURI(src));
    }
  }, [inView, forceLoad, src]);

  return (
    <div ref={ref} className="w-full h-full relative overflow-hidden rounded-xl">
      {!loaded && (
        <div className="absolute inset-0 bg-slate-200/60 dark:bg-slate-800/60 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent" />
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center opacity-40">
            <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        </div>
      )}
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={alt}
          width={640}
          height={160}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`${className} ${loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-sm scale-105"} transition-all duration-500 object-contain object-center`}
        />
      ) : null}
    </div>
  );
};
import type { EmblaPluginType } from "embla-carousel";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Github, Star, Hand, ChevronsLeftRight, X } from "lucide-react";
import SectionTitle from "./SectionTitle";
import { motion, AnimatePresence, Variants } from "framer-motion";

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.1 }
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  },
};

const Projects = () => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Separate inView for auto-scroll (not triggerOnce)
  const { ref: carouselRef, inView: carouselInView } = useInView({
    threshold: 0.3,
  });

  const [isHovered, setIsHovered] = useState(false);

  // Autoplay plugin will be loaded dynamically to avoid build-time resolution issues on Vercel
  const [plugins, setPlugins] = useState<EmblaPluginType[]>([]);

  // Dynamically import the embla autoplay plugin only in the browser/runtime
  useEffect(() => {
    let mounted = true;
    import('embla-carousel-autoplay')
      .then((mod) => {
        if (!mounted) return;
        const Autoplay = (mod && (mod.default || mod));
        try {
          const plugin = Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true });
          setPlugins([plugin]);
        } catch (e) {
          // plugin init failed
          console.warn('Failed to initialize embla autoplay plugin', e);
        }
      })
      .catch(() => {
        // ignore import errors during SSR/build
      });

    return () => { mounted = false; };
  }, []);

  // Pause auto-scroll on user interaction
  const [activeIndex, setActiveIndex] = useState(0);

  const handleMouseEnter = () => setIsHovered(true);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 7);
    }, 6000);
    return () => clearInterval(interval);
  }, [isHovered]);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  const getBadgeClasses = (tech: string) => {
    const key = tech.toLowerCase();
    const baseClasses = "px-2 py-0.5 text-[10px] font-bold rounded-full border transition-all duration-300 ease-in-out cursor-default dark:hover:text-black hover:shadow-[0_10px_20px_rgba(29,78,216,0.3)] dark:hover:shadow-[0_10px_20px_rgba(137,211,189,0.3)]";

    switch (key) {
      case "python":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "react":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "typescript":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "tailwind":
      case "tailwindcss":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "streamlit":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "plotly":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "xgboost":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "flask":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "scikit-learn":
      case "scikit":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "html":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "css":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "javascript":
      case "js":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "vite":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "ai/ml":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "data visualization":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "json":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "numpy":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "pandas":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "fastapi":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "gui":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "framer motion":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "sqlite":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      case "groq api (llama)":
        return `${baseClasses} bg-blue-700/10 dark:bg-[#89D3BD]/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white`;
      default:
        return `${baseClasses} bg-blue-700/10 text-blue-700 dark:text-[#89D3BD] border-blue-700/20 dark:border-[#89D3BD]/20 hover:bg-blue-700 dark:hover:bg-[#89D3BD] hover:text-white dark:hover:text-black`;
    }
  };

  const projects = [
    {
      title: "AI Data Analysis",
      description:
        "AI Data Analysis — Full Stack GenAI Data Analysis Platform allowing users to upload datasets, generate natural-language SQL queries, and visualize charts instantly.",
      tech: ["React", "FastAPI", "DuckDB", "Groq LLaMA", "Plotly", "AG Grid", "MongoDB", "Firebase"],
      github: "https://github.com/Babin123456/Ai-Data-Analysis",
      demo: "https://ai-data-analysis-web-app.vercel.app/",
      features: [
        "In-memory analytical querying powered by DuckDB",
        "Groq Cloud API (LLaMA 3.3 70B) for zero-shot text-to-SQL & data explanations",
        "Interactive Plotly.js charts & high-performance data grid with AG Grid",
        "Multi-provider authentication via Firebase Auth (Google OAuth & Email) & JWT",
        "Dataset storage & metadata caching with MongoDB Atlas",
      ],
      thumbnail: "/projects/AI-Data-Analysis.webp",
    },
    {
      title: "CargoConnect",
      description:
        "CargoConnect — India's Premier Logistics & Cargo Transfer Booking Platform connecting users with on-demand vehicles for seamless intra-city and inter-city moving with instant fare estimation.",
      tech: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "React Router", "jsPDF", "Nodemailer", "Vercel"],
      github: "https://github.com/Babin123456/CargoConnect",
      demo: "https://cargo-connect-new.vercel.app/",
      features: [
        "Browse verified vehicles (Mini Tempo, Large Tempo, Cargo Truck)",
        "Instant fare estimation & pickup/destination mapping",
        "PDF invoice & receipt generation using jsPDF",
        "Email confirmation alerts via Vercel serverless functions (Nodemailer)",
        "Mobile-first, responsive modern UI with React Router v6",
        "Deployment on Vercel platform",
      ],
      thumbnail: "/projects/CargoConnect.webp",
    },
    {
      title: "CivicSignal AI",
      description:
        "CivicSignal AI — Autonomous Multi-Modal AI & Geospatial Civic Triage Engine built by Team Triangle to classify, prioritize, and route municipal hazards in real time.",
      tech: ["FastAPI", "React 18", "TypeScript", "YOLO", "Hugging Face", "MongoDB", "Redis", "Docker"],
      github: "https://github.com/Babin123456/CivicSignal",
      demo: null,
      features: [
        "Computer Vision hazard detection with YOLO",
        "Zero-shot NLP issue classification via Hugging Face Transformers",
        "OpenAI LLM-powered civic priority score & severity rating",
        "Geospatial 2dsphere indexing on MongoDB Atlas with Leaflet maps",
        "Asynchronous Celery worker queue with Upstash Redis rate limiting",
        "Team Triangle: Babin Bid, Debasmita Bose, Pratik Giri",
      ],
      thumbnail: "/projects/CivicSignal.webp",
    },
    {
      title: "EduPilot AI",
      description:
        "EduPilot AI — Intelligent Academic Operational Layer for Higher Education Institutions tailored for Adamas University, streamlining curriculum, document analysis, and campus operations.",
      tech: ["React 18", "TypeScript 5", "FastAPI", "Groq LLaMA", "Gemini 1.5 Flash", "MongoDB", "Docker", "Vercel"],
      github: "https://github.com/Babin123456/EduPilot-AI",
      demo: "https://edupilot-ai-edtech.vercel.app/",
      features: [
        "Dual Groq LLM (LLaMA 3.3 70B) execution and intelligent routing",
        "Google Gemini 1.5 Flash Vision Cloud API for handwriting, formulas & diagram analysis",
        "Vector Search RAG engine using Hugging Face all-MiniLM-L6-v2 embeddings",
        "JWT access/refresh token security & bcrypt password hashing",
        "Tailored for Adamas University — VibeForge 1.0 Hackathon Submission",
        "Team Triangle: Babin Bid (Team Leader), Baibhab Adhikari, Subhajyoti Halder",
      ],
      thumbnail: "/projects/EduPilot-AI.webp",
    },
    {
      title: "KrishiBhoomi AI",
      description:
        "KrishiBhoomi AI — Production-Quality AI-Powered Agricultural Intelligence Platform delivering crop recommendations, leaf disease detection, and multilingual voice assistance in 11 Indian languages.",
      tech: ["Next.js 15", "React 19", "FastAPI", "PostgreSQL", "XGBoost", "Gemini API", "Whisper", "Docker"],
      github: "https://github.com/Babin123456/KrishiBhoomi-AI",
      demo: "https://krishi-bhoomi-ai.vercel.app/",
      features: [
        "XGBoost machine learning engine for localized crop recommendation",
        "EfficientNet CNN & Google Gemini API for real-time plant leaf disease detection",
        "OpenAI Whisper & Gemini voice assistant supporting 11 Indian languages",
        "FAISS & Gemini-powered RAG engine for government schemes & agricultural manuals",
        "PostgreSQL with 15 relational tables, Redis caching, & Docker orchestration",
        "Built for Build With AI program hosted by Hack2Skill (Author: Babin Bid)",
      ],
      thumbnail: "/projects/KrishiBhoomi-AI.webp",
    },
    {
      title: "OutboxOverdrive",
      description:
        "OutboxOverdrive — A high-throughput, fault-tolerant email scheduling and throttling engine featuring persistent queues, sliding-window rate limiting, full-text fuzzy search, and real-time monitoring.",
      tech: [
        "React 18",
        "TypeScript",
        "Vite",
        "Tailwind CSS",
        "Node.js",
        "Express",
        "BullMQ",
        "Redis",
        "PostgreSQL",
        "Prisma ORM",
        "Elasticsearch",
        "Nodemailer",
        "Google OAuth 2.0",
      ],
      github: null,
      githubPrivate: true,
      demo: "https://outbox-overdrive.vercel.app/",
      features: [
        "High-throughput, persistent job queuing and background workers powered by BullMQ & Redis",
        "Configurable sliding-window rate limiting and graceful delay handling per provider",
        "Relational message orchestration with PostgreSQL and Prisma ORM",
        "Sub-millisecond full-text and fuzzy search indexing via Elasticsearch",
        "Secure Google OAuth 2.0 authentication and automated dispatch via Nodemailer",
        "Live operational dashboard for tracking delivery health, retries, and failure states",
      ],
      thumbnail: "/projects/OutboxOverdrive.webp",
    },
    {
      title: "StudyBuddy AI",
      description:
        "StudyBuddy AI — Offline-First AI Study Companion converting lecture notes (PDF, Markdown, or text) into interactive MCQs, 3D flip flashcards, and mock viva practice using local AI models.",
      tech: ["React 19", "Vite", "Tailwind CSS v4", "Framer Motion", "Node.js", "Express.js", "pdf-parse", "Ollama (Gemma)"],
      github: "https://github.com/Babin123456/StudyBuddy_AI",
      demo: null,
      features: [
        "Local-first document parsing for PDF, Markdown, and plain text lecture notes",
        "Interactive 3D flip flashcards powered by Framer Motion",
        "Automated multiple-choice question (MCQ) quiz generation",
        "Mock viva practice question simulator for oral exam preparation",
        "Privacy-first offline AI execution via Ollama runner (Gemma 2B / 7B)",
      ],
      thumbnail: "/projects/StudyBuddy-AI.webp",
    },
  ];

  return (
    <section id="projects" className="py-20 relative" ref={ref}>
      <StudyBackground />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="max-w-6xl mx-auto space-y-12"
        >
          <motion.div variants={itemVariants} className="text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 max-w-[280px] mx-auto md:max-w-none">
              <SectionTitle
                segments={[
                  {
                    text: "My",
                    className: "text-blue-900 dark:text-cyan-300",
                  },
                  {
                    text: " Projects",
                    className: "text-blue-700 dark:text-[#89D3BD]",
                  },
                ]}
              />
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Here are some of my recent and featured projects showcasing my skills and experience
            </p>
          </motion.div>

          <div
            className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center max-w-5xl mx-auto"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {/* Left: 3D Stacked Sticker Deck */}
            <div
              className="relative h-72 sm:h-80 md:h-96 w-full max-w-md mx-auto"
              style={{ perspective: "1200px" }}
            >
              <AnimatePresence>
                {projects.map((project, index) => {
                  const isActive = index === activeIndex;
                  const offset = (index - activeIndex + projects.length) % projects.length;
                  const rotateDeg = isActive ? 0 : (index % 2 === 0 ? 1 : -1) * Math.min(offset * 3.5 + 2, 12);
                  return (
                    <motion.div
                      key={project.title}
                      initial={false}
                      drag={isActive ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.45}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -50 || info.velocity.x < -300) {
                          setActiveIndex((prev) => (prev + 1) % projects.length);
                        } else if (info.offset.x > 50 || info.velocity.x > 300) {
                          setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
                        }
                      }}
                      animate={{
                        opacity: isActive ? 1 : Math.max(0.35, 1 - offset * 0.2),
                        scale: isActive ? 1 : Math.max(0.84, 1 - offset * 0.05),
                        x: isActive ? 0 : (index % 2 === 0 ? 1 : -1) * Math.min(offset * 10, 26),
                        y: isActive ? 0 : offset * 8,
                        rotate: rotateDeg,
                        rotateY: isActive ? 0 : (index % 2 === 0 ? -4 : 4),
                        zIndex: isActive ? 40 : projects.length + 2 - offset,
                      }}
                      whileHover={isActive ? { scale: 1.02, y: -4 } : undefined}
                      whileDrag={{ scale: 1.03, rotate: 2, cursor: "grabbing" }}
                      whileTap={isActive ? { scale: 0.98 } : undefined}
                      transition={{
                        type: "spring",
                        stiffness: 220,
                        damping: 22,
                        mass: 0.85,
                      }}
                      className="absolute inset-0 origin-center rounded-3xl bg-[#F5EDE0]/90 dark:bg-white/5 backdrop-blur-xl border border-[#E8DFC8] dark:border-white/10 shadow-xl p-5 flex items-center justify-center cursor-grab active:cursor-grabbing will-change-transform touch-pan-y"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % projects.length)}
                    >
                      {project.thumbnail ? (
                        <img
                          src={encodeURI(project.thumbnail)}
                          alt={project.title}
                          className="w-full h-full object-contain drop-shadow-md"
                          loading="lazy"
                        />
                      ) : (
                        <span className="text-xl font-bold text-foreground">{project.title}</span>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Right: Animated Project Details */}
            <div className="flex flex-col justify-between space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-blue-700 dark:text-[#89D3BD]">
                      {projects[activeIndex].title}
                    </h3>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-blue-700/10 dark:bg-[#89D3BD]/15 text-blue-700 dark:text-[#89D3BD]">
                      {String(activeIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {projects[activeIndex].description.split(" ").map((word, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ filter: "blur(8px)", opacity: 0, y: 4 }}
                        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.2,
                          ease: "easeInOut",
                          delay: 0.015 * idx,
                        }}
                        className="inline-block"
                      >
                        {word}&nbsp;
                      </motion.span>
                    ))}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {projects[activeIndex].tech.map((t) => (
                      <Badge
                        key={t}
                        variant="secondary"
                        className="text-[11px] font-semibold bg-blue-700/10 dark:bg-[#89D3BD]/15 border border-blue-700/20 dark:border-[#89D3BD]/25 text-blue-700 dark:text-[#89D3BD]"
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {projects[activeIndex].demo && (
                      <Button
                        asChild
                        size="sm"
                        className="bg-blue-700 dark:bg-[#89D3BD] text-white dark:text-black font-bold hover:opacity-90"
                      >
                        <a href={projects[activeIndex].demo} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="mr-1.5 h-4 w-4" />
                          Live Demo
                        </a>
                      </Button>
                    )}
                    {projects[activeIndex].github && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="border-blue-700/40 dark:border-[#89D3BD]/40 text-blue-700 dark:text-[#89D3BD] hover:bg-blue-700/10 dark:hover:bg-[#89D3BD]/10 hover:text-blue-700 dark:hover:text-[#89D3BD]"
                      >
                        <a href={projects[activeIndex].github} target="_blank" rel="noopener noreferrer">
                          <Github className="mr-1.5 h-4 w-4" />
                          GitHub
                        </a>
                      </Button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Controls & Quick Project Pills */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border/40">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length)}
                    aria-label="Previous project"
                    className="h-9 w-9 rounded-full bg-[#F5EDE0]/80 dark:bg-white/5 border border-[#E8DFC8] dark:border-white/10 flex items-center justify-center text-foreground hover:border-blue-700/50 dark:hover:border-[#89D3BD]/50 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % projects.length)}
                    aria-label="Next project"
                    className="h-9 w-9 rounded-full bg-[#F5EDE0]/80 dark:bg-white/5 border border-[#E8DFC8] dark:border-white/10 flex items-center justify-center text-foreground hover:border-blue-700/50 dark:hover:border-[#89D3BD]/50 transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {projects.map((proj, idx) => (
                    <button
                      key={proj.title}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Select ${proj.title}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? "w-6 bg-blue-700 dark:bg-[#89D3BD]"
                          : "w-2 bg-blue-700/25 dark:bg-[#89D3BD]/25 hover:bg-blue-700/50 dark:hover:bg-[#89D3BD]/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Projects;
