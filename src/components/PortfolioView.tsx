"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Menu,
  Moon,
  Printer,
  QrCode,
  Send,
  Shield,
  Sparkles,
  Sun,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import {
  PortfolioContent,
  ProjectItem,
  SectionKey,
  SkillCategory,
} from "@/types/portfolio";
import { ProjectArchitectureVisual } from "@/components/ProjectArchitectureVisual";
import { ProjectModal } from "@/components/ProjectModal";
import { QrShareModal } from "@/components/QrShareModal";
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from "@/components/BrandIcons";

interface GithubRepo {
  id: number;
  name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  updatedAt: string;
}

interface ProfilesPayload {
  github: {
    username: string;
    url: string;
    publicRepos: number;
    followers: number;
    topLanguages: { name: string; count: number }[];
    repos: GithubRepo[];
  } | null;
  leetcode: {
    username: string;
    ranking: number | null;
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
  } | null;
}

interface PortfolioViewProps {
  content: PortfolioContent;
  isDraftPreview?: boolean;
}

const SKILL_ICONS: Record<SkillCategory["icon"], React.ComponentType<{ className?: string }>> = {
  code: Code2,
  globe: Globe,
  brain: Brain,
  shield: Shield,
  wrench: Wrench,
  cpu: Cpu,
};

export function PortfolioView({ content, isDraftPreview = false }: PortfolioViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [certPreview, setCertPreview] = useState<{ title: string; url: string } | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [profiles, setProfiles] = useState<ProfilesPayload>({ github: null, leetcode: null });
  const [siteUrl, setSiteUrl] = useState("http://localhost:3000");

  // Contact form state
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [formState, setFormState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    feedback: string;
  }>({ status: "idle", feedback: "" });

  useEffect(() => {
    const saved = localStorage.getItem("nr-theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
      setTheme("light");
    } else {
      document.documentElement.classList.remove("light");
      setTheme("dark");
    }

    setSiteUrl(
      content.features.customDomain?.startsWith("http")
        ? content.features.customDomain
        : window.location.origin
    );

    if (!isDraftPreview && content.features.enableAnalytics) {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "view" }),
      }).catch(() => {});
    }
  }, [content.features.customDomain, content.features.enableAnalytics, isDraftPreview]);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 450);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ghMatch = content.contact.githubUrl?.match(/github\.com\/([a-zA-Z0-9-]+)/i);
    const lcMatch = content.contact.leetcodeUrl?.match(/leetcode\.com\/(?:u\/)?([a-zA-Z0-9_-]+)/i);
    const ghUser = ghMatch?.[1] || "nandareddy24";
    const lcUser = lcMatch?.[1] || "nandakumarreddy";

    if (!content.features.enableGithubRepos && !content.contact.leetcodeUrl) return;

    fetch(
      `/api/profiles?github=${encodeURIComponent(ghUser)}&leetcode=${encodeURIComponent(lcUser)}`
    )
      .then((r) => r.json())
      .then((d: ProfilesPayload) => {
        setProfiles({ github: d.github || null, leetcode: d.leetcode || null });
      })
      .catch(() => {});
  }, [content.features.enableGithubRepos, content.contact.githubUrl, content.contact.leetcodeUrl]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
    localStorage.setItem("nr-theme", next);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const trackResumeDownload = () => {
    if (!isDraftPreview && content.features.enableAnalytics) {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "resume_download" }),
      }).catch(() => {});
    }
  };

  const openProjectModal = (project: ProjectItem) => {
    setSelectedProject(project);
    if (!isDraftPreview && content.features.enableAnalytics) {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "project_click", slug: project.slug }),
      }).catch(() => {});
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFormState({ status: "error", feedback: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormState({ status: "error", feedback: "Please provide a valid email address." });
      return;
    }
    if (form.subject.trim().length < 3 || form.message.trim().length < 10) {
      setFormState({
        status: "error",
        feedback: "Please enter a subject and a message of at least 10 characters.",
      });
      return;
    }

    setFormState({ status: "submitting", feedback: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setFormState({
          status: "error",
          feedback: data.error || "Unable to submit message. Please email directly.",
        });
        return;
      }
      setFormState({
        status: "success",
        feedback: data.message || "Message sent successfully. Thank you for reaching out!",
      });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setFormState({
        status: "error",
        feedback: "Network error while sending message. Please try again.",
      });
    }
  };

  const visibleSections = useMemo(() => {
    const hidden = new Set(content.hiddenSections || []);
    return content.sectionOrder.filter((key) => {
      if (hidden.has(key)) return false;
      if (key === "blog" && !content.features.enableBlog) return false;
      return true;
    });
  }, [content.hiddenSections, content.sectionOrder, content.features.enableBlog]);

  const projectCategories = useMemo(() => {
    const cats = Array.from(new Set(content.projects.map((p) => p.category)));
    return ["All", ...cats];
  }, [content.projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return content.projects;
    return content.projects.filter((p) => p.category === activeFilter);
  }, [content.projects, activeFilter]);

  const renderHighlightedHeadline = () => {
    const words = content.hero.headline.split(" ");
    const highlightSet = new Set(
      (content.hero.highlightedWords || []).map((w) => w.toLowerCase().replace(/[^a-z0-9-]/g, ""))
    );

    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, "");
      const isHighlighted = highlightSet.has(clean);
      return (
        <span
          key={`${word}-${idx}`}
          className={isHighlighted ? "text-[var(--accent)]" : undefined}
        >
          {word}
          {idx < words.length - 1 ? " " : ""}
        </span>
      );
    });
  };

  const rawNavItems: { label: string; href: string; key?: SectionKey }[] = [
    { label: "About", href: "#about", key: "about" },
    { label: "Skills", href: "#skills", key: "skills" },
    { label: "Projects", href: "#projects", key: "projects" },
    { label: "Experience", href: "#experience", key: "experience" },
    { label: "Credentials", href: "#certifications", key: "certifications" },
    { label: "Resume", href: "#resume", key: "resume" },
    { label: "Blog", href: "#blog", key: "blog" },
    { label: "Contact", href: "#contact", key: "contact" },
  ];
  const navItems = rawNavItems.filter((item) => !item.key || visibleSections.includes(item.key));

  const fadeProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  const sectionIndexMap = useMemo(() => {
    const map = new Map<SectionKey, string>();
    visibleSections.forEach((sec, i) => {
      const num = i + 2;
      map.set(sec, num < 10 ? `0${num}` : `${num}`);
    });
    return map;
  }, [visibleSections]);

  return (
    <div className="min-h-screen flex flex-col">
      {isDraftPreview && (
        <div className="bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-mono-tech py-1.5 px-4 text-center font-medium sticky top-0 z-50">
          ADMIN DRAFT PREVIEW MODE — Unsaved or unpublished edits are shown here
        </div>
      )}

      {/* Sticky Navigation */}
      <header
        className={`sticky ${isDraftPreview ? "top-7" : "top-0"} z-40 border-b border-[var(--border)] backdrop-blur-md`}
        style={{ backgroundColor: "var(--glass)" }}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-heading font-bold text-lg tracking-tight shrink-0"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]">
              {content.hero.monogram}
            </span>
            <span className="hidden sm:inline text-sm font-medium text-[var(--text-secondary)]">
              {content.hero.name}
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {content.features.enableQrCode && (
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                title="Share Portfolio QR Code"
                aria-label="Open Portfolio QR Code"
                className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] transition"
              >
                <QrCode className="w-4 h-4" />
              </button>
            )}

            {content.features.enablePrintView && (
              <Link
                href="/print"
                title="Recruiter Print View"
                aria-label="Recruiter Print View"
                className="hidden sm:inline-flex p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] transition"
              >
                <Printer className="w-4 h-4" />
              </Link>
            )}

            {content.features.enableThemeToggle && (
              <button
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                aria-label="Toggle theme"
                className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] transition"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--blue)]" />
                )}
              </button>
            )}

            <Link
              href="/admin"
              title="Admin Dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-mono-tech text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm font-medium hover:border-[var(--accent)] transition"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              {content.features.enablePrintView && (
                <Link
                  href="/print"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] py-2 text-xs font-mono-tech"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print View
                </Link>
              )}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] py-2 text-xs font-mono-tech"
              >
                <Lock className="w-3.5 h-3.5" />
                Admin CMS
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* 01 — HERO SECTION */}
        <section className="relative editorial-grid-bg border-b border-[var(--border)] overflow-hidden">
          <div
            className="pointer-events-none absolute -top-28 right-0 w-[440px] h-[440px] rounded-full blur-3xl opacity-20"
            style={{ background: "radial-gradient(circle, #B6F36B 0%, transparent 70%)" }}
          />
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 md:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
              <motion.div
                className="lg:col-span-7 space-y-6"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono-tech text-xs text-[var(--text-secondary)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
                    {content.hero.availabilityText}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono-tech text-xs text-[var(--text-secondary)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--blue)]" />
                    {content.hero.location}
                  </span>
                </div>

                {content.hero.showPlacementHighlight && content.hero.placementHighlight && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-mono-tech text-[var(--accent)]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{content.hero.placementHighlight}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="font-mono-tech text-xs sm:text-sm tracking-wider uppercase text-[var(--blue)]">
                    {content.hero.name} · {content.hero.roleLine}
                  </p>
                  <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08]">
                    {renderHighlightedHeadline()}
                  </h1>
                </div>

                <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                  {content.hero.introduction}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition"
                  >
                    View My Projects
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href={content.resume.fileUrl}
                    download={content.resume.fileName}
                    onClick={trackResumeDownload}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] transition"
                  >
                    <Download className="w-4 h-4 text-[var(--accent)]" />
                    Download Resume
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium border border-[var(--border)] hover:border-[var(--blue)] transition"
                  >
                    Contact Me
                  </a>
                </div>

                {/* Quick Developer Profiles Bar */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {content.contact.githubUrl && (
                    <a
                      href={content.contact.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-mono-tech text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition"
                    >
                      <GitHubIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                      GitHub
                    </a>
                  )}
                  {content.contact.linkedinUrl && (
                    <a
                      href={content.contact.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-mono-tech text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--blue)] transition"
                    >
                      <LinkedInIcon className="w-3.5 h-3.5 text-[var(--blue)]" />
                      LinkedIn
                    </a>
                  )}
                  {content.contact.leetcodeUrl && (
                    <a
                      href={content.contact.leetcodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-mono-tech text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition"
                    >
                      <LeetCodeIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                      LeetCode
                    </a>
                  )}
                </div>
              </motion.div>

              <motion.div
                className="lg:col-span-5 flex justify-center lg:justify-end"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, delay: 0.1 }}
              >
                <div className="relative w-full max-w-[360px]">
                  <div className="card-surface p-3.5 space-y-3.5">
                    <div className="relative aspect-[4/4.3] rounded-xl overflow-hidden border border-[var(--border)] bg-white">
                      <img
                        src={content.hero.profileImageUrl}
                        alt={content.hero.profileImageAlt}
                        className="w-full h-full object-cover object-top"
                      />
                      <div className="absolute top-3 left-3 rounded-lg bg-[#0B0D10]/85 backdrop-blur-sm border border-[#272D36] px-2.5 py-1 font-mono-tech text-[11px] text-[#B6F36B]">
                        01 // PROFILE
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-1 pt-0.5">
                      <div>
                        <p className="font-heading font-semibold text-sm">
                          {content.hero.fullLegalName}
                        </p>
                        <p className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                          {content.about.profilePanel.degree}
                        </p>
                      </div>
                      <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono-tech text-xs text-[var(--accent)]">
                        CGPA {content.about.profilePanel.cgpa}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="mt-12 hidden sm:flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)]">
              <a href="#about" className="inline-flex items-center gap-2 hover:text-[var(--accent)] transition">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                Scroll to explore portfolio
              </a>
              <span>Saveetha School of Engineering · Batch 2027</span>
            </div>
          </div>
        </section>

        {/* DYNAMIC SECTIONS */}
        {visibleSections.map((sectionKey) => {
          const num = sectionIndexMap.get(sectionKey) || "02";

          if (sectionKey === "about") {
            return (
              <motion.section
                key="about"
                id="about"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                        {num} — ABOUT ME
                      </p>
                      <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                        {content.about.title}
                      </h2>
                    </div>

                    <div className="space-y-4 text-[var(--text-secondary)] leading-relaxed text-[15px] sm:text-base">
                      {content.about.paragraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="card-surface p-5 space-y-2">
                        <p className="font-mono-tech text-xs text-[var(--blue)] uppercase">
                          Problem-Solving Approach
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {content.about.problemSolvingApproach}
                        </p>
                      </div>
                      <div className="card-surface p-5 space-y-2">
                        <p className="font-mono-tech text-xs text-[var(--accent)] uppercase">
                          Career Direction
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {content.about.careerGoals}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="card-surface p-6 space-y-5 h-full flex flex-col justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={content.about.photoUrl}
                          alt={content.about.photoAlt}
                          className="w-16 h-16 rounded-xl object-cover object-top border border-[var(--border)] bg-white"
                        />
                        <div>
                          <p className="font-mono-tech text-[11px] text-[var(--accent)] uppercase">
                            Technical Profile
                          </p>
                          <h3 className="font-heading text-lg font-semibold">
                            {content.hero.name}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {content.about.profilePanel.institution}
                          </p>
                        </div>
                      </div>

                      <dl className="space-y-3 text-sm border-y border-[var(--border)] py-4">
                        <div className="flex justify-between gap-3">
                          <dt className="text-[var(--text-secondary)]">Degree</dt>
                          <dd className="font-medium text-right">
                            {content.about.profilePanel.degree}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[var(--text-secondary)]">Timeline</dt>
                          <dd className="font-mono-tech text-xs">
                            {content.about.profilePanel.graduationYear}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[var(--text-secondary)]">CGPA</dt>
                          <dd className="font-mono-tech text-xs text-[var(--accent)] font-semibold">
                            {content.about.profilePanel.cgpa}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[var(--text-secondary)]">Status</dt>
                          <dd className="text-xs text-right text-[var(--blue)] font-medium">
                            {content.about.profilePanel.currentStatus}
                          </dd>
                        </div>
                      </dl>

                      <div className="space-y-2.5">
                        <p className="font-mono-tech text-xs uppercase text-[var(--text-secondary)]">
                          Primary Focus Areas
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {content.about.profilePanel.focusAreas.map((area) => (
                            <span
                              key={area}
                              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          }

          if (sectionKey === "skills") {
            return (
              <motion.section
                key="skills"
                id="skills"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                      {num} — TECHNICAL EXPERTISE
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                      Tools, Languages & Core Engineering Stack
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md">
                    Structured across software engineering, AI/ML pipelines, cybersecurity analysis,
                    and computer science fundamentals.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {content.skills.map((cat) => {
                    const IconComponent = SKILL_ICONS[cat.icon] || Terminal;
                    return (
                      <div key={cat.id} className="card-surface p-6 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-10 h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] flex items-center justify-center text-[var(--accent)]">
                              <IconComponent className="w-5 h-5" />
                            </span>
                            <h3 className="font-heading text-lg font-semibold">{cat.name}</h3>
                          </div>
                          <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
                            {cat.items.length}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {cat.items.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono-tech text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            );
          }

          if (sectionKey === "projects") {
            return (
              <motion.section
                key="projects"
                id="projects"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                      {num} — FEATURED PROJECTS
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                      Selected Systems & Security Engineering
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
                    {projectCategories.map((cat) => {
                      const active = activeFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveFilter(cat)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-mono-tech border transition ${
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Asymmetrical Project Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {filteredProjects.map((project, idx) => {
                    const spanClass =
                      filteredProjects.length >= 3 && idx === 0
                        ? "lg:col-span-7"
                        : filteredProjects.length >= 3 && idx === 1
                          ? "lg:col-span-5"
                          : "lg:col-span-6";

                    return (
                      <article
                        key={project.id}
                        className={`${spanClass} card-surface group overflow-hidden flex flex-col`}
                      >
                        <div className="h-56 overflow-hidden">
                          <ProjectArchitectureVisual project={project} />
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tech text-[11px] uppercase text-[var(--blue)]">
                                {project.category}
                              </span>
                              {project.screenshots.length > 0 && (
                                <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                                  {project.screenshots.length} screenshot(s)
                                </span>
                              )}
                            </div>
                            <h3 className="font-heading text-xl sm:text-2xl font-bold group-hover:text-[var(--accent)] transition-colors">
                              {project.name}
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                              {project.shortDescription}
                            </p>
                          </div>

                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-1.5">
                              {project.techStack.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openProjectModal(project)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition"
                                >
                                  View Details
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                                <Link
                                  href={`/projects/${project.slug}`}
                                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium hover:border-[var(--accent)] transition"
                                >
                                  Case Study
                                </Link>
                              </div>

                              <div className="flex items-center gap-2">
                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${project.name} GitHub`}
                                    className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition"
                                  >
                                    <GitHubIcon className="w-4 h-4" />
                                  </a>
                                )}
                                {project.liveDemoUrl && (
                                  <a
                                    href={project.liveDemoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${project.name} Live Demo`}
                                    className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--blue)] transition"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Developer Profiles: Live GitHub, LeetCode & LinkedIn Integration */}
                {(content.features.enableGithubRepos ||
                  content.contact.linkedinUrl ||
                  content.contact.leetcodeUrl) && (
                  <div className="mt-10 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {content.contact.githubUrl && (
                        <a
                          href={content.contact.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-surface p-5 space-y-3 group block"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-heading font-semibold text-base group-hover:text-[var(--accent)] transition">
                              <GitHubIcon className="w-4 h-4 text-[var(--accent)]" />
                              GitHub
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                          </div>
                          <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
                            @{profiles.github?.username || "nandareddy24"}
                          </p>
                          {profiles.github ? (
                            <div className="flex flex-wrap gap-2 pt-1 text-xs font-mono-tech">
                              <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--accent)]">
                                {profiles.github.publicRepos} Public Repos
                              </span>
                              {profiles.github.topLanguages.slice(0, 3).map((l) => (
                                <span
                                  key={l.name}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-secondary)]"
                                >
                                  {l.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Explore repositories, ML experiments, and security tools.
                            </p>
                          )}
                        </a>
                      )}

                      {content.contact.leetcodeUrl && (
                        <a
                          href={content.contact.leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-surface p-5 space-y-3 group block"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-heading font-semibold text-base group-hover:text-[var(--accent)] transition">
                              <LeetCodeIcon className="w-4 h-4 text-[var(--accent)]" />
                              LeetCode
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                          </div>
                          <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
                            @{profiles.leetcode?.username || "nandakumarreddy"}
                          </p>
                          {profiles.leetcode ? (
                            <div className="flex flex-wrap gap-2 pt-1 text-xs font-mono-tech">
                              <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--accent)]">
                                {profiles.leetcode.totalSolved} Solved
                              </span>
                              <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[var(--text-secondary)]">
                                E:{profiles.leetcode.easySolved} · M:{profiles.leetcode.mediumSolved} · H:{profiles.leetcode.hardSolved}
                              </span>
                            </div>
                          ) : (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Data Structures & Algorithms problem-solving profile.
                            </p>
                          )}
                        </a>
                      )}

                      {content.contact.linkedinUrl && (
                        <a
                          href={content.contact.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-surface p-5 space-y-3 group block"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-heading font-semibold text-base group-hover:text-[var(--blue)] transition">
                              <LinkedInIcon className="w-4 h-4 text-[var(--blue)]" />
                              LinkedIn
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--blue)]" />
                          </div>
                          <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
                            in/nanda-kumar-reddy-916204310
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            Connect for internships, SDE placements, and engineering collaborations.
                          </p>
                        </a>
                      )}
                    </div>

                    {content.features.enableGithubRepos &&
                      profiles.github &&
                      profiles.github.repos.length > 0 && (
                        <div className="card-surface p-6 space-y-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2.5">
                              <GitHubIcon className="w-4 h-4 text-[var(--accent)]" />
                              <h3 className="font-heading text-base font-semibold">
                                Recently Updated GitHub Repositories
                              </h3>
                            </div>
                            <a
                              href={content.contact.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono-tech text-xs text-[var(--blue)] hover:underline"
                            >
                              github.com/{profiles.github.username} →
                            </a>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {profiles.github.repos.map((repo) => (
                              <a
                                key={repo.id}
                                href={repo.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--accent)] transition space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-tech text-xs font-medium text-[var(--text-primary)] truncate">
                                    {repo.name}
                                  </span>
                                  <span className="font-mono-tech text-[10px] text-[var(--accent)] shrink-0">
                                    {repo.language}
                                  </span>
                                </div>
                                {repo.description && (
                                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                                    {repo.description}
                                  </p>
                                )}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </motion.section>
            );
          }

          if (sectionKey === "experience") {
            return (
              <motion.section
                key="experience"
                id="experience"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="space-y-2 mb-12">
                  <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                    {num} — EXPERIENCE & EDUCATION
                  </p>
                  <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                    Internships, Placement Milestone & Academic Timeline
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Experience Column */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
                      <Briefcase className="w-4 h-4 text-[var(--accent)]" />
                      <h3 className="font-heading text-lg font-semibold">
                        Internships & Industry Selection
                      </h3>
                    </div>

                    <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
                      {content.experiences.map((exp) => (
                        <div key={exp.id} className="relative card-surface p-5 space-y-3">
                          <span
                            className={`absolute -left-[22px] top-6 w-3 h-3 rounded-full border-2 border-[var(--bg)] ${
                              exp.type === "Placement" ? "bg-[var(--accent)]" : "bg-[var(--blue)]"
                            }`}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-tech text-[11px] uppercase px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
                              {exp.type}
                            </span>
                            <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
                              {exp.period}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-heading text-lg font-semibold">{exp.role}</h4>
                            <p className="text-sm text-[var(--blue)] font-medium">
                              {exp.organization}
                            </p>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {exp.description}
                          </p>
                          {exp.highlights.length > 0 && (
                            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                              {exp.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-[var(--accent)] mt-0.5">•</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {exp.certificateUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setCertPreview({
                                  title: `${exp.organization} — ${exp.role}`,
                                  url: exp.certificateUrl!,
                                })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[var(--accent)] hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              View Certificate
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education Column */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border)]">
                      <GraduationCap className="w-4 h-4 text-[var(--blue)]" />
                      <h3 className="font-heading text-lg font-semibold">Education</h3>
                    </div>

                    <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
                      {content.education.map((edu) => (
                        <div key={edu.id} className="relative card-surface p-5 space-y-2.5">
                          <span className="absolute -left-[22px] top-6 w-3 h-3 rounded-full bg-[var(--accent)] border-2 border-[var(--bg)]" />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
                              {edu.period}
                            </span>
                            <span className="rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-tech text-xs text-[var(--accent)] font-semibold">
                              {edu.scoreLabel}: {edu.scoreValue}
                            </span>
                          </div>
                          <h4 className="font-heading text-lg font-semibold">{edu.degree}</h4>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {edu.institution} · {edu.location}
                          </p>
                          {edu.notes && (
                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                              {edu.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          }

          if (sectionKey === "certifications") {
            return (
              <motion.section
                key="certifications"
                id="certifications"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="space-y-2 mb-10">
                  <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                    {num} — CERTIFICATIONS & ACHIEVEMENTS
                  </p>
                  <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                    Oracle Credentials & Competitive Recognition
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  {content.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="card-surface p-5 flex flex-col sm:flex-row gap-4 justify-between"
                    >
                      <div className="space-y-2.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center border border-[var(--border)]">
                            <Award className="w-4 h-4" />
                          </span>
                          <span className="font-mono-tech text-xs text-[var(--blue)]">
                            {cert.issuer}
                          </span>
                        </div>
                        <h3 className="font-heading text-base sm:text-lg font-semibold leading-snug">
                          {cert.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech text-[var(--text-secondary)]">
                          <span>{cert.issueDate}</span>
                          {cert.credentialId && <span>ID: {cert.credentialId}</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {cert.imageUrl && (
                            <button
                              type="button"
                              onClick={() => setCertPreview({ title: cert.name, url: cert.imageUrl })}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium hover:border-[var(--accent)] transition"
                            >
                              <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
                              View Certificate
                            </button>
                          )}
                          {cert.verifyUrl && (
                            <a
                              href={cert.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--blue)] hover:border-[var(--blue)] transition"
                            >
                              Verify Credential
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {cert.imageUrl && !cert.imageUrl.toLowerCase().endsWith(".pdf") && (
                        <button
                          type="button"
                          onClick={() => setCertPreview({ title: cert.name, url: cert.imageUrl })}
                          className="w-full sm:w-28 h-24 rounded-xl overflow-hidden border border-[var(--border)] shrink-0"
                        >
                          <img
                            src={cert.imageUrl}
                            alt={cert.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Achievements Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {content.achievements.map((ach) => (
                    <div key={ach.id} className="card-surface p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] text-[var(--accent)]">
                          ACHIEVEMENT
                        </span>
                        <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                          {ach.date}
                        </span>
                      </div>
                      <h3 className="font-heading text-base font-semibold leading-snug">
                        {ach.title}
                      </h3>
                      <p className="text-xs font-medium text-[var(--blue)]">{ach.eventOrIssuer}</p>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {ach.description}
                      </p>
                      {ach.certificateUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setCertPreview({ title: ach.title, url: ach.certificateUrl! })
                          }
                          className="text-xs font-mono-tech text-[var(--accent)] hover:underline pt-1 inline-flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View Proof
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </motion.section>
            );
          }

          if (sectionKey === "resume") {
            return (
              <motion.section
                key="resume"
                id="resume"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                      {num} — RESUME & DOCUMENTS
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                      Curriculum Vitae & Recruiter Documents
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
                      Updated: {content.resume.lastUpdated}
                    </span>
                    <a
                      href={content.resume.fileUrl}
                      download={content.resume.fileName}
                      onClick={trackResumeDownload}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-4 py-2.5 text-sm font-semibold hover:opacity-90 transition"
                    >
                      <Download className="w-4 h-4" />
                      Download PDF
                    </a>
                    {content.features.enablePrintView && (
                      <Link
                        href="/print"
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium hover:border-[var(--accent)] transition"
                      >
                        <Printer className="w-4 h-4" />
                        Printable Sheet
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {content.features.enableResumePreview && (
                    <div className="lg:col-span-8 card-surface overflow-hidden">
                      <div className="px-5 py-3 border-b border-[var(--border)] flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)]">
                        <span>{content.resume.fileName}</span>
                        <a
                          href={content.resume.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--blue)] hover:underline inline-flex items-center gap-1"
                        >
                          Open in new tab
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <iframe
                        src={`${content.resume.fileUrl}#view=FitH`}
                        title="Nandakumar Reddy Resume Preview"
                        className="w-full h-[520px] bg-white"
                      />
                    </div>
                  )}

                  <div
                    className={`${
                      content.features.enableResumePreview ? "lg:col-span-4" : "lg:col-span-12"
                    } card-surface p-6 space-y-4`}
                  >
                    <h3 className="font-heading text-lg font-semibold">Available Documents</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Verified public documents managed through the portfolio CMS.
                    </p>
                    <div className="space-y-3">
                      {content.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{doc.title}</p>
                            <p className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                              {doc.category} · {doc.fileType} · {doc.updatedAt}
                            </p>
                          </div>
                          <a
                            href={doc.fileUrl}
                            download
                            onClick={trackResumeDownload}
                            aria-label={`Download ${doc.title}`}
                            className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-[var(--accent)] shrink-0"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          }

          if (sectionKey === "blog") {
            const publishedPosts = content.blogPosts.filter((p) => p.published);
            return (
              <motion.section
                key="blog"
                id="blog"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                      {num} — TECHNICAL NOTES
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                      Engineering Write-Ups & Architecture Notes
                    </h2>
                  </div>
                  <Link
                    href="/blog"
                    className="font-mono-tech text-xs text-[var(--blue)] hover:underline"
                  >
                    View all articles →
                  </Link>
                </div>

                {publishedPosts.length === 0 ? (
                  <div className="card-surface p-8 text-center text-sm text-[var(--text-secondary)]">
                    No technical notes published yet. Add or publish articles from the Admin
                    Dashboard.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {publishedPosts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        className="card-surface p-6 space-y-3 group block"
                      >
                        <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)]">
                          <span className="inline-flex items-center gap-1.5 text-[var(--blue)]">
                            <BookOpen className="w-3.5 h-3.5" />
                            {post.readTime}
                          </span>
                          <span>{post.publishedAt}</span>
                        </div>
                        <h3 className="font-heading text-xl font-bold group-hover:text-[var(--accent)] transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {post.excerpt}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </motion.section>
            );
          }

          if (sectionKey === "contact") {
            return (
              <motion.section
                key="contact"
                id="contact"
                {...fadeProps}
                className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 space-y-6">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent)]">
                        {num} — CONTACT
                      </p>
                      <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                        Let&apos;s Connect
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {content.contact.recruiterNote}
                      </p>
                    </div>

                    <div className="card-surface p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" />
                          <a
                            href={`mailto:${content.contact.email}`}
                            className="text-sm font-medium truncate hover:text-[var(--accent)] transition"
                          >
                            {content.contact.email}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-mono-tech hover:border-[var(--accent)] transition shrink-0"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                        <MapPin className="w-4 h-4 text-[var(--blue)] shrink-0" />
                        <span>{content.contact.location}</span>
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[var(--border)]">
                        {content.contact.githubUrl && (
                          <a
                            href={content.contact.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium hover:border-[var(--accent)] transition"
                          >
                            <GitHubIcon className="w-3.5 h-3.5" />
                            GitHub
                          </a>
                        )}
                        {content.contact.linkedinUrl && (
                          <a
                            href={content.contact.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium hover:border-[var(--blue)] transition"
                          >
                            <LinkedInIcon className="w-3.5 h-3.5" />
                            LinkedIn
                          </a>
                        )}
                        {content.contact.leetcodeUrl && (
                          <a
                            href={content.contact.leetcodeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-medium hover:border-[var(--accent)] transition"
                          >
                            <LeetCodeIcon className="w-3.5 h-3.5" />
                            LeetCode
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <form
                      onSubmit={handleContactSubmit}
                      className="card-surface p-6 sm:p-8 space-y-4"
                      noValidate
                    >
                      <h3 className="font-heading text-xl font-semibold">Send a Direct Message</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="contact-name" className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            NAME
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Recruiter / Hiring Manager"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="contact-email" className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            EMAIL
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="name@company.com"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-subject" className="text-xs font-mono-tech text-[var(--text-secondary)]">
                          SUBJECT
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          placeholder="Software Developer Role / Project Demo"
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-message" className="text-xs font-mono-tech text-[var(--text-secondary)]">
                          MESSAGE
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          required
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          placeholder="Share role details, interview schedule, or feedback..."
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition resize-y"
                        />
                      </div>

                      {formState.feedback && (
                        <div
                          className={`rounded-xl border px-4 py-3 text-xs ${
                            formState.status === "success"
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-red-500/50 bg-red-500/10 text-red-400"
                          }`}
                        >
                          {formState.feedback}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={formState.status === "submitting"}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
                      >
                        <Send className="w-4 h-4" />
                        {formState.status === "submitting" ? "Sending..." : "Send Message"}
                      </button>
                    </form>
                  </div>
                </div>
              </motion.section>
            );
          }

          return null;
        })}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <span className="font-heading font-bold text-[var(--text-primary)]">
              {content.hero.monogram}
            </span>
            <span>
              © {new Date().getFullYear()} {content.hero.name}. Built with Next.js & TypeScript.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {content.contact.githubUrl && (
              <a
                href={content.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] transition"
              >
                GitHub
              </a>
            )}
            {content.contact.linkedinUrl && (
              <a
                href={content.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--blue)] transition"
              >
                LinkedIn
              </a>
            )}
            {content.contact.leetcodeUrl && (
              <a
                href={content.contact.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] transition"
              >
                LeetCode
              </a>
            )}
            <a href={`mailto:${content.contact.email}`} className="hover:text-[var(--accent)] transition">
              Email
            </a>
            <a href="#top" className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline">
              Back to top
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>

      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-6 z-30 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-lg hover:border-[var(--accent)] transition"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Modals */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <QrShareModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={siteUrl}
        ownerName={content.hero.name}
      />

      {certPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCertPreview(null)}
        >
          <div
            className="card-surface w-full max-w-3xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-heading text-lg font-semibold truncate">{certPreview.title}</h3>
              <button
                type="button"
                onClick={() => setCertPreview(null)}
                className="p-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {certPreview.url.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={certPreview.url}
                title={certPreview.title}
                className="w-full h-[70vh] rounded-xl bg-white"
              />
            ) : (
              <img
                src={certPreview.url}
                alt={certPreview.title}
                className="w-full max-h-[75vh] object-contain rounded-xl border border-[var(--border)] bg-black/40"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
