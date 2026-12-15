"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  CloudDownload,
  Crop,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  HardDriveUpload,
  History,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Monitor,
  PenSquare,
  Plus,
  RefreshCw,
  Rocket,
  Save,
  ShieldAlert,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AnalyticsStore,
  ContactMessage,
  MediaAsset,
  PortfolioContent,
  PortfolioStore,
  SectionKey,
} from "@/types/portfolio";
import { DRIVE_PRESET_SOURCES } from "@/lib/default-data";
import { RichTextHelper } from "@/components/RichTextHelper";
import { ImageCropModal } from "@/components/ImageCropModal";

interface AdminDashboardProps {
  initialStore: PortfolioStore;
  initialMessages: ContactMessage[];
  initialAnalytics: AnalyticsStore;
  adminEmail: string;
  mustChangeDefaultPassword: boolean;
}

type MainTab = "overview" | "editor" | "media" | "preview" | "inbox";
type EditorSubTab =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "credentials"
  | "blog"
  | "resume";

const SECTION_LABELS: Record<SectionKey, string> = {
  about: "02: About Me",
  skills: "03: Technical Skills",
  projects: "04: Featured Projects",
  experience: "05: Experience & Education",
  certifications: "06: Certifications & Achievements",
  resume: "07: Resume & Documents",
  blog: "08: Technical Notes / Blog",
  contact: "09: Contact & Footer",
};

export function AdminDashboard({
  initialStore,
  initialMessages,
  initialAnalytics,
  adminEmail,
  mustChangeDefaultPassword,
}: AdminDashboardProps) {
  const router = useRouter();
  const [store, setStore] = useState<PortfolioStore>(initialStore);
  const [draft, setDraft] = useState<PortfolioContent>(initialStore.draft);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [analytics] = useState<AnalyticsStore>(initialAnalytics);

  const [activeTab, setActiveTab] = useState<MainTab>("overview");
  const [editorTab, setEditorTab] = useState<EditorSubTab>("hero");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewKey, setPreviewKey] = useState(0);

  // Media upload state
  const [uploadCategory, setUploadCategory] = useState<MediaAsset["category"]>("general");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const [cropAsset, setCropAsset] = useState<MediaAsset | null>(null);

  // Google Drive import state
  const [driveUrl, setDriveUrl] = useState(DRIVE_PRESET_SOURCES[0].url);
  const [driveStatus, setDriveStatus] = useState<{
    oauthConfigured: boolean;
    connected: boolean;
    authUrl: string | null;
  }>({ oauthConfigured: false, connected: false, authUrl: null });
  const [driveInspectResult, setDriveInspectResult] = useState<{
    accessible?: boolean;
    requiresOAuth?: boolean;
    error?: string;
    files?: { id: string; name: string; mimeType: string; sizeBytes: number }[];
  } | null>(null);
  const [selectedDriveIds, setSelectedDriveIds] = useState<string[]>([]);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveTargetCategory, setDriveTargetCategory] =
    useState<MediaAsset["category"]>("project");

  // Security password change state
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch("/api/drive")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.oauthConfigured === "boolean") setDriveStatus(d);
      })
      .catch(() => {});
  }, []);

  const saveDraft = async (nextDraft = draft) => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_draft", draft: nextDraft }),
      });
      const data = (await res.json()) as PortfolioStore & { error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed");
      setStore(data);
      setPreviewKey((k) => k + 1);
      notify("ok", "Draft saved. Preview updated.");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Failed to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const publishChanges = async () => {
    const label = window.prompt("Optional version label (e.g. Added new project screenshots):", "");
    if (label === null) return;
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish", draft, label }),
      });
      const data = (await res.json()) as PortfolioStore & { error?: string };
      if (!res.ok) throw new Error(data.error || "Publish failed");
      setStore(data);
      setPreviewKey((k) => k + 1);
      notify("ok", "Published live to the public portfolio!");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Failed to publish.");
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreVersion = async (versionId: string, label: string) => {
    if (!window.confirm(`Restore portfolio content to "${label}"?`)) return;
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", versionId }),
      });
      const data = (await res.json()) as PortfolioStore & { error?: string };
      if (!res.ok) throw new Error(data.error || "Restore failed");
      setStore(data);
      setDraft(data.draft);
      setPreviewKey((k) => k + 1);
      notify("ok", "Version restored and published.");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Restore failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nandakumar-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const backup = JSON.parse(text) as PortfolioStore;
      if (!window.confirm("Restore entire portfolio from this backup JSON?")) return;
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_backup", backup }),
      });
      const data = (await res.json()) as PortfolioStore & { error?: string };
      if (!res.ok) throw new Error(data.error || "Backup import failed");
      setStore(data);
      setDraft(data.draft);
      notify("ok", "Backup imported successfully.");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Invalid backup JSON.");
    }
  };

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadProgress(`Uploading ${fileList.length} file(s)...`);
    const formData = new FormData();
    Array.from(fileList).forEach((f) => formData.append("files", f));
    formData.append("category", uploadCategory);
    formData.append("caption", uploadCaption);
    formData.append("alt", uploadAlt);

    try {
      const res = await fetch("/api/media", { method: "POST", body: formData });
      const data = (await res.json()) as {
        created?: MediaAsset[];
        mediaLibrary?: MediaAsset[];
        error?: string;
      };
      if (!res.ok || !data.mediaLibrary) {
        throw new Error(data.error || "Upload failed.");
      }
      setStore((s) => ({ ...s, mediaLibrary: data.mediaLibrary! }));
      setUploadCaption("");
      setUploadAlt("");
      notify("ok", `Uploaded ${data.created?.length || 1} asset(s) to Media Library.`);
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploadProgress("");
    }
  };

  const handleDeleteMedia = async (asset: MediaAsset) => {
    if (!window.confirm(`Delete "${asset.fileName}" from Media Library?`)) return;
    try {
      const res = await fetch(`/api/media?id=${encodeURIComponent(asset.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { mediaLibrary?: MediaAsset[]; error?: string };
      if (!res.ok || !data.mediaLibrary) throw new Error(data.error || "Delete failed");
      setStore((s) => ({ ...s, mediaLibrary: data.mediaLibrary! }));
      notify("ok", "Media asset deleted.");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Failed to delete.");
    }
  };

  const handleInspectDrive = async () => {
    setDriveBusy(true);
    setDriveInspectResult(null);
    setSelectedDriveIds([]);
    try {
      const res = await fetch("/api/drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "inspect", url: driveUrl }),
      });
      const data = await res.json();
      setDriveInspectResult(data);
      if (data.files?.length) {
        setSelectedDriveIds(data.files.map((f: { id: string }) => f.id));
      }
    } catch {
      setDriveInspectResult({ accessible: false, error: "Network error inspecting Drive URL." });
    } finally {
      setDriveBusy(false);
    }
  };

  const handleImportDrive = async () => {
    if (!selectedDriveIds.length) return;
    setDriveBusy(true);
    try {
      const res = await fetch("/api/drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "import",
          fileIds: selectedDriveIds,
          category: driveTargetCategory,
        }),
      });
      const data = (await res.json()) as {
        imported?: MediaAsset[];
        failed?: { id: string; reason: string }[];
        mediaLibrary?: MediaAsset[];
        error?: string;
      };
      if (data.mediaLibrary) {
        setStore((s) => ({ ...s, mediaLibrary: data.mediaLibrary! }));
      }
      if (data.imported?.length) {
        notify("ok", `Imported ${data.imported.length} file(s) from Google Drive.`);
      } else {
        notify(
          "err",
          data.failed?.[0]?.reason || data.error || "Could not import selected Drive files."
        );
      }
    } catch {
      notify("err", "Drive import failed.");
    } finally {
      setDriveBusy(false);
    }
  };

  const handleAssignAsset = (asset: MediaAsset, target: "hero" | "about" | "resume") => {
    if (target === "hero") {
      setDraft((d) => ({
        ...d,
        hero: { ...d.hero, profileImageUrl: asset.url, profileImageAlt: asset.alt || asset.caption },
      }));
      notify("ok", "Assigned to Hero profile photo (click Save Draft / Publish to apply).");
    } else if (target === "about") {
      setDraft((d) => ({
        ...d,
        about: { ...d.about, photoUrl: asset.url, photoAlt: asset.alt || asset.caption },
      }));
      notify("ok", "Assigned to About photo (click Save Draft / Publish to apply).");
    } else if (target === "resume" && asset.mimeType === "application/pdf") {
      const today = new Date().toISOString().slice(0, 10);
      setDraft((d) => ({
        ...d,
        resume: { fileUrl: asset.url, fileName: asset.fileName, lastUpdated: today },
      }));
      notify("ok", "Assigned as active Resume PDF (click Save Draft / Publish to apply).");
    }
  };

  const handleLogout = async (allDevices = false) => {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ allDevices }),
    });
    router.push("/admin/login");
    router.refresh();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change",
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || "Password update failed");
      notify("ok", "Password updated. Redirecting to sign in...");
      setTimeout(() => router.push("/admin/login"), 1000);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Password update failed");
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...draft.sectionOrder];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    setDraft({ ...draft, sectionOrder: next });
  };

  const toggleSectionVisibility = (key: SectionKey) => {
    const hidden = new Set(draft.hiddenSections);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    setDraft({ ...draft, hiddenSections: Array.from(hidden) });
  };

  const imageAssets = store.mediaLibrary.filter((m) => m.mimeType.startsWith("image/"));
  const allAssets = store.mediaLibrary;
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--bg)] border border-[var(--border)] font-heading font-bold text-sm text-[var(--accent)]">
              NR.
            </span>
            <div className="min-w-0">
              <p className="font-heading text-sm sm:text-base font-bold truncate">
                Portfolio Admin Studio
              </p>
              <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] truncate">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium hover:border-[var(--blue)] transition"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--blue)]" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={() => saveDraft()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--accent)] transition"
            >
              <Save className="w-3.5 h-3.5 text-[var(--accent)]" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={publishChanges}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3.5 py-1.5 text-xs font-semibold hover:opacity-90 transition"
            >
              <Rocket className="w-3.5 h-3.5" />
              Publish
            </button>
            <button
              type="button"
              onClick={() => handleLogout(false)}
              title="Sign Out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-red-400 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto border-t border-[var(--border)]">
          {(
            [
              { id: "overview", label: "Overview & Layout", icon: LayoutDashboard },
              { id: "editor", label: "Content Editor", icon: PenSquare },
              { id: "media", label: "Media & Google Drive", icon: FolderOpen },
              { id: "preview", label: "Preview & Versions", icon: History },
              {
                id: "inbox",
                label: `Inbox & Security${unreadCount ? ` (${unreadCount})` : ""}`,
                icon: Inbox,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-mono-tech border-b-2 whitespace-nowrap transition ${
                  active
                    ? "border-[var(--accent)] text-[var(--accent)] font-semibold"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Banners & Toasts */}
      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-4 space-y-3">
        {mustChangeDefaultPassword && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-300 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              You are using the auto-generated initial password. Please update it under Inbox &
              Security.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("inbox")}
              className="underline font-semibold"
            >
              Change Password →
            </button>
          </div>
        )}

        {toast && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
              toast.type === "ok"
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-red-500/50 bg-red-500/10 text-red-400"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toast.text}
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-6">
        {/* TAB 1: OVERVIEW & LAYOUT */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-surface p-5 space-y-1">
                <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] uppercase">
                  Portfolio Views
                </p>
                <p className="font-heading text-3xl font-bold text-[var(--accent)]">
                  {analytics.totalViews}
                </p>
              </div>
              <div className="card-surface p-5 space-y-1">
                <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] uppercase">
                  Resume Downloads
                </p>
                <p className="font-heading text-3xl font-bold text-[var(--blue)]">
                  {analytics.resumeDownloads}
                </p>
              </div>
              <div className="card-surface p-5 space-y-1">
                <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] uppercase">
                  Unread Messages
                </p>
                <p className="font-heading text-3xl font-bold">{unreadCount}</p>
              </div>
              <div className="card-surface p-5 space-y-1">
                <p className="font-mono-tech text-[11px] text-[var(--text-secondary)] uppercase">
                  Media Assets
                </p>
                <p className="font-heading text-3xl font-bold">{store.mediaLibrary.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Section Reorder & Visibility */}
              <div className="lg:col-span-6 card-surface p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">
                  Reorder & Toggle Website Sections
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Control section order and visibility on the public site, then Save Draft & Publish.
                </p>
                <div className="space-y-2">
                  {draft.sectionOrder.map((key, idx) => {
                    const isHidden = draft.hiddenSections.includes(key);
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 flex items-center justify-between gap-3"
                      >
                        <span
                          className={`text-sm font-medium ${
                            isHidden ? "line-through text-[var(--text-secondary)]" : ""
                          }`}
                        >
                          {SECTION_LABELS[key]}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleSectionVisibility(key)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono-tech ${
                              isHidden
                                ? "border-amber-500/40 text-amber-300"
                                : "border-[var(--border)] text-[var(--accent)]"
                            }`}
                          >
                            {isHidden ? "Hidden" : "Visible"}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg border border-[var(--border)] disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === draft.sectionOrder.length - 1}
                            className="p-1.5 rounded-lg border border-[var(--border)] disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Feature Toggles & SEO */}
              <div className="lg:col-span-6 space-y-6">
                <div className="card-surface p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Feature Toggles</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        ["enableThemeToggle", "Light / Dark Toggle"],
                        ["enableBlog", "Technical Blog Section"],
                        ["enableResumePreview", "Inline Resume PDF Viewer"],
                        ["enableQrCode", "Recruiter QR Code Modal"],
                        ["enablePrintView", "Printable Portfolio View"],
                        ["enableGithubRepos", "Live GitHub Repos Strip"],
                        ["enableAnalytics", "Privacy-Safe View Stats"],
                      ] as const
                    ).map(([field, label]) => (
                      <label
                        key={field}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs cursor-pointer"
                      >
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          checked={draft.features[field]}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              features: { ...draft.features, [field]: e.target.checked },
                            })
                          }
                          className="accent-[#B6F36B] w-4 h-4"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                      CUSTOM DOMAIN (FOR QR & SITEMAP)
                    </label>
                    <input
                      type="url"
                      value={draft.features.customDomain}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          features: { ...draft.features, customDomain: e.target.value },
                        })
                      }
                      placeholder="https://nandakumarreddy.dev"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="card-surface p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[var(--blue)]" />
                    <h2 className="font-heading text-lg font-semibold">SEO & Social Preview</h2>
                  </div>
                  <input
                    type="text"
                    value={draft.seo.siteTitle}
                    onChange={(e) =>
                      setDraft({ ...draft, seo: { ...draft.seo, siteTitle: e.target.value } })
                    }
                    placeholder="Site Title"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    value={draft.seo.siteDescription}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        seo: { ...draft.seo, siteDescription: e.target.value },
                      })
                    }
                    placeholder="Meta Description"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {Object.keys(analytics.projectClicks).length > 0 && (
              <div className="card-surface p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[var(--accent)]" />
                  <h2 className="font-heading text-base font-semibold">Project Engagement</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(analytics.projectClicks).map(([slug, count]) => (
                    <div
                      key={slug}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-mono-tech"
                    >
                      {slug}: <span className="text-[var(--accent)] font-bold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CONTENT EDITOR */}
        {activeTab === "editor" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-3 space-y-1.5">
              {(
                [
                  ["hero", "Hero & Placement Badge"],
                  ["about", "About Me & Profile"],
                  ["skills", "Skills Bento"],
                  ["projects", "Projects & Screenshots"],
                  ["experience", "Experience & Education"],
                  ["credentials", "Certifications & Awards"],
                  ["blog", "Technical Blog Notes"],
                  ["resume", "Resume, Docs & Contact"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setEditorTab(id)}
                  className={`w-full text-left rounded-xl px-4 py-2.5 text-xs font-mono-tech border transition ${
                    editorTab === id
                      ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </aside>

            <div className="lg:col-span-9 card-surface p-6 space-y-6">
              {/* HERO EDITOR */}
              {editorTab === "hero" && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold">Hero & Identity</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Display Name" value={draft.hero.name} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, name: v } })} />
                    <Field label="Full Legal Name" value={draft.hero.fullLegalName} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, fullLegalName: v } })} />
                    <Field label="Monogram" value={draft.hero.monogram} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, monogram: v } })} />
                    <Field label="Location" value={draft.hero.location} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, location: v } })} />
                  </div>
                  <Field label="Main Headline" value={draft.hero.headline} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, headline: v } })} />
                  <Field
                    label="Lime-Highlighted Words (comma separated)"
                    value={draft.hero.highlightedWords.join(", ")}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        hero: {
                          ...draft.hero,
                          highlightedWords: v.split(",").map((s) => s.trim()).filter(Boolean),
                        },
                      })
                    }
                  />
                  <Field label="Role Line" value={draft.hero.roleLine} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, roleLine: v } })} />
                  <Field label="Availability Badge" value={draft.hero.availabilityText} onChange={(v) => setDraft({ ...draft, hero: { ...draft.hero, availabilityText: v } })} />
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                    <label className="flex items-center justify-between text-xs font-mono-tech">
                      <span>SHOW TCS PLACEMENT HIGHLIGHT PILL</span>
                      <input
                        type="checkbox"
                        checked={draft.hero.showPlacementHighlight}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hero: { ...draft.hero, showPlacementHighlight: e.target.checked },
                          })
                        }
                        className="accent-[#B6F36B] w-4 h-4"
                      />
                    </label>
                    <input
                      type="text"
                      value={draft.hero.placementHighlight}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, placementHighlight: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                      INTRODUCTION
                    </label>
                    <textarea
                      rows={3}
                      value={draft.hero.introduction}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, introduction: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                      PROFILE PHOTO (PICK FROM MEDIA LIBRARY)
                    </label>
                    <select
                      value={draft.hero.profileImageUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, profileImageUrl: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm"
                    >
                      {imageAssets.map((a) => (
                        <option key={a.id} value={a.url}>
                          {a.fileName} ({a.url})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* ABOUT EDITOR */}
              {editorTab === "about" && (
                <div className="space-y-5">
                  <h2 className="font-heading text-xl font-bold">About Me</h2>
                  <Field
                    label="Section Heading"
                    value={draft.about.title}
                    onChange={(v) => setDraft({ ...draft, about: { ...draft.about, title: v } })}
                  />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono-tech text-[var(--text-secondary)]">
                        PARAGRAPHS
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            about: {
                              ...draft.about,
                              paragraphs: [...draft.about.paragraphs, "New paragraph..."],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--accent)]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Paragraph
                      </button>
                    </div>
                    {draft.about.paragraphs.map((p, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between items-center text-[11px] font-mono-tech text-[var(--text-secondary)]">
                          <span>Paragraph {i + 1}</span>
                          {draft.about.paragraphs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  about: {
                                    ...draft.about,
                                    paragraphs: draft.about.paragraphs.filter((_, idx) => idx !== i),
                                  },
                                })
                              }
                              className="text-red-400 hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <RichTextHelper
                          rows={3}
                          value={p}
                          onChange={(val) => {
                            const next = [...draft.about.paragraphs];
                            next[i] = val;
                            setDraft({ ...draft, about: { ...draft.about, paragraphs: next } });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <Field
                    label="Problem-Solving Approach"
                    value={draft.about.problemSolvingApproach}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, problemSolvingApproach: v },
                      })
                    }
                  />
                  <Field
                    label="Career Goals"
                    value={draft.about.careerGoals}
                    onChange={(v) =>
                      setDraft({ ...draft, about: { ...draft.about, careerGoals: v } })
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border)]">
                    <Field
                      label="Degree"
                      value={draft.about.profilePanel.degree}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          about: {
                            ...draft.about,
                            profilePanel: { ...draft.about.profilePanel, degree: v },
                          },
                        })
                      }
                    />
                    <Field
                      label="Institution"
                      value={draft.about.profilePanel.institution}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          about: {
                            ...draft.about,
                            profilePanel: { ...draft.about.profilePanel, institution: v },
                          },
                        })
                      }
                    />
                    <Field
                      label="CGPA"
                      value={draft.about.profilePanel.cgpa}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          about: {
                            ...draft.about,
                            profilePanel: { ...draft.about.profilePanel, cgpa: v },
                          },
                        })
                      }
                    />
                    <Field
                      label="Current Status"
                      value={draft.about.profilePanel.currentStatus}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          about: {
                            ...draft.about,
                            profilePanel: { ...draft.about.profilePanel, currentStatus: v },
                          },
                        })
                      }
                    />
                  </div>
                </div>
              )}

              {/* SKILLS EDITOR */}
              {editorTab === "skills" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold">Technical Skills Bento</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          skills: [
                            ...draft.skills,
                            {
                              id: `skill-${Date.now()}`,
                              name: "New Category",
                              icon: "code",
                              items: ["Skill 1"],
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Category
                    </button>
                  </div>
                  {draft.skills.map((cat, idx) => (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) => {
                            const next = [...draft.skills];
                            next[idx] = { ...cat, name: e.target.value };
                            setDraft({ ...draft, skills: next });
                          }}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold"
                        />
                        <div className="flex items-center gap-2">
                          <select
                            value={cat.icon}
                            onChange={(e) => {
                              const next = [...draft.skills];
                              next[idx] = {
                                ...cat,
                                icon: e.target.value as PortfolioContent["skills"][number]["icon"],
                              };
                              setDraft({ ...draft, skills: next });
                            }}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                          >
                            <option value="code">Code</option>
                            <option value="globe">Web</option>
                            <option value="brain">AI / Brain</option>
                            <option value="shield">Security</option>
                            <option value="wrench">Tools</option>
                            <option value="cpu">CS Core</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (!window.confirm(`Delete "${cat.name}" category?`)) return;
                              setDraft({
                                ...draft,
                                skills: draft.skills.filter((_, i) => i !== idx),
                              });
                            }}
                            className="p-1.5 rounded-lg border border-[var(--border)] text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <Field
                        label="Skills (comma separated)"
                        value={cat.items.join(", ")}
                        onChange={(v) => {
                          const next = [...draft.skills];
                          next[idx] = {
                            ...cat,
                            items: v.split(",").map((s) => s.trim()).filter(Boolean),
                          };
                          setDraft({ ...draft, skills: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* PROJECTS EDITOR */}
              {editorTab === "projects" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold">Featured Projects</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: [
                            ...draft.projects,
                            {
                              id: `proj-${Date.now()}`,
                              slug: `new-project-${Date.now()}`,
                              name: "New Project",
                              category: "Web / Full Stack",
                              shortDescription: "Concise description of the project.",
                              problemStatement: "Describe the problem solved.",
                              keyFeatures: ["Feature 1"],
                              contribution: "Describe your direct technical contribution.",
                              architectureSummary: "Input -> Processing -> Output",
                              workflowSteps: ["Step 1", "Step 2"],
                              techStack: ["Python"],
                              thumbnailUrl: "",
                              screenshots: [],
                              githubUrl: "https://github.com/nandareddy24",
                              liveDemoUrl: "",
                              featured: true,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Project
                    </button>
                  </div>

                  {draft.projects.map((p, idx) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-heading text-base font-bold text-[var(--accent)]">
                          {idx + 1}. {p.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete project "${p.name}"?`)) return;
                            setDraft({
                              ...draft,
                              projects: draft.projects.filter((_, i) => i !== idx),
                            });
                          }}
                          className="text-xs text-red-400 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Name"
                          value={p.name}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, name: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <Field
                          label="URL Slug"
                          value={p.slug}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, slug: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-") };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            CATEGORY
                          </label>
                          <select
                            value={p.category}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = {
                                ...p,
                                category: e.target.value as PortfolioContent["projects"][number]["category"],
                              };
                              setDraft({ ...draft, projects: next });
                            }}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                          >
                            <option value="Cybersecurity">Cybersecurity</option>
                            <option value="AI / ML">AI / ML</option>
                            <option value="Web / Full Stack">Web / Full Stack</option>
                          </select>
                        </div>
                      </div>

                      <Field
                        label="Short Description"
                        value={p.shortDescription}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, shortDescription: v };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Problem Statement"
                          value={p.problemStatement}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, problemStatement: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <Field
                          label="My Contribution"
                          value={p.contribution}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, contribution: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>

                      <Field
                        label="Architecture Flow"
                        value={p.architectureSummary}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, architectureSummary: v };
                          setDraft({ ...draft, projects: next });
                        }}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Tech Stack (comma separated)"
                          value={p.techStack.join(", ")}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = {
                              ...p,
                              techStack: v.split(",").map((s) => s.trim()).filter(Boolean),
                            };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <Field
                          label="GitHub URL"
                          value={p.githubUrl}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, githubUrl: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Live Demo URL (optional)"
                          value={p.liveDemoUrl}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...p, liveDemoUrl: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            COVER SCREENSHOT (FROM MEDIA LIBRARY)
                          </label>
                          <select
                            value={p.thumbnailUrl}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...p, thumbnailUrl: e.target.value };
                              setDraft({ ...draft, projects: next });
                            }}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                          >
                            <option value="">Use Architecture Diagram (Default)</option>
                            {imageAssets.map((a) => (
                              <option key={a.id} value={a.url}>
                                {a.fileName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Multi-screenshot attachment */}
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            GALLERY SCREENSHOTS ({p.screenshots.length})
                          </span>
                          <select
                            value=""
                            onChange={(e) => {
                              const url = e.target.value;
                              if (!url) return;
                              const asset = imageAssets.find((a) => a.url === url);
                              const next = [...draft.projects];
                              next[idx] = {
                                ...p,
                                screenshots: [
                                  ...p.screenshots,
                                  {
                                    url,
                                    caption: asset?.caption || p.name,
                                    alt: asset?.alt || p.name,
                                  },
                                ],
                              };
                              setDraft({ ...draft, projects: next });
                            }}
                            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs"
                          >
                            <option value="">+ Attach screenshot from Media Library</option>
                            {imageAssets.map((a) => (
                              <option key={a.id} value={a.url}>
                                {a.fileName}
                              </option>
                            ))}
                          </select>
                        </div>
                        {p.screenshots.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {p.screenshots.map((shot, sIdx) => (
                              <div
                                key={sIdx}
                                className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs"
                              >
                                <img src={shot.url} alt={shot.alt} className="w-8 h-8 rounded object-cover" />
                                <span className="max-w-[120px] truncate">{shot.caption}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...draft.projects];
                                    next[idx] = {
                                      ...p,
                                      screenshots: p.screenshots.filter((_, i) => i !== sIdx),
                                    };
                                    setDraft({ ...draft, projects: next });
                                  }}
                                  className="text-red-400"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EXPERIENCE & EDUCATION */}
              {editorTab === "experience" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold">Internships & Placement</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          experiences: [
                            ...draft.experiences,
                            {
                              id: `exp-${Date.now()}`,
                              role: "New Role",
                              organization: "Organization Name",
                              period: "2026",
                              type: "Internship",
                              description: "Role summary.",
                              highlights: ["Key contribution"],
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Experience
                    </button>
                  </div>

                  {draft.experiences.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm">{exp.organization}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete experience at ${exp.organization}?`)) return;
                            setDraft({
                              ...draft,
                              experiences: draft.experiences.filter((_, i) => i !== idx),
                            });
                          }}
                          className="text-xs text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Role"
                          value={exp.role}
                          onChange={(v) => {
                            const next = [...draft.experiences];
                            next[idx] = { ...exp, role: v };
                            setDraft({ ...draft, experiences: next });
                          }}
                        />
                        <Field
                          label="Organization"
                          value={exp.organization}
                          onChange={(v) => {
                            const next = [...draft.experiences];
                            next[idx] = { ...exp, organization: v };
                            setDraft({ ...draft, experiences: next });
                          }}
                        />
                        <Field
                          label="Period"
                          value={exp.period}
                          onChange={(v) => {
                            const next = [...draft.experiences];
                            next[idx] = { ...exp, period: v };
                            setDraft({ ...draft, experiences: next });
                          }}
                        />
                      </div>
                      <Field
                        label="Description"
                        value={exp.description}
                        onChange={(v) => {
                          const next = [...draft.experiences];
                          next[idx] = { ...exp, description: v };
                          setDraft({ ...draft, experiences: next });
                        }}
                      />
                      <div className="space-y-1">
                        <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                          INTERNSHIP CERTIFICATE (OPTIONAL FROM MEDIA LIBRARY)
                        </label>
                        <select
                          value={exp.certificateUrl || ""}
                          onChange={(e) => {
                            const next = [...draft.experiences];
                            next[idx] = { ...exp, certificateUrl: e.target.value || undefined };
                            setDraft({ ...draft, experiences: next });
                          }}
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                        >
                          <option value="">None attached</option>
                          {allAssets.map((a) => (
                            <option key={a.id} value={a.url}>
                              {a.fileName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}

                  <h2 className="font-heading text-xl font-bold pt-4 border-t border-[var(--border)]">
                    Education
                  </h2>
                  {draft.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      <Field
                        label="Degree"
                        value={edu.degree}
                        onChange={(v) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, degree: v };
                          setDraft({ ...draft, education: next });
                        }}
                      />
                      <Field
                        label="Institution"
                        value={edu.institution}
                        onChange={(v) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, institution: v };
                          setDraft({ ...draft, education: next });
                        }}
                      />
                      <Field
                        label="Period"
                        value={edu.period}
                        onChange={(v) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, period: v };
                          setDraft({ ...draft, education: next });
                        }}
                      />
                      <Field
                        label={edu.scoreLabel}
                        value={edu.scoreValue}
                        onChange={(v) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, scoreValue: v };
                          setDraft({ ...draft, education: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* CERTIFICATIONS & ACHIEVEMENTS */}
              {editorTab === "credentials" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold">Certifications</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          certifications: [
                            ...draft.certifications,
                            {
                              id: `cert-${Date.now()}`,
                              name: "New Certification",
                              issuer: "Issuing Organization",
                              issueDate: "2026",
                              credentialId: "",
                              verifyUrl: "",
                              imageUrl: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Certification
                    </button>
                  </div>

                  {draft.certifications.map((c, idx) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm">{c.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Remove certification "${c.name}"?`)) return;
                            setDraft({
                              ...draft,
                              certifications: draft.certifications.filter((_, i) => i !== idx),
                            });
                          }}
                          className="text-xs text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Certification Name"
                          value={c.name}
                          onChange={(v) => {
                            const next = [...draft.certifications];
                            next[idx] = { ...c, name: v };
                            setDraft({ ...draft, certifications: next });
                          }}
                        />
                        <Field
                          label="Issuer"
                          value={c.issuer}
                          onChange={(v) => {
                            const next = [...draft.certifications];
                            next[idx] = { ...c, issuer: v };
                            setDraft({ ...draft, certifications: next });
                          }}
                        />
                        <Field
                          label="Issue Date"
                          value={c.issueDate}
                          onChange={(v) => {
                            const next = [...draft.certifications];
                            next[idx] = { ...c, issueDate: v };
                            setDraft({ ...draft, certifications: next });
                          }}
                        />
                        <Field
                          label="Credential ID (optional)"
                          value={c.credentialId}
                          onChange={(v) => {
                            const next = [...draft.certifications];
                            next[idx] = { ...c, credentialId: v };
                            setDraft({ ...draft, certifications: next });
                          }}
                        />
                        <Field
                          label="Verify Credential URL (optional)"
                          value={c.verifyUrl}
                          onChange={(v) => {
                            const next = [...draft.certifications];
                            next[idx] = { ...c, verifyUrl: v };
                            setDraft({ ...draft, certifications: next });
                          }}
                        />
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                            CERTIFICATE FILE (IMAGE / PDF)
                          </label>
                          <select
                            value={c.imageUrl}
                            onChange={(e) => {
                              const next = [...draft.certifications];
                              next[idx] = { ...c, imageUrl: e.target.value };
                              setDraft({ ...draft, certifications: next });
                            }}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                          >
                            <option value="">No file attached</option>
                            {allAssets.map((a) => (
                              <option key={a.id} value={a.url}>
                                {a.fileName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
                    <h2 className="font-heading text-xl font-bold">Achievements</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          achievements: [
                            ...draft.achievements,
                            {
                              id: `ach-${Date.now()}`,
                              title: "New Achievement",
                              eventOrIssuer: "Event / Institution",
                              date: "2026",
                              description: "Achievement details.",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Achievement
                    </button>
                  </div>
                  {draft.achievements.map((a, idx) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold text-sm">{a.title}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              achievements: draft.achievements.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Title"
                          value={a.title}
                          onChange={(v) => {
                            const next = [...draft.achievements];
                            next[idx] = { ...a, title: v };
                            setDraft({ ...draft, achievements: next });
                          }}
                        />
                        <Field
                          label="Event / Issuer"
                          value={a.eventOrIssuer}
                          onChange={(v) => {
                            const next = [...draft.achievements];
                            next[idx] = { ...a, eventOrIssuer: v };
                            setDraft({ ...draft, achievements: next });
                          }}
                        />
                        <Field
                          label="Date"
                          value={a.date}
                          onChange={(v) => {
                            const next = [...draft.achievements];
                            next[idx] = { ...a, date: v };
                            setDraft({ ...draft, achievements: next });
                          }}
                        />
                      </div>
                      <Field
                        label="Description"
                        value={a.description}
                        onChange={(v) => {
                          const next = [...draft.achievements];
                          next[idx] = { ...a, description: v };
                          setDraft({ ...draft, achievements: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* BLOG EDITOR */}
              {editorTab === "blog" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold">Technical Blog Notes</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          blogPosts: [
                            {
                              id: `post-${Date.now()}`,
                              slug: `technical-note-${Date.now()}`,
                              title: "New Technical Note",
                              excerpt: "Summary of the engineering topic.",
                              content: "## Overview\n\nWrite your technical notes here.",
                              tags: ["Engineering"],
                              publishedAt: new Date().toISOString().slice(0, 10),
                              readTime: "3 min read",
                              published: true,
                            },
                            ...draft.blogPosts,
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Article
                    </button>
                  </div>

                  {draft.blogPosts.map((post, idx) => (
                    <div
                      key={post.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-mono-tech">
                          <input
                            type="checkbox"
                            checked={post.published}
                            onChange={(e) => {
                              const next = [...draft.blogPosts];
                              next[idx] = { ...post, published: e.target.checked };
                              setDraft({ ...draft, blogPosts: next });
                            }}
                            className="accent-[#B6F36B]"
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete post "${post.title}"?`)) return;
                            setDraft({
                              ...draft,
                              blogPosts: draft.blogPosts.filter((_, i) => i !== idx),
                            });
                          }}
                          className="text-xs text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Title"
                          value={post.title}
                          onChange={(v) => {
                            const next = [...draft.blogPosts];
                            next[idx] = { ...post, title: v };
                            setDraft({ ...draft, blogPosts: next });
                          }}
                        />
                        <Field
                          label="Slug"
                          value={post.slug}
                          onChange={(v) => {
                            const next = [...draft.blogPosts];
                            next[idx] = {
                              ...post,
                              slug: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
                            };
                            setDraft({ ...draft, blogPosts: next });
                          }}
                        />
                      </div>
                      <Field
                        label="Excerpt"
                        value={post.excerpt}
                        onChange={(v) => {
                          const next = [...draft.blogPosts];
                          next[idx] = { ...post, excerpt: v };
                          setDraft({ ...draft, blogPosts: next });
                        }}
                      />
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
                          ARTICLE BODY (MARKDOWN FORMATTING)
                        </label>
                        <RichTextHelper
                          rows={6}
                          value={post.content}
                          onChange={(val) => {
                            const next = [...draft.blogPosts];
                            next[idx] = { ...post, content: val };
                            setDraft({ ...draft, blogPosts: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* RESUME & CONTACT */}
              {editorTab === "resume" && (
                <div className="space-y-6">
                  <h2 className="font-heading text-xl font-bold">Resume PDF & Contact Links</h2>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                    <p className="text-xs font-mono-tech text-[var(--accent)]">ACTIVE RESUME PDF</p>
                    <select
                      value={draft.resume.fileUrl}
                      onChange={(e) => {
                        const asset = allAssets.find((a) => a.url === e.target.value);
                        setDraft({
                          ...draft,
                          resume: {
                            fileUrl: e.target.value,
                            fileName: asset?.fileName || "Resume.pdf",
                            lastUpdated: new Date().toISOString().slice(0, 10),
                          },
                        });
                      }}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
                    >
                      {allAssets
                        .filter((a) => a.mimeType === "application/pdf")
                        .map((a) => (
                          <option key={a.id} value={a.url}>
                            {a.fileName} ({a.url})
                          </option>
                        ))}
                    </select>
                    <Field
                      label="Last Updated Date"
                      value={draft.resume.lastUpdated}
                      onChange={(v) =>
                        setDraft({ ...draft, resume: { ...draft.resume, lastUpdated: v } })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Email"
                      value={draft.contact.email}
                      onChange={(v) =>
                        setDraft({ ...draft, contact: { ...draft.contact, email: v } })
                      }
                    />
                    <Field
                      label="Location"
                      value={draft.contact.location}
                      onChange={(v) =>
                        setDraft({ ...draft, contact: { ...draft.contact, location: v } })
                      }
                    />
                    <Field
                      label="GitHub URL"
                      value={draft.contact.githubUrl}
                      onChange={(v) =>
                        setDraft({ ...draft, contact: { ...draft.contact, githubUrl: v } })
                      }
                    />
                    <Field
                      label="LinkedIn URL"
                      value={draft.contact.linkedinUrl}
                      onChange={(v) =>
                        setDraft({ ...draft, contact: { ...draft.contact, linkedinUrl: v } })
                      }
                    />
                    <Field
                      label="LeetCode URL"
                      value={draft.contact.leetcodeUrl}
                      onChange={(v) =>
                        setDraft({ ...draft, contact: { ...draft.contact, leetcodeUrl: v } })
                      }
                    />
                    <Field
                      label="WhatsApp Number (with country code)"
                      value={draft.contact.whatsappNumber || draft.contact.phone}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, whatsappNumber: v, phone: v },
                        })
                      }
                    />
                  </div>
                  <Field
                    label="WhatsApp Pre-filled Message"
                    value={
                      draft.contact.whatsappMessage ||
                      "Hi NANDA REDDY, your profile looks amazing!"
                    }
                    onChange={(v) =>
                      setDraft({ ...draft, contact: { ...draft.contact, whatsappMessage: v } })
                    }
                  />
                  <Field
                    label="Recruiter Note"
                    value={draft.contact.recruiterNote}
                    onChange={(v) =>
                      setDraft({ ...draft, contact: { ...draft.contact, recruiterNote: v } })
                    }
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MEDIA MANAGER & GOOGLE DRIVE IMPORT */}
        {activeTab === "media" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Direct Drag & Drop Upload */}
              <div className="lg:col-span-6 card-surface p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <HardDriveUpload className="w-5 h-5 text-[var(--accent)]" />
                  <h2 className="font-heading text-lg font-semibold">
                    Direct Upload (Photos, Certificates, Resume PDF)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as MediaAsset["category"])}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  >
                    <option value="hero">Hero Photo</option>
                    <option value="about">About Photo</option>
                    <option value="project">Project Screenshot</option>
                    <option value="internship">Internship Cert</option>
                    <option value="certification">Certification</option>
                    <option value="achievement">Achievement</option>
                    <option value="resume">Resume PDF</option>
                    <option value="general">General</option>
                  </select>
                  <input
                    type="text"
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={uploadAlt}
                    onChange={(e) => setUploadAlt(e.target.value)}
                    placeholder="Alt text (optional)"
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    handleFilesUpload(e.dataTransfer.files);
                  }}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition ${
                    dragActive
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]"
                  }`}
                >
                  <Upload className="w-7 h-7 text-[var(--accent)]" />
                  <p className="text-sm font-medium">
                    Drag & drop files here, or click to browse
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Supports PNG, JPG, JPEG, WebP, and PDF (up to 15 MB each)
                  </p>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.pdf"
                    onChange={(e) => handleFilesUpload(e.target.files)}
                    className="hidden"
                  />
                </label>
                {uploadProgress && (
                  <p className="text-xs font-mono-tech text-[var(--accent)]">{uploadProgress}</p>
                )}
              </div>

              {/* Google Drive Import */}
              <div className="lg:col-span-6 card-surface p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CloudDownload className="w-5 h-5 text-[var(--blue)]" />
                    <h2 className="font-heading text-lg font-semibold">Google Drive Import</h2>
                  </div>
                  {driveStatus.oauthConfigured ? (
                    driveStatus.connected ? (
                      <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--accent)]">
                        OAuth Connected
                      </span>
                    ) : (
                      driveStatus.authUrl && (
                        <a
                          href={driveStatus.authUrl}
                          className="rounded-xl bg-[var(--blue)] text-white px-3 py-1.5 text-xs font-semibold"
                        >
                          Connect Google Drive
                        </a>
                      )
                    )
                  ) : (
                    <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                      Public Link / OAuth Ready
                    </span>
                  )}
                </div>

                <p className="text-xs text-[var(--text-secondary)]">
                  Select one of your initial Drive sources or paste any Google Drive folder/file
                  URL. Private files require Google OAuth (`GOOGLE_CLIENT_ID` &
                  `GOOGLE_CLIENT_SECRET`) or link sharing enabled.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {DRIVE_PRESET_SOURCES.map((src) => (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => setDriveUrl(src.url)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono-tech transition ${
                        driveUrl === src.url
                          ? "border-[var(--blue)] bg-[var(--blue-soft)] text-[var(--blue)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {src.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={driveUrl}
                    onChange={(e) => setDriveUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-mono-tech"
                  />
                  <button
                    type="button"
                    onClick={handleInspectDrive}
                    disabled={driveBusy}
                    className="rounded-xl bg-[var(--blue)] text-white px-4 py-2 text-xs font-semibold shrink-0 disabled:opacity-60"
                  >
                    {driveBusy ? "Checking..." : "Inspect"}
                  </button>
                </div>

                {driveInspectResult && (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                    {driveInspectResult.error && (
                      <p className="text-xs text-amber-300 leading-relaxed">
                        {driveInspectResult.error}
                      </p>
                    )}
                    {driveInspectResult.files && driveInspectResult.files.length > 0 && (
                      <>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {driveInspectResult.files.map((f) => (
                            <label
                              key={f.id}
                              className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-[var(--surface)]"
                            >
                              <span className="flex items-center gap-2 truncate">
                                <input
                                  type="checkbox"
                                  checked={selectedDriveIds.includes(f.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedDriveIds([...selectedDriveIds, f.id]);
                                    } else {
                                      setSelectedDriveIds(
                                        selectedDriveIds.filter((id) => id !== f.id)
                                      );
                                    }
                                  }}
                                  className="accent-[#B6F36B]"
                                />
                                <span className="truncate">{f.name}</span>
                              </span>
                              <span className="font-mono-tech text-[10px] text-[var(--text-secondary)]">
                                {Math.round(f.sizeBytes / 1024)} KB
                              </span>
                            </label>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={driveTargetCategory}
                            onChange={(e) =>
                              setDriveTargetCategory(e.target.value as MediaAsset["category"])
                            }
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                          >
                            <option value="hero">Hero</option>
                            <option value="about">About</option>
                            <option value="project">Projects</option>
                            <option value="internship">Internships</option>
                            <option value="certification">Certifications</option>
                            <option value="achievement">Achievements</option>
                          </select>
                          <button
                            type="button"
                            onClick={handleImportDrive}
                            disabled={driveBusy || !selectedDriveIds.length}
                            className="rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-4 py-1.5 text-xs font-semibold"
                          >
                            Import Selected into Storage
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Media Library Grid */}
            <div className="card-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold">
                  Media Library ({store.mediaLibrary.length} items)
                </h2>
                <span className="text-xs text-[var(--text-secondary)]">
                  Upload or import assets here, then assign them to any section.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {store.mediaLibrary.map((asset) => {
                  const isPdf = asset.mimeType === "application/pdf";
                  return (
                    <div
                      key={asset.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden flex flex-col"
                    >
                      <div className="h-40 bg-black/30 flex items-center justify-center overflow-hidden border-b border-[var(--border)]">
                        {isPdf ? (
                          <div className="flex flex-col items-center gap-2 text-[var(--blue)]">
                            <FileText className="w-10 h-10" />
                            <span className="font-mono-tech text-xs">PDF DOCUMENT</span>
                          </div>
                        ) : (
                          <img
                            src={asset.url}
                            alt={asset.alt}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-sm font-semibold truncate">{asset.fileName}</p>
                          <p className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                            {asset.category} · {Math.round(asset.sizeBytes / 1024)} KB ·{" "}
                            {asset.source}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {!isPdf ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleAssignAsset(asset, "hero")}
                                className="rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] hover:border-[var(--accent)]"
                              >
                                Set Hero
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAssignAsset(asset, "about")}
                                className="rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] hover:border-[var(--accent)]"
                              >
                                Set About
                              </button>
                              <button
                                type="button"
                                onClick={() => setCropAsset(asset)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] hover:border-[var(--blue)]"
                              >
                                <Crop className="w-3 h-3" /> Crop
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAssignAsset(asset, "resume")}
                              className="rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--accent)] hover:border-[var(--accent)]"
                            >
                              Set Active Resume
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset)}
                            className="ml-auto p-1 rounded-lg border border-[var(--border)] text-red-400 hover:border-red-400"
                            title="Delete asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RESPONSIVE PREVIEW & VERSION HISTORY */}
        {activeTab === "preview" && (
          <div className="space-y-6">
            <div className="card-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-semibold">
                    Responsive Draft Preview
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Click Save Draft first, then inspect how your draft looks across screen sizes
                    before publishing.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("desktop")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs border ${
                      previewViewport === "desktop"
                        ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("tablet")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs border ${
                      previewViewport === "tablet"
                        ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" /> Tablet
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport("mobile")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs border ${
                      previewViewport === "mobile"
                        ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewKey((k) => k + 1)}
                    className="p-2 rounded-lg border border-[var(--border)]"
                    title="Reload preview"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="w-full overflow-x-auto bg-[var(--bg)] rounded-xl border border-[var(--border)] p-4 flex justify-center">
                <iframe
                  key={previewKey}
                  src="/?preview=draft"
                  title="Draft Portfolio Preview"
                  style={{
                    width:
                      previewViewport === "desktop"
                        ? "100%"
                        : previewViewport === "tablet"
                          ? "768px"
                          : "375px",
                  }}
                  className="h-[640px] rounded-xl border border-[var(--border)] bg-[var(--bg)] transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 card-surface p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Version History</h2>
                <div className="space-y-2.5">
                  {store.versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{ver.label}</p>
                        <p className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                          {new Date(ver.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestoreVersion(ver.id, ver.label)}
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-mono-tech text-[var(--accent)] hover:border-[var(--accent)]"
                      >
                        Restore Version
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 card-surface p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Backup & Restore</h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Download a complete JSON snapshot of your published portfolio, draft, versions,
                  and media metadata, or restore from a saved backup file.
                </p>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] py-2.5 text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  Export Full Portfolio Backup (.json)
                </button>
                <label className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 text-xs font-medium cursor-pointer hover:border-[var(--blue)]">
                  <Upload className="w-4 h-4 text-[var(--blue)]" />
                  Restore from Backup JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => handleImportBackup(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: INBOX & SECURITY */}
        {activeTab === "inbox" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 card-surface p-6 space-y-4">
              <h2 className="font-heading text-lg font-semibold">
                Contact Inbox ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
                  No contact messages received yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        m.read
                          ? "border-[var(--border)] bg-[var(--bg)]"
                          : "border-[var(--accent)]/60 bg-[var(--accent-soft)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm">{m.subject}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {m.name} &lt;{m.email}&gt; ·{" "}
                            {new Date(m.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch("/api/contact", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: m.id, read: !m.read }),
                              });
                              const data = (await res.json()) as { messages?: ContactMessage[] };
                              if (data.messages) setMessages(data.messages);
                            }}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-mono-tech"
                          >
                            {m.read ? "Mark Unread" : "Mark Read"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm("Delete this message?")) return;
                              const res = await fetch(
                                `/api/contact?id=${encodeURIComponent(m.id)}`,
                                { method: "DELETE" }
                              );
                              const data = (await res.json()) as { messages?: ContactMessage[] };
                              if (data.messages) setMessages(data.messages);
                            }}
                            className="p-1.5 rounded-lg border border-[var(--border)] text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleChangePassword} className="card-surface p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[var(--accent)]" />
                  <h2 className="font-heading text-lg font-semibold">Change Admin Password</h2>
                </div>
                <Field
                  label="Current Password"
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(v) => setPwForm({ ...pwForm, currentPassword: v })}
                />
                <Field
                  label="New Password (min 8 characters)"
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(v) => setPwForm({ ...pwForm, newPassword: v })}
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] py-2.5 text-xs font-semibold"
                >
                  Update Password
                </button>
              </form>

              <div className="card-surface p-6 space-y-3">
                <h2 className="font-heading text-base font-semibold">Session Security</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Invalidate every active admin cookie across all browsers and devices.
                </p>
                <button
                  type="button"
                  onClick={() => handleLogout(true)}
                  className="w-full rounded-xl border border-red-500/40 text-red-400 py-2 text-xs font-semibold hover:bg-red-500/10 transition"
                >
                  Sign Out of All Devices
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <ImageCropModal
        asset={cropAsset}
        onClose={() => setCropAsset(null)}
        onCropped={(nextMedia) => {
          setStore((s) => ({ ...s, mediaLibrary: nextMedia }));
          notify("ok", "Cropped image saved to Media Library.");
        }}
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-mono-tech text-[var(--text-secondary)] uppercase">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
      />
    </div>
  );
}
