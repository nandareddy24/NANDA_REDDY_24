"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  Eye,
  FileCheck2,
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
  Sun,
  Terminal,
  Trophy,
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
import { GitHubIcon, LeetCodeIcon, LinkedInIcon, WhatsAppIcon } from "@/components/BrandIcons";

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

const SKILL_ICONS: Record<SkillCategory["icon"], React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  code: Code2,
  globe: Globe,
  brain: Brain,
  shield: Shield,
  wrench: Wrench,
  cpu: Cpu,
};

function safeHref(url: string | undefined): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/uploads/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function PortfolioView({ content, isDraftPreview = false }: PortfolioViewProps) {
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

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [formState, setFormState] = useState<{
    status: "idle" | "submitting" | "success" | "error";
    feedback: string;
  }>({ status: "idle", feedback: "" });

  useEffect(() => {
    const saved = localStorage.getItem("nr-theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }

    const origin =
      content.features.customDomain?.startsWith("http")
        ? content.features.customDomain
        : window.location.origin;

    queueMicrotask(() => {
      setTheme(saved === "light" ? "light" : "dark");
      setSiteUrl(origin);
    });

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
    const lcMatch = content.contact.leetcodeUrl?.match(
      /leetcode\.com\/(?:u\/)?([a-zA-Z0-9_-]+)/i
    );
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
        feedback: data.message || "Message sent successfully. Thank you for reaching out.",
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

  const renderHeadline = () => {
    const cleanText = content.hero.headline.replace(/\.$/, "");
    const words = cleanText.split(" ");
    const highlightSet = new Set(
      (content.hero.highlightedWords || []).map((w) => w.toLowerCase().replace(/[^a-z0-9-]/g, ""))
    );

    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, "");
      const isHighlighted = highlightSet.has(clean);
      return (
        <span
          key={`${word}-${idx}`}
          className={
            isHighlighted
              ? "underline decoration-[var(--accent)] decoration-2 underline-offset-[8px]"
              : undefined
          }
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
    { label: "Notes", href: "#blog", key: "blog" },
    { label: "Contact", href: "#contact", key: "contact" },
  ];
  const navItems = rawNavItems.filter((item) => !item.key || visibleSections.includes(item.key));

  const sectionIndexMap = useMemo(() => {
    const map = new Map<SectionKey, string>();
    visibleSections.forEach((sec, i) => {
      const num = i + 2;
      map.set(sec, num < 10 ? `0${num}` : `${num}`);
    });
    return map;
  }, [visibleSections]);

  const whatsappHref = `https://wa.me/${(
    content.contact.whatsappNumber || content.contact.phone
  ).replace(/\D/g, "")}?text=${encodeURIComponent(
    content.contact.whatsappMessage || "Hi NANDA REDDY, your profile looks amazing"
  )}`;

  const spotlightAward = content.achievements.find((a) => Boolean(a.certificateUrl));
  const githubUrl = safeHref(content.contact.githubUrl);
  const linkedinUrl = safeHref(content.contact.linkedinUrl);
  const leetcodeUrl = safeHref(content.contact.leetcodeUrl);

  return (
    <div className="min-h-screen flex flex-col">
      {isDraftPreview && (
        <div className="bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-mono-tech py-1.5 px-4 text-center font-medium sticky top-0 z-50">
          Admin draft preview: unpublished changes are visible here
        </div>
      )}

      {/* Quiet Editorial Navigation Bar */}
      <header
        className={`sticky ${isDraftPreview ? "top-7" : "top-0"} z-40 border-b border-[var(--border)] backdrop-blur-md`}
        style={{ backgroundColor: "var(--glass)" }}
      >
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-heading font-medium text-base tracking-tight shrink-0"
          >
            <span className="text-[var(--accent)] font-semibold">{content.hero.monogram}</span>
            <span className="text-sm text-[var(--text-primary)]">{content.hero.name}</span>
          </a>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
                title="Share portfolio QR code"
                aria-label="Open portfolio QR code"
                className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <QrCode className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}

            {content.features.enablePrintView && (
              <Link
                href="/print"
                title="Recruiter print view"
                aria-label="Recruiter print view"
                className="hidden sm:inline-flex p-2 rounded-lg border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Printer className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}

            {content.features.enableThemeToggle && (
              <button
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                aria-label="Toggle theme"
                className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            )}

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-tech text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)]"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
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
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-2 text-xs font-mono-tech text-[var(--text-secondary)]"
                >
                  <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Print view
                </Link>
              )}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-2 text-xs font-mono-tech text-[var(--text-secondary)]"
              >
                <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                Admin
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* 01 / Hero Split + Technical Dossier */}
        <section className="border-b border-[var(--border)]">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-16 md:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono-tech text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--positive)]" />
                      {content.hero.availabilityText}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span>{content.hero.location}</span>
                    {content.hero.showPlacementHighlight && content.hero.placementHighlight && (
                      <>
                        <span aria-hidden="true">/</span>
                        <span className="text-[var(--accent)]">
                          {content.hero.placementHighlight}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm text-[var(--text-secondary)]">{content.hero.roleLine}</p>

                  <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.025em] leading-[1.06] text-[var(--text-primary)]">
                    {renderHeadline()}
                  </h1>

                  <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-[54ch] leading-relaxed pt-1">
                    {content.hero.introduction}
                  </p>
                </div>

                {/* Primary + Secondary CTA (strictly 2 actions) */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#projects"
                    className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                  >
                    View projects
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                  <a
                    href={safeHref(content.resume.fileUrl) || "/uploads/Nandakumar_Reddy_Resume.pdf"}
                    download={content.resume.fileName}
                    onClick={trackResumeDownload}
                    className="btn-secondary inline-flex items-center gap-2 px-5 py-3 text-sm font-medium"
                  >
                    <Download className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                    Download resume
                  </a>
                </div>

                {/* Quiet Profile Index Links */}
                <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono-tech text-[var(--text-secondary)]">
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                    >
                      <GitHubIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      GitHub
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                    >
                      <LinkedInIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      LinkedIn
                    </a>
                  )}
                  {leetcodeUrl && (
                    <a
                      href={leetcodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                    >
                      <LeetCodeIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      LeetCode
                    </a>
                  )}
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    WhatsApp
                  </a>
                </div>
              </div>

              {/* Blended Portrait + Tabular Engineering Ledger */}
              <div className="lg:col-span-5">
                <div className="surface-panel p-4 space-y-4 max-w-[380px] lg:ml-auto">
                  <div className="relative aspect-[4/4] rounded-lg overflow-hidden bg-[var(--surface-raised)]">
                    <img
                      src={safeHref(content.hero.profileImageUrl) || "/uploads/profile-nandakumar.jpg"}
                      alt={content.hero.profileImageAlt}
                      className="w-full h-full object-cover object-top portrait-blend"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, var(--surface-raised) 0%, transparent 28%)",
                      }}
                    />
                  </div>

                  <div className="divide-y divide-[var(--border)] text-xs">
                    <div className="py-2 flex items-center justify-between gap-3">
                      <span className="text-[var(--text-muted)]">Candidate</span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {content.hero.fullLegalName}
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-3">
                      <span className="text-[var(--text-muted)]">Program</span>
                      <span className="text-[var(--text-secondary)] text-right">
                        {content.about.profilePanel.degree}
                      </span>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-3">
                      <span className="text-[var(--text-muted)]">Standing</span>
                      <span className="font-mono-tech text-[var(--accent)]">
                        CGPA {content.about.profilePanel.cgpa}
                      </span>
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <span className="text-[var(--text-muted)]">Credentials</span>
                      <span className="font-mono-tech text-[var(--text-secondary)]">
                        {content.certifications.length} Oracle · {content.projects.length} Projects
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DYNAMIC SECTIONS */}
        {visibleSections.map((sectionKey) => {
          const num = sectionIndexMap.get(sectionKey) || "02";

          if (sectionKey === "about") {
            return (
              <section
                key="about"
                id="about"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-xs text-[var(--accent)]">
                        {num} · About me
                      </p>
                      <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight leading-tight">
                        {content.about.title}
                      </h2>
                    </div>

                    <div className="space-y-4 text-[15px] text-[var(--text-secondary)] leading-relaxed max-w-[62ch]">
                      {content.about.paragraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="surface-panel p-5 space-y-4">
                      <div className="flex items-center gap-3.5 pb-4 border-b border-[var(--border)]">
                        <img
                          src={safeHref(content.about.photoUrl) || "/uploads/profile-nandakumar.jpg"}
                          alt={content.about.photoAlt}
                          className="w-12 h-12 rounded-lg object-cover object-top border border-[var(--border)] bg-[var(--surface-raised)]"
                        />
                        <div>
                          <h3 className="font-heading text-base font-medium">
                            {content.about.profilePanel.institution}
                          </h3>
                          <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                            {content.about.profilePanel.graduationYear} ·{" "}
                            {content.about.profilePanel.currentStatus}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-mono-tech text-[var(--text-muted)]">
                          Problem-solving approach
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {content.about.problemSolvingApproach}
                        </p>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-[var(--border)]">
                        <p className="text-xs font-mono-tech text-[var(--text-muted)]">
                          Target roles
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {content.about.careerGoals}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {content.about.profilePanel.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (sectionKey === "skills") {
            return (
              <section
                key="skills"
                id="skills"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs text-[var(--accent)]">
                      {num} · Technical stack
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                      Languages, systems and core fundamentals
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md">
                    Organized by domain without arbitrary proficiency percentages.
                  </p>
                </div>

                {/* Editorial Specification Matrix (replaces repetitive 3x2 grid) */}
                <div className="surface-panel divide-y divide-[var(--border)]">
                  {content.skills.map((cat) => {
                    const IconComponent = SKILL_ICONS[cat.icon] || Terminal;
                    return (
                      <div
                        key={cat.id}
                        className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8 hover:bg-[var(--surface-raised)] transition-colors"
                      >
                        <div className="md:w-64 shrink-0 flex items-center gap-3">
                          <span className="w-5 flex items-center justify-center text-[var(--text-muted)]">
                            <IconComponent className="w-4 h-4" strokeWidth={1.5} />
                          </span>
                          <span className="font-heading text-base font-medium text-[var(--text-primary)]">
                            {cat.name}
                          </span>
                          <span className="font-mono-tech text-xs text-[var(--text-muted)] ml-auto md:ml-2">
                            {cat.items.length}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 flex-1">
                          {cat.items.map((skill) => (
                            <span
                              key={skill}
                              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono-tech text-xs text-[var(--text-secondary)]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (sectionKey === "projects") {
            const leadProject = filteredProjects[0];
            const restProjects = filteredProjects.slice(1);

            return (
              <section
                key="projects"
                id="projects"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs text-[var(--accent)]">
                      {num} · Featured projects
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                      Selected systems and security work
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter projects">
                    {projectCategories.map((cat) => {
                      const active = activeFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveFilter(cat)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-mono-tech border transition-colors ${
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-medium"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Lead Project Wide Split */}
                {leadProject && (
                  <article className="surface-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-6">
                    <div className="lg:col-span-6 lg:border-r border-[var(--border)]">
                      <ProjectArchitectureVisual project={leadProject} />
                    </div>
                    <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono-tech text-[var(--text-muted)]">
                          <span className="text-[var(--accent)]">
                            Lead project · {leadProject.category}
                          </span>
                          {leadProject.screenshots.length > 0 && (
                            <span>{leadProject.screenshots.length} screenshot(s)</span>
                          )}
                        </div>
                        <h3 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight">
                          {leadProject.name}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {leadProject.shortDescription}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {leadProject.problemStatement}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {leadProject.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openProjectModal(leadProject)}
                              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
                            >
                              View details
                              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                            <Link
                              href={`/projects/${leadProject.slug}`}
                              className="btn-secondary inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium"
                            >
                              Case study
                            </Link>
                          </div>

                          <div className="flex items-center gap-2">
                            {safeHref(leadProject.githubUrl) && (
                              <a
                                href={safeHref(leadProject.githubUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${leadProject.name} GitHub`}
                                className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                              >
                                <GitHubIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                              </a>
                            )}
                            {safeHref(leadProject.liveDemoUrl) && (
                              <a
                                href={safeHref(leadProject.liveDemoUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${leadProject.name} live demo`}
                                className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                              >
                                <ExternalLink className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )}

                {/* Secondary Projects Grid */}
                {restProjects.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {restProjects.map((project) => (
                      <article
                        key={project.id}
                        className="surface-panel overflow-hidden flex flex-col"
                      >
                        <div className="h-52 overflow-hidden">
                          <ProjectArchitectureVisual project={project} />
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                          <div className="space-y-2.5">
                            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                              {project.category}
                            </span>
                            <h3 className="font-heading text-xl font-medium leading-snug">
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
                                  className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openProjectModal(project)}
                                  className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                                >
                                  View details
                                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                                </button>
                                <Link
                                  href={`/projects/${project.slug}`}
                                  className="btn-secondary inline-flex items-center px-3 py-1.5 text-xs font-medium"
                                >
                                  Case study
                                </Link>
                              </div>

                              {safeHref(project.githubUrl) && (
                                <a
                                  href={safeHref(project.githubUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${project.name} GitHub`}
                                  className="p-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                                >
                                  <GitHubIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Developer Profiles Ledger + Live Repositories */}
                {(content.features.enableGithubRepos || linkedinUrl || leetcodeUrl) && (
                  <div className="mt-10 surface-panel divide-y divide-[var(--border)]">
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-5 flex flex-col justify-between gap-3 hover:bg-[var(--surface-raised)] transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                              <GitHubIcon className="w-4 h-4 text-[var(--text-muted)]" />
                              GitHub
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                          </div>
                          <div className="space-y-1">
                            <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                              @{profiles.github?.username || "nandareddy24"}
                            </p>
                            {profiles.github ? (
                              <p className="font-mono-tech text-sm text-[var(--text-primary)]">
                                {profiles.github.publicRepos} public repositories ·{" "}
                                {profiles.github.topLanguages
                                  .slice(0, 3)
                                  .map((l) => l.name)
                                  .join(", ")}
                              </p>
                            ) : (
                              <p className="text-xs text-[var(--text-secondary)]">
                                View public codebases and experiments
                              </p>
                            )}
                          </div>
                        </a>
                      )}

                      {leetcodeUrl && (
                        <a
                          href={leetcodeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-5 flex flex-col justify-between gap-3 hover:bg-[var(--surface-raised)] transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                              <LeetCodeIcon className="w-4 h-4 text-[var(--text-muted)]" />
                              LeetCode
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                          </div>
                          <div className="space-y-1">
                            <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                              @{profiles.leetcode?.username || "nandakumarreddy"}
                            </p>
                            {profiles.leetcode ? (
                              <p className="font-mono-tech text-sm text-[var(--text-primary)]">
                                {profiles.leetcode.totalSolved} solved (E:{" "}
                                {profiles.leetcode.easySolved} · M:{" "}
                                {profiles.leetcode.mediumSolved} · H: {profiles.leetcode.hardSolved}
                                )
                              </p>
                            ) : (
                              <p className="text-xs text-[var(--text-secondary)]">
                                Algorithmic problem-solving profile
                              </p>
                            )}
                          </div>
                        </a>
                      )}

                      {linkedinUrl && (
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-5 flex flex-col justify-between gap-3 hover:bg-[var(--surface-raised)] transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 text-sm font-medium">
                              <LinkedInIcon className="w-4 h-4 text-[var(--text-muted)]" />
                              LinkedIn
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                          </div>
                          <div className="space-y-1">
                            <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                              in/nanda-kumar-reddy-916204310
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Education, internships and recruiter contact
                            </p>
                          </div>
                        </a>
                      )}
                    </div>

                    {content.features.enableGithubRepos &&
                      profiles.github &&
                      profiles.github.repos.length > 0 && (
                        <div className="p-5 space-y-3">
                          <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-muted)]">
                            <span>Recently updated GitHub repositories</span>
                            <a
                              href={githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[var(--accent)] hover:underline"
                            >
                              View all on GitHub
                            </a>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {profiles.github.repos.map((repo) => (
                              <a
                                key={repo.id}
                                href={repo.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--accent)] transition-colors space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-tech text-xs text-[var(--text-primary)] truncate">
                                    {repo.name}
                                  </span>
                                  <span className="font-mono-tech text-[11px] text-[var(--accent)] shrink-0">
                                    {repo.language}
                                  </span>
                                </div>
                                {repo.description && (
                                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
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
              </section>
            );
          }

          if (sectionKey === "experience") {
            return (
              <section
                key="experience"
                id="experience"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="space-y-2 mb-10">
                  <p className="font-mono-tech text-xs text-[var(--accent)]">
                    {num} · Experience and education
                  </p>
                  <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                    Internships, placement selection and academics
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] pb-2 border-b border-[var(--border)]">
                      <Briefcase className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                      Internships and placement
                    </div>

                    <div className="surface-panel divide-y divide-[var(--border)]">
                      {content.experiences.map((exp) => (
                        <div key={exp.id} className="p-5 space-y-2.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                              <h3 className="font-heading text-lg font-medium">{exp.role}</h3>
                              <p className="text-sm text-[var(--accent)]">{exp.organization}</p>
                            </div>
                            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                              {exp.period}
                            </span>
                          </div>
                          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {exp.description}
                          </p>
                          {exp.highlights.length > 0 && (
                            <ul className="space-y-1 text-xs text-[var(--text-secondary)] pt-1">
                              {exp.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-[var(--accent)]">-</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {safeHref(exp.certificateUrl) && (
                            <button
                              type="button"
                              onClick={() =>
                                setCertPreview({
                                  title: `${exp.organization} - ${exp.role}`,
                                  url: safeHref(exp.certificateUrl),
                                })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[var(--accent)] hover:underline pt-1"
                            >
                              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                              View certificate
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] pb-2 border-b border-[var(--border)]">
                      <GraduationCap className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                      Education
                    </div>

                    <div className="surface-panel divide-y divide-[var(--border)]">
                      {content.education.map((edu) => (
                        <div key={edu.id} className="p-5 space-y-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                              {edu.period}
                            </span>
                            <span className="font-mono-tech text-xs text-[var(--accent)]">
                              {edu.scoreLabel}: {edu.scoreValue}
                            </span>
                          </div>
                          <h3 className="font-heading text-base font-medium">{edu.degree}</h3>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {edu.institution} · {edu.location}
                          </p>
                          {edu.notes && (
                            <p className="text-xs text-[var(--text-muted)] pt-1 leading-relaxed">
                              {edu.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (sectionKey === "certifications") {
            return (
              <section
                key="certifications"
                id="certifications"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="space-y-2 mb-10">
                  <p className="font-mono-tech text-xs text-[var(--accent)]">
                    {num} · Certifications and recognition
                  </p>
                  <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                    Oracle credentials and technical awards
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Spotlight Award Photo + Remaining Achievements */}
                  <div className="lg:col-span-5 space-y-4">
                    {spotlightAward && safeHref(spotlightAward.certificateUrl) && (
                      <div className="surface-panel overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setCertPreview({
                              title: spotlightAward.title,
                              url: safeHref(spotlightAward.certificateUrl),
                            })
                          }
                          className="group relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border)]"
                        >
                          <img
                            src={safeHref(spotlightAward.certificateUrl)}
                            alt={spotlightAward.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="p-5 space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                              <Trophy className="w-3.5 h-3.5" strokeWidth={1.5} />
                              {spotlightAward.eventOrIssuer}
                            </span>
                            <span>{spotlightAward.date}</span>
                          </div>
                          <h3 className="font-heading text-lg font-medium">
                            {spotlightAward.title}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {spotlightAward.description}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setCertPreview({
                                title: spotlightAward.title,
                                url: safeHref(spotlightAward.certificateUrl),
                              })
                            }
                            className="text-xs font-mono-tech text-[var(--accent)] hover:underline pt-1"
                          >
                            View full photograph
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="surface-panel divide-y divide-[var(--border)]">
                      {content.achievements
                        .filter((a) => a.id !== spotlightAward?.id)
                        .map((ach) => (
                          <div key={ach.id} className="p-4 space-y-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="font-heading text-sm font-medium">{ach.title}</h3>
                              <span className="font-mono-tech text-[11px] text-[var(--text-muted)] shrink-0">
                                {ach.date}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--accent)]">{ach.eventOrIssuer}</p>
                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                              {ach.description}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Oracle Certifications Ledger */}
                  <div className="lg:col-span-7">
                    <div className="surface-panel divide-y divide-[var(--border)]">
                      {content.certifications.map((cert) => {
                        const certHref = safeHref(cert.imageUrl);
                        const verifyHref = safeHref(cert.verifyUrl);
                        const isPdf = certHref.toLowerCase().endsWith(".pdf");

                        return (
                          <div
                            key={cert.id}
                            className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--surface-raised)] transition-colors"
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[var(--text-muted)]">
                                <Award className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
                                <span className="text-[var(--text-secondary)]">{cert.issuer}</span>
                                <span aria-hidden="true">/</span>
                                <span>{cert.issueDate}</span>
                              </div>
                              <h3 className="font-heading text-lg font-medium leading-snug">
                                {cert.name}
                              </h3>
                              {cert.credentialId && (
                                <p className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--text-muted)]">
                                  <FileCheck2 className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                                  Credential ID: {cert.credentialId}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {certHref ? (
                                <button
                                  type="button"
                                  onClick={() => setCertPreview({ title: cert.name, url: certHref })}
                                  className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                                  View certificate {isPdf ? "(PDF)" : ""}
                                </button>
                              ) : (
                                <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                                  Issued
                                </span>
                              )}
                              {verifyHref && (
                                <a
                                  href={verifyHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-secondary inline-flex items-center gap-1 px-3 py-2 text-xs font-medium"
                                >
                                  Verify
                                  <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (sectionKey === "resume") {
            const resumeHref =
              safeHref(content.resume.fileUrl) || "/uploads/Nandakumar_Reddy_Resume.pdf";
            return (
              <section
                key="resume"
                id="resume"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs text-[var(--accent)]">
                      {num} · Resume and documents
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                      Curriculum vitae
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      Updated {content.resume.lastUpdated}
                    </span>
                    <a
                      href={resumeHref}
                      download={content.resume.fileName}
                      onClick={trackResumeDownload}
                      className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium"
                    >
                      <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Download PDF
                    </a>
                    {content.features.enablePrintView && (
                      <Link
                        href="/print"
                        className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium"
                      >
                        <Printer className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
                        Printable sheet
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {content.features.enableResumePreview && (
                    <div className="lg:col-span-8 surface-panel overflow-hidden">
                      <div className="px-5 py-3 border-b border-[var(--border)] flex items-center justify-between text-xs font-mono-tech text-[var(--text-muted)]">
                        <span>{content.resume.fileName}</span>
                        <a
                          href={resumeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                        >
                          Open in new tab
                          <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                        </a>
                      </div>
                      <iframe
                        src={`${resumeHref}#view=FitH`}
                        title="Nandakumar Reddy resume preview"
                        className="w-full h-[520px] bg-white"
                      />
                    </div>
                  )}

                  <div
                    className={`${
                      content.features.enableResumePreview ? "lg:col-span-4" : "lg:col-span-12"
                    } surface-panel p-6 space-y-4`}
                  >
                    <h3 className="font-heading text-base font-medium">Available documents</h3>
                    <div className="divide-y divide-[var(--border)]">
                      {content.documents.map((doc) => {
                        const docHref = safeHref(doc.fileUrl);
                        return (
                          <div
                            key={doc.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{doc.title}</p>
                              <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                                {doc.category} · {doc.fileType} · {doc.updatedAt}
                              </p>
                            </div>
                            {docHref && (
                              <a
                                href={docHref}
                                download
                                onClick={trackResumeDownload}
                                aria-label={`Download ${doc.title}`}
                                className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-[var(--accent)] shrink-0 transition-colors"
                              >
                                <Download className="w-4 h-4" strokeWidth={1.5} />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (sectionKey === "blog") {
            const publishedPosts = content.blogPosts.filter((p) => p.published);
            return (
              <section
                key="blog"
                id="blog"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20 border-b border-[var(--border)]"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div className="space-y-2">
                    <p className="font-mono-tech text-xs text-[var(--accent)]">
                      {num} · Technical notes
                    </p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                      Architecture write-ups
                    </h2>
                  </div>
                  <Link href="/blog" className="font-mono-tech text-xs text-[var(--accent)] hover:underline">
                    View all notes
                  </Link>
                </div>

                {publishedPosts.length === 0 ? (
                  <div className="surface-panel p-8 text-center text-sm text-[var(--text-secondary)]">
                    No technical notes published yet.
                  </div>
                ) : (
                  <div className="surface-panel divide-y divide-[var(--border)]">
                    {publishedPosts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--surface-raised)] transition-colors block"
                      >
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex items-center gap-3 text-xs font-mono-tech text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                              {post.readTime}
                            </span>
                            <span>{post.publishedAt}</span>
                          </div>
                          <h3 className="font-heading text-lg font-medium">{post.title}</h3>
                          <p className="text-sm text-[var(--text-secondary)]">{post.excerpt}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 shrink-0">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-secondary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          if (sectionKey === "contact") {
            return (
              <section
                key="contact"
                id="contact"
                className="max-w-[1200px] mx-auto px-6 sm:px-8 py-20"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-5 space-y-6">
                    <div className="space-y-2">
                      <p className="font-mono-tech text-xs text-[var(--accent)]">
                        {num} · Contact
                      </p>
                      <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight">
                        Get in touch
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {content.contact.recruiterNote}
                      </p>
                    </div>

                    <div className="surface-panel divide-y divide-[var(--border)]">
                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.5} />
                          <a
                            href={`mailto:${content.contact.email}`}
                            className="text-sm font-medium truncate hover:text-[var(--accent)] transition-colors"
                          >
                            {content.contact.email}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-mono-tech text-[var(--text-secondary)] hover:border-[var(--accent)] transition-colors shrink-0"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[var(--positive)]" strokeWidth={1.5} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      {(content.contact.whatsappNumber || content.contact.phone) && (
                        <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <WhatsAppIcon className="w-4 h-4 text-[var(--accent)] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[11px] font-mono-tech text-[var(--text-muted)]">
                                WhatsApp direct
                              </p>
                              <p className="text-sm font-medium truncate">
                                {content.contact.whatsappNumber || content.contact.phone}
                              </p>
                            </div>
                          </div>
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium shrink-0"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            Message on WhatsApp
                          </a>
                        </div>
                      )}

                      <div className="p-4 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                        <MapPin className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.5} />
                        <span>{content.contact.location}</span>
                      </div>

                      <div className="p-4 flex flex-wrap gap-3 text-xs font-mono-tech text-[var(--text-secondary)]">
                        {githubUrl && (
                          <a
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                          >
                            <GitHubIcon className="w-3.5 h-3.5" />
                            GitHub
                          </a>
                        )}
                        {linkedinUrl && (
                          <a
                            href={linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                          >
                            <LinkedInIcon className="w-3.5 h-3.5" />
                            LinkedIn
                          </a>
                        )}
                        {leetcodeUrl && (
                          <a
                            href={leetcodeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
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
                      className="surface-panel p-6 sm:p-8 space-y-4"
                      noValidate
                    >
                      <h3 className="font-heading text-lg font-medium">Send a direct message</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="contact-name" className="text-xs text-[var(--text-muted)]">
                            Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Your name"
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition-colors"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="contact-email" className="text-xs text-[var(--text-muted)]">
                            Email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="name@company.com"
                            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition-colors"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-subject" className="text-xs text-[var(--text-muted)]">
                          Subject
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          required
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          placeholder="Software Developer Role / Project Demo"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="contact-message" className="text-xs text-[var(--text-muted)]">
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          required
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          placeholder="Role details, schedule, or message"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] transition-colors resize-y"
                        />
                      </div>

                      {formState.feedback && (
                        <div
                          className={`rounded-lg border px-4 py-3 text-xs ${
                            formState.status === "success"
                              ? "border-[var(--positive)] text-[var(--positive)] bg-[var(--bg)]"
                              : "border-red-500/50 text-red-400 bg-red-500/10"
                          }`}
                        >
                          {formState.feedback}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={formState.status === "submitting"}
                        className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium disabled:opacity-60"
                      >
                        <Send className="w-4 h-4" strokeWidth={1.5} />
                        {formState.status === "submitting" ? "Sending..." : "Send message"}
                      </button>
                    </form>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-heading font-medium text-[var(--text-primary)]">
              {content.hero.monogram} {content.hero.name}
            </span>
            <span>{new Date().getFullYear()}</span>
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)] transition-colors">
              Terms
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                LinkedIn
              </a>
            )}
            {leetcodeUrl && (
              <a
                href={leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                LeetCode
              </a>
            )}
            <a href={`mailto:${content.contact.email}`} className="hover:text-[var(--text-primary)] transition-colors">
              Email
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              WhatsApp
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </footer>

      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-6 z-30 p-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
        >
          <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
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
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCertPreview(null)}
        >
          <div
            className="surface-panel w-full max-w-4xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-heading text-base font-medium truncate">{certPreview.title}</h3>
              <button
                type="button"
                onClick={() => setCertPreview(null)}
                className="p-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            {certPreview.url.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={certPreview.url}
                title={certPreview.title}
                className="w-full h-[72vh] rounded-lg bg-white"
              />
            ) : (
              <img
                src={certPreview.url}
                alt={certPreview.title}
                className="w-full max-h-[76vh] object-contain rounded-lg border border-[var(--border)] bg-black/50"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
