"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { navigation, profile, projects, skillGroups } from "@/content/portfolio";

type CommandCategory = "Navigation" | "Projects" | "Skills" | "Actions";

type CommandAction =
  | { type: "nav"; href: string }
  | { type: "route"; href: string }
  | { type: "skill"; skill: string }
  | { type: "theme" }
  | { type: "xray" }
  | { type: "copy-email" }
  | { type: "open-url"; href: string }
  | { type: "download-resume" };

interface CommandItem {
  id: string;
  category: CommandCategory;
  label: string;
  hint: string;
  keywords: string;
  action: CommandAction;
}

function toggleThemeOutsideRender(): string {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const button = document.querySelector<HTMLButtonElement>(".theme-switch");
  if (button) {
    button.click();
  } else {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage restrictions
    }
  }
  return next;
}

const ALL_COMMANDS: CommandItem[] = [
  ...navigation.map(item => ({
    id: `nav-${item.href}`,
    category: "Navigation" as const,
    label: item.label,
    hint: item.description,
    keywords: `section jump ${item.description} ${item.label} ${item.href}`,
    action: { type: "nav" as const, href: item.href },
  })),
  ...projects.map(project => ({
    id: `proj-${project.slug}`,
    category: "Projects" as const,
    label: project.title,
    hint: "Case study ↗",
    keywords: `${project.title} ${project.category} ${project.summary} ${project.technologies.join(" ")} ${project.architecture.map(node => `${node.step} ${node.stack} ${node.detail}`).join(" ")}`,
    action: { type: "route" as const, href: `/work/${project.slug}` },
  })),
  {
    id: "action-theme",
    category: "Actions",
    label: "Toggle Light / Dark theme",
    hint: "Theme",
    keywords: "dark light theme mode appearance",
    action: { type: "theme" },
  },
  {
    id: "action-xray",
    category: "Actions",
    label: "Toggle Architecture X-Ray",
    hint: "Shift+X",
    keywords: "xray architecture blueprint inspect overlay",
    action: { type: "xray" },
  },
  {
    id: "action-copy-email",
    category: "Actions",
    label: `Copy email (${profile.email})`,
    hint: "Clipboard",
    keywords: `copy email contact ${profile.email}`,
    action: { type: "copy-email" },
  },
  {
    id: "action-view-resume",
    category: "Actions",
    label: "View résumé (PDF)",
    hint: "New tab ↗",
    keywords: "resume cv pdf view open",
    action: { type: "open-url", href: profile.resume },
  },
  {
    id: "action-download-resume",
    category: "Actions",
    label: "Download résumé (PDF)",
    hint: "Download ↓",
    keywords: "download resume cv pdf",
    action: { type: "download-resume" },
  },
  ...profile.profiles.map(item => ({
    id: `action-social-${item.label}`,
    category: "Actions" as const,
    label: `Open ${item.label}`,
    hint: "External ↗",
    keywords: `${item.label} profile social link`,
    action: { type: "open-url" as const, href: item.href },
  })),
  ...skillGroups.flatMap(group =>
    group.skills.map(skill => ({
      id: `skill-${skill}`,
      category: "Skills" as const,
      label: skill,
      hint: group.title,
      keywords: `${skill} ${group.title} ecosystem stack`,
      action: { type: "skill" as const, skill },
    })),
  ),
];

export function NavigationMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreFocusTarget = useRef<HTMLElement | null>(null);
  const shouldRestoreFocus = useRef(true);

  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const router = useRouter();
  const pathname = usePathname();

  function closePalette(restoreFocus = true) {
    shouldRestoreFocus.current = restoreFocus;
    searchInput.current?.blur();
    if (dialog.current?.open) {
      dialog.current.close();
    }
  }

  function openPalette() {
    restoreFocusTarget.current = document.activeElement as HTMLElement | null;
    shouldRestoreFocus.current = true;
    setSearch("");
    setActiveIndex(0);
    setFeedback("");
    if (dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
    searchInput.current?.focus();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) closePalette(true);
        else openPalette();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return ALL_COMMANDS.filter(item => item.category !== "Skills");
    }
    // An exact skill name should outrank a project that uses the skill.
    const rank = (item: CommandItem) => {
      const label = item.label.toLowerCase();
      if (label === q) return 0;
      if (label.startsWith(q)) return 1;
      if (label.includes(q)) return 2;
      return item.keywords.toLowerCase().includes(q) ? 3 : 4;
    };
    return ALL_COMMANDS.filter(item => rank(item) < 4).sort((a, b) => rank(a) - rank(b));
  }, [search]);

  const safeActiveIndex = filtered.length ? Math.min(activeIndex, filtered.length - 1) : 0;

  function executeCommand(item: CommandItem) {
    const { action } = item;
    const motionBehavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

    switch (action.type) {
      case "nav":
        closePalette(false);
        if (pathname === "/" && action.href.startsWith("/#")) {
          const section = document.getElementById(action.href.slice(2));
          window.history.pushState(null, "", action.href);
          section?.focus({ preventScroll: true });
          section?.scrollIntoView({ behavior: motionBehavior });
        } else {
          router.push(action.href);
        }
        break;
      case "route":
        closePalette(false);
        router.push(action.href);
        break;
      case "skill":
        closePalette(false);
        if (pathname === "/") {
          window.dispatchEvent(new CustomEvent("portfolio:select-skill", { detail: { skill: action.skill } }));
          const stack = document.getElementById("stack");
          stack?.focus({ preventScroll: true });
          stack?.scrollIntoView({ behavior: motionBehavior });
        } else {
          router.push(`/?skill=${encodeURIComponent(action.skill)}#stack`);
        }
        break;
      case "theme": {
        const next = toggleThemeOutsideRender();
        setFeedback(`Switched to ${next} theme`);
        break;
      }
      case "xray":
        closePalette(false);
        window.dispatchEvent(new CustomEvent("portfolio:toggle-xray"));
        break;
      case "copy-email":
        void navigator.clipboard?.writeText(profile.email).then(
          () => setFeedback("Email copied to clipboard"),
          () => setFeedback(profile.email),
        );
        break;
      case "open-url":
        closePalette(false);
        window.open(action.href, "_blank", "noopener,noreferrer");
        break;
      case "download-resume": {
        closePalette(false);
        const link = document.createElement("a");
        link.href = profile.resume;
        link.download = "OmPatil-Resume.pdf";
        link.click();
        break;
      }
    }
  }

  function onDialogKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (!filtered.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = (safeActiveIndex + 1) % filtered.length;
      setActiveIndex(next);
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = (safeActiveIndex - 1 + filtered.length) % filtered.length;
      setActiveIndex(prev);
      listRef.current?.children[prev]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && document.activeElement === searchInput.current) {
      event.preventDefault();
      const item = filtered[safeActiveIndex];
      if (item) executeCommand(item);
    }
  }

  const dialogElement = (
    <dialog
      ref={dialog}
      className="menu-dialog"
      data-lenis-prevent
      aria-label="Command palette"
      onClose={() => {
        if (shouldRestoreFocus.current) {
          restoreFocusTarget.current?.focus();
        }
      }}
      onClick={event => {
        if (event.target === dialog.current) closePalette(true);
      }}
      onKeyDown={onDialogKeyDown}
    >
      <div className="palette-head">
        <div className="palette-search-row">
          <span className="symbol" aria-hidden="true">terminal</span>
          <label htmlFor="menu-search" className="sr-only">
            Search sections, projects, skills, or actions
          </label>
          <input
            ref={searchInput}
            id="menu-search"
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls="commands"
            aria-activedescendant={filtered.length ? `command-${safeActiveIndex}` : undefined}
            placeholder="Search sections, projects, skills…"
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              setActiveIndex(0);
            }}
          />
        </div>
        <button
          type="button"
          className="chip palette-esc"
          onClick={() => closePalette(true)}
          aria-label="Esc — Close command palette"
        >
          ESC
        </button>
      </div>

      <div id="commands" ref={listRef} className="palette-list" role="listbox" aria-label="Commands">
        {filtered.length === 0 ? (
          <p className="palette-empty" role="option" aria-selected="false" aria-disabled="true">
            No matching sections, projects, or skills.
          </p>
        ) : (
          filtered.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="option"
              id={`command-${index}`}
              tabIndex={-1}
              aria-selected={index === safeActiveIndex}
              className={`palette-item${index === safeActiveIndex ? " is-active" : ""}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => executeCommand(item)}
            >
              <span className="palette-item-main">
                <small className="palette-cat">{item.category}</small>
                <strong>{item.label}</strong>
              </span>
              <span className="palette-hint">{item.hint}</span>
            </button>
          ))
        )}
      </div>

      <div className="palette-foot">
        <span role="status" aria-live="polite" className="palette-status">
          {feedback || `${filtered.length} commands · ↑↓ navigate · ↵ run`}
        </span>
        <span className="palette-shortcut">Shift+X · X-Ray</span>
      </div>
    </dialog>
  );

  return (
    <>
      <button
        type="button"
        className="menu-trigger"
        onClick={openPalette}
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
      >
        <span className="menu-label">Menu</span>
        <kbd>⌘ K</kbd>
        <span className="sr-only">Open command palette</span>
      </button>
      {isClient ? createPortal(dialogElement, document.body) : null}
    </>
  );
}
