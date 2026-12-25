"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { inquiryTopics, inquiryLimits, validateInquiry } from "@/lib/contact";
import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";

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
      data-copied={copied}
      aria-label={copied ? "Email address copied" : "Copy email address"}
      title={copied ? "Email copied" : "Copy email address"}
      onClick={copy}
    >
      <span className="symbol" aria-hidden="true">
        {copied ? "check" : "content_copy"}
      </span>
      <span className="copy-feedback" role="status" aria-live="polite">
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
const idle: Submission = { state: "idle", message: "Direct to my inbox" };

export function Inquiry() {
  const [topic, setTopic] = useState(inquiryTopics[0]);
  const [status, setStatus] = useState<Submission>(idle);
  const [justSent, setJustSent] = useState(false);
  const pending = useRef(false);
  const sentTimer = useRef<number | null>(null);
  const sending = status.state === "sending";

  useEffect(() => {
    return () => {
      if (sentTimer.current) window.clearTimeout(sentTimer.current);
    };
  }, []);

  function clearJustSent() {
    if (sentTimer.current) {
      window.clearTimeout(sentTimer.current);
      sentTimer.current = null;
    }
    setJustSent(false);
  }

  function errorProps(name: string) {
    return status.field === name
      ? { "aria-invalid": true as const, "aria-describedby": "inquiry-status" }
      : {};
  }

  function handleFieldFocus(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.currentTarget;
    if (typeof window === "undefined") return;
    const isNarrow = window.innerWidth <= 768 || window.matchMedia("(pointer: coarse)").matches;
    if (!isNarrow) return;

    const ensureVisible = () => {
      const vv = window.visualViewport;
      const visibleHeight = vv ? vv.height : window.innerHeight;
      const navHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 64;
      const rect = field.getBoundingClientRect();
      const topSafe = navHeight + 36;
      const bottomSafe = visibleHeight - 20;
      if (rect.top < topSafe || rect.bottom > bottomSafe) {
        field.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    };

    window.setTimeout(ensureVisible, 160);
    window.visualViewport?.addEventListener("resize", ensureVisible, { once: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    clearJustSent();

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const result = validateInquiry(fields);
    if ("error" in result) {
      setStatus({ state: "error", field: result.field, message: result.error });
      const field = form.elements.namedItem(result.field);
      if (
        (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
        field.willValidate
      ) {
        field.setCustomValidity(result.error);
        field.focus();
        field.reportValidity();
      }
      return;
    }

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
      setTopic(inquiryTopics[0]);
      setStatus({ state: "success", message: "Message sent. Thank you!" });
      setJustSent(true);
      sentTimer.current = window.setTimeout(() => setJustSent(false), 3200);
    } catch {
      setStatus({
        state: "error",
        message: "Delivery unconfirmed. Check your connection.",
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
      data-state={status.state}
      onSubmit={submit}
      onInvalid={event => {
        const field = event.target;
        if (
          (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
          field === event.currentTarget.querySelector(":invalid")
        ) {
          setStatus({ state: "error", field: field.name, message: field.validationMessage });
        }
      }}
      onInput={event => {
        clearJustSent();
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          field.setCustomValidity("");
          if (status.field && status.field !== field.name) return;
        }
        if (!pending.current) setStatus(idle);
      }}
    >
      <div className="inquiry-head">
        <h3 className="mono">Quick inquiry</h3>
      </div>
      <input type="hidden" name="topic" value={topic} />
      <div className="tabs" id="topics" role="group" aria-label="Inquiry topic">
        {inquiryTopics.map(item => (
          <button
            key={item}
            type="button"
            className="chip"
            aria-pressed={item === topic}
            disabled={sending}
            onClick={() => {
              clearJustSent();
              setTopic(item);
              if (!status.field) setStatus(idle);
            }}
          >
            <span className="topic-dot" aria-hidden="true" />
            <span>{item}</span>
          </button>
        ))}
      </div>
      <div className="fields">
        <label htmlFor="inquiry-name">
          <span className="field-label">Your name</span>
          <span className="field-control">
            <input
              id="inquiry-name"
              name="name"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              placeholder="Your full name"
              maxLength={inquiryLimits.name}
              required
              readOnly={sending}
              onFocus={handleFieldFocus}
              {...errorProps("name")}
            />
          </span>
        </label>
        <label htmlFor="inquiry-email">
          <span className="field-label">Email address</span>
          <span className="field-control">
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
              {...errorProps("email")}
            />
          </span>
        </label>
      </div>
      <input type="hidden" name="formCheck" value="" />
      <label htmlFor="inquiry-body" className="field-message">
        <span className="field-label">Project brief or role details</span>
        <span className="field-control">
          <textarea
            id="inquiry-body"
            name="body"
            rows={4}
            placeholder="What would you like to build or discuss?"
            maxLength={inquiryLimits.body}
            required
            readOnly={sending}
            onFocus={handleFieldFocus}
            {...errorProps("body")}
          />
        </span>
      </label>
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
            <span>{sending ? "Sending…" : justSent ? "Message Sent" : "Send Message"}</span>
            {justSent ? (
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
