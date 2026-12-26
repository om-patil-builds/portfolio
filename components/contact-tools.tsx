"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { inquiryTopics, inquiryLimits, validateInquiry } from "@/lib/contact";
import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";

type FieldName = "name" | "email" | "body" | "topic";
type FieldErrors = Partial<Record<FieldName, string>>;

function MobileTopicSelect({
  value,
  onChange,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (topic: string) => void;
  disabled: boolean;
  invalid: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;
  const listId = "inquiry-topic-options";

  useEffect(() => {
    if (!open) return;
    const breakpoint = matchMedia("(max-width: 768px)");
    const close = () => setActive(null);
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", dismissOutside);
    breakpoint.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      breakpoint.removeEventListener("change", close);
    };
  }, [open]);

  function choose(index: number) {
    onChange(inquiryTopics[index]);
    setActive(null);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const selected = inquiryTopics.indexOf(value);
    const last = inquiryTopics.length - 1;
    switch (event.key) {
      case "ArrowDown":
        setActive(active === null ? selected : Math.min(active + 1, last));
        break;
      case "ArrowUp":
        setActive(active === null ? selected : Math.max(active - 1, 0));
        break;
      case "Home":
        setActive(0);
        break;
      case "End":
        setActive(last);
        break;
      case "Escape":
        if (!open) return;
        setActive(null);
        break;
      case "Enter":
      case " ":
        if (active === null) setActive(selected);
        else choose(active);
        break;
      case "Tab":
        if (active !== null) choose(active);
        return;
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey) return;
        const match = inquiryTopics.findIndex(topic => topic.toLowerCase().startsWith(event.key.toLowerCase()));
        if (match === -1) return;
        if (open) setActive(match);
        else choose(match);
      }
    }
    event.preventDefault();
  }

  return (
    <div ref={root} className="topic-dropdown">
      <button
        ref={trigger}
        type="button"
        className="topic-trigger"
        role="combobox"
        aria-labelledby="inquiry-topic-label"
        aria-controls={listId}
        aria-expanded={open}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => {
          trigger.current?.focus({ preventScroll: true });
          setActive(open ? null : inquiryTopics.indexOf(value));
        }}
        onBlur={() => setActive(null)}
        onKeyDown={handleKey}
      >
        <span>
          <span className="topic-caption" id="inquiry-topic-label">Inquiry topic</span>
          <span>{value}</span>
        </span>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6" /></svg>
      </button>
      <ul id={listId} role="listbox" aria-labelledby="inquiry-topic-label" hidden={!open}>
        {inquiryTopics.map((topic, index) => (
          <li
            key={topic}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={topic === value}
            data-active={index === active || undefined}
            onMouseDown={event => event.preventDefault()}
            onClick={() => choose(index)}
          >
            {topic}
            {topic === value && <span aria-hidden="true">✓</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function fallbackCopyText(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const copied = status === "Email copied";
  const failed = status === "Select the address to copy it";

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        setStatus("Email copied");
        return;
      }
      if (fallbackCopyText(email)) {
        setStatus("Email copied");
        return;
      }
      setStatus("Select the address to copy it");
    } catch {
      setStatus(fallbackCopyText(email) ? "Email copied" : "Select the address to copy it");
    }
  }

  return (
    <button
      type="button"
      className="copy-email"
      data-copied={copied ? "true" : undefined}
      data-copy-error={failed ? "true" : undefined}
      aria-label={copied ? "Email address copied" : "Copy email address"}
      title={copied ? "Copied to clipboard" : "Copy email address"}
      onClick={copy}
    >
      <span className="copy-email-icon" aria-hidden="true">
        {copied ? (
          <svg className="copy-check-svg" viewBox="0 0 20 20" fill="none">
            <path d="m4.5 10.5 3.6 3.6L15.8 6.4" pathLength="1" />
          </svg>
        ) : (
          <svg className="copy-doc-svg" viewBox="0 0 20 20" fill="none">
            <rect x="7" y="7" width="9.5" height="9.5" rx="2" />
            <path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          </svg>
        )}
      </span>
      <span className="copy-email-text" aria-hidden="true">
        <span className="copy-email-label copy-email-label--idle">Copy</span>
        <span className="copy-email-label copy-email-label--done">
          {failed ? "Select" : "Copied"}
        </span>
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {status}
      </span>
    </button>
  );
}

type Submission = {
  state: "idle" | "sending" | "success" | "error";
  message: string;
  field?: string;
};

const idle: Submission = {
  state: "idle",
  message: "Direct to my inbox · Usually replies within 24h",
};

function validateFieldValue(
  field: "name" | "email" | "body",
  value: unknown,
  topic: string,
): string | undefined {
  const result = validateInquiry({
    name: field === "name" ? value : "Valid Name",
    email: field === "email" ? value : "valid@example.com",
    body: field === "body" ? value : "Valid message",
    topic,
  });
  return "error" in result && result.field === field ? result.error : undefined;
}

export function Inquiry() {
  const [topic, setTopic] = useState(inquiryTopics[0]);
  const [status, setStatus] = useState<Submission>(idle);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [justSent, setJustSent] = useState(false);

  const pending = useRef(false);
  const submittedOnce = useRef(false);
  const sentTimer = useRef<number | null>(null);
  const focusedFieldCleanup = useRef<(() => void) | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const sending = status.state === "sending";

  useEffect(() => {
    return () => {
      focusedFieldCleanup.current?.();
      if (sentTimer.current) window.clearTimeout(sentTimer.current);
    };
  }, []);

  const syncIndicator = useCallback(() => {
    const track = trackRef.current;
    const index = inquiryTopics.indexOf(topic);
    const activeButton = segmentRefs.current[index];
    if (!track || !activeButton) return;

    track.style.setProperty("--pill-x", `${activeButton.offsetLeft}px`);
    track.style.setProperty("--pill-y", `${activeButton.offsetTop}px`);
    track.style.setProperty("--pill-w", `${activeButton.offsetWidth}px`);
    track.style.setProperty("--pill-h", `${activeButton.offsetHeight}px`);
    track.setAttribute("data-indicator-ready", "true");
  }, [topic]);

  useLayoutEffect(() => {
    syncIndicator();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      syncIndicator();
    });
    observer.observe(track);
    segmentRefs.current.forEach(btn => {
      if (btn) observer.observe(btn);
    });
    return () => observer.disconnect();
  }, [syncIndicator]);

  function clearJustSent() {
    if (sentTimer.current) {
      window.clearTimeout(sentTimer.current);
      sentTimer.current = null;
    }
    setJustSent(false);
  }

  function errorProps(name: "name" | "email" | "body") {
    const hasError = Boolean(fieldErrors[name]);
    return hasError
      ? { "aria-invalid": true as const, "aria-describedby": `inquiry-${name}-error` }
      : {};
  }

  function handleFieldFocus(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.currentTarget;
    if (!matchMedia("(max-width: 768px), (pointer: coarse)").matches) return;

    const viewport = window.visualViewport;
    const ensureVisible = () => {
      if (document.activeElement !== field) return;
      const top = viewport?.offsetTop ?? 0;
      const headerBottom = document.querySelector(".header")?.getBoundingClientRect().bottom ?? 0;
      const topSafe = Math.max(top, headerBottom) + 12;
      const bottomSafe = top + (viewport?.height ?? innerHeight) - 12;
      const rect = field.getBoundingClientRect();
      if (rect.top < topSafe || rect.height > bottomSafe - topSafe) {
        window.scrollBy({ top: rect.top - topSafe, behavior: "instant" });
      } else if (rect.bottom > bottomSafe) {
        window.scrollBy({ top: rect.bottom - bottomSafe, behavior: "instant" });
      }
    };

    const frame = requestAnimationFrame(ensureVisible);
    viewport?.addEventListener("resize", ensureVisible);
    focusedFieldCleanup.current = () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", ensureVisible);
      focusedFieldCleanup.current = null;
    };
  }

  function handleFieldBlur(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    focusedFieldCleanup.current?.();
    const { name, value } = event.currentTarget;
    if (name !== "name" && name !== "email" && name !== "body") return;
    if (!submittedOnce.current && !fieldErrors[name] && !value.trim()) return;

    const error = validateFieldValue(name, value, topic);
    setFieldErrors(prev => {
      if (prev[name] === error) return prev;
      const next = { ...prev };
      if (error) next[name] = error;
      else delete next[name];
      return next;
    });
  }

  function selectTopic(nextTopic: string) {
    clearJustSent();
    setTopic(nextTopic);
    if (fieldErrors.topic) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next.topic;
        return next;
      });
    }
    if (status.state !== "idle" && !Object.keys(fieldErrors).length) {
      setStatus(idle);
    }
  }

  function handleSegmentKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (sending) return;
    const currentIndex = inquiryTopics.indexOf(topic);
    let nextIndex = -1;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % inquiryTopics.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + inquiryTopics.length) % inquiryTopics.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = inquiryTopics.length - 1;
    }

    if (nextIndex === -1) return;
    event.preventDefault();
    selectTopic(inquiryTopics[nextIndex]);
    segmentRefs.current[nextIndex]?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    clearJustSent();
    submittedOnce.current = true;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const result = validateInquiry(fields);

    if ("error" in result) {
      const nextErrors: FieldErrors = {};
      for (const key of ["name", "email", "body"] as const) {
        const msg = validateFieldValue(key, fields[key], String(fields.topic ?? topic));
        if (msg) nextErrors[key] = msg;
      }
      if (result.field === "topic") {
        nextErrors.topic = result.error;
      }
      setFieldErrors(nextErrors);
      setStatus({ state: "error", field: result.field, message: result.error });

      const target = form.elements.namedItem(result.field);
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        target.focus();
      }
      return;
    }

    setFieldErrors({});
    pending.current = true;
    setStatus({ state: "sending", message: "Sending your message…" });

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(25000),
      });
      const receipt = await response.json();
      if (!response.ok || receipt.ok !== true) {
        setStatus({
          state: "error",
          message:
            typeof receipt.message === "string"
              ? receipt.message
              : "Couldn’t send. Please try again later.",
        });
        return;
      }
      form.reset();
      submittedOnce.current = false;
      setFieldErrors({});
      setTopic(inquiryTopics[0]);
      setStatus({
        state: "success",
        message: "Message sent. Thank you! I’ll get back to you shortly.",
      });
      setJustSent(true);
      sentTimer.current = window.setTimeout(() => setJustSent(false), 3200);
    } catch {
      setStatus({
        state: "error",
        message: "Delivery unconfirmed. Check your connection and try again.",
      });
    } finally {
      pending.current = false;
    }
  }

  return (
    <form
      className="inquiry inset"
      action="/api/contact"
      method="post"
      noValidate
      data-state={status.state}
      onSubmit={submit}
      onInput={event => {
        clearJustSent();
        const field = event.target;
        if (
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement
        ) {
          const name = field.name as FieldName;
          if (name === "name" || name === "email" || name === "body") {
            field.setCustomValidity("");
            if (fieldErrors[name]) {
              const nextError = validateFieldValue(name, field.value, topic);
              setFieldErrors(prev => {
                const next = { ...prev };
                if (nextError) next[name] = nextError;
                else delete next[name];
                return next;
              });
            }
          }
        }
        if (!pending.current && status.state !== "idle") {
          setStatus(idle);
        }
      }}
    >
      <div className="inquiry-head">
        <h3 className="inquiry-title">Quick inquiry</h3>
        <span className="inquiry-eyebrow mono">Select a topic</span>
      </div>

      <input type="hidden" name="topic" value={topic} />
      <MobileTopicSelect
        value={topic}
        onChange={selectTopic}
        disabled={sending}
        invalid={Boolean(fieldErrors.topic)}
      />
      <div
        ref={trackRef}
        className="segmented-control"
        id="topics"
        role="radiogroup"
        aria-label="Inquiry category"
        aria-invalid={fieldErrors.topic ? true : undefined}
        onKeyDown={handleSegmentKeyDown}
      >
        <span className="segmented-indicator" aria-hidden="true" />
        {inquiryTopics.map((item, index) => {
          const selected = item === topic;
          return (
            <button
              key={item}
              ref={el => {
                segmentRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              className="segmented-option"
              aria-checked={selected}
              data-active={selected ? "true" : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={sending}
              onClick={() => selectTopic(item)}
            >
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      <div className="fields">
        <div className="field-group">
          <div className="floating-field" data-invalid={fieldErrors.name ? "true" : undefined}>
            <input
              id="inquiry-name"
              name="name"
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              placeholder="Your full name"
              maxLength={inquiryLimits.name}
              required
              readOnly={sending}
              onFocus={handleFieldFocus}
              onBlur={handleFieldBlur}
              {...errorProps("name")}
            />
            <label htmlFor="inquiry-name" className="floating-label">
              Your name
            </label>
            <span className="field-underline" aria-hidden="true" />
          </div>
          {fieldErrors.name && (
            <p id="inquiry-name-error" className="field-error" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div className="field-group">
          <div className="floating-field" data-invalid={fieldErrors.email ? "true" : undefined}>
            <input
              id="inquiry-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="you@example.com"
              maxLength={inquiryLimits.email}
              required
              readOnly={sending}
              onFocus={handleFieldFocus}
              onBlur={handleFieldBlur}
              {...errorProps("email")}
            />
            <label htmlFor="inquiry-email" className="floating-label">
              Email address
            </label>
            <span className="field-underline" aria-hidden="true" />
          </div>
          {fieldErrors.email && (
            <p id="inquiry-email-error" className="field-error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <input type="hidden" name="formCheck" value="" />

      <div className="field-group field-message">
        <div
          className="floating-field floating-field--textarea"
          data-invalid={fieldErrors.body ? "true" : undefined}
        >
          <textarea
            id="inquiry-body"
            name="body"
            rows={3}
            placeholder="Share your goals, timeline, or role details…"
            maxLength={inquiryLimits.body}
            required
            readOnly={sending}
            onFocus={handleFieldFocus}
            onBlur={handleFieldBlur}
            {...errorProps("body")}
          />
          <label htmlFor="inquiry-body" className="floating-label">
            Project brief or role details
          </label>
          <span className="field-underline" aria-hidden="true" />
        </div>
        {fieldErrors.body && (
          <p id="inquiry-body-error" className="field-error" role="alert">
            {fieldErrors.body}
          </p>
        )}
      </div>

      <div className="actions">
        <button
          className="button primary"
          type="submit"
          data-magnetic
          data-sent={justSent || undefined}
          disabled={sending}
          aria-busy={sending}
        >
          <MagneticInner>
            <span>{sending ? "Sending…" : justSent ? "Message sent" : "Send message"}</span>
            {sending ? (
              <span className="send-spinner" aria-hidden="true" />
            ) : justSent ? (
              <svg className="icon sent-check" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m4 12.5 5.2 5.2L20 6.5" pathLength="1" />
              </svg>
            ) : (
              <Arrow />
            )}
          </MagneticInner>
        </button>

        <small id="inquiry-status" role="status" aria-atomic="true" data-state={status.state}>
          {status.state === "sending" && <span className="status-pulse" aria-hidden="true" />}
          {status.state === "success" && (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m3 10 4.5 4.5L17 5" pathLength="1" />
            </svg>
          )}
          {status.state === "error" && (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              <path d="M10 6.5v4.2M10 13.5h.01" />
            </svg>
          )}
          <span>{status.message}</span>
        </small>
      </div>
    </form>
  );
}
