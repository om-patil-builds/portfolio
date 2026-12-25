"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { inquiryTopics, inquiryLimits, validateInquiry } from "@/lib/contact";
import { MagneticInner } from "./home-pointer-effects";
import { Arrow } from "./mark";

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (status !== "Email copied") return;
    const timer = window.setTimeout(() => setStatus(""), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the address to copy it");
    }
  }
  return (
    <button
      className="copy-email"
      data-copied={status === "Email copied"}
      aria-label="Copy email address"
      onClick={copy}
    >
      <span className="symbol" aria-hidden="true">
        {status === "Email copied" ? "check" : "content_copy"}
      </span>
      <span role="status">{status}</span>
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
  const [status, setStatus] = useState(idle);
  const pending = useRef(false);
  const sending = status.state === "sending";

  function errorProps(name: string) {
    return status.field === name
      ? { "aria-invalid": true, "aria-describedby": "inquiry-status" }
      : {};
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const result = validateInquiry(fields);
    if ("error" in result) {
      const field = form.elements.namedItem(result.field);
      if (
        (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
        field.willValidate
      ) {
        field.setCustomValidity(result.error);
        field.reportValidity();
        return;
      }
      setStatus({ state: "error", message: result.error });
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
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          field.setCustomValidity("");
          if (status.field && status.field !== field.name) return;
        }
        if (!pending.current) setStatus(idle);
      }}
    >
      <h3 className="mono">Quick inquiry</h3>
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
              setTopic(item);
              if (!status.field) setStatus(idle);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="fields">
        <label>
          Your name
          <span className="field-control">
            <input
              id="inquiry-name"
              name="name"
              autoComplete="name"
              maxLength={inquiryLimits.name}
              required
              readOnly={sending}
              {...errorProps("name")}
            />
          </span>
        </label>
        <label>
          Email address
          <span className="field-control">
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={inquiryLimits.email}
              required
              readOnly={sending}
              {...errorProps("email")}
            />
          </span>
        </label>
      </div>
      <input type="hidden" name="formCheck" value="" />
      <label>
        Project brief or role details
        <span className="field-control">
          <textarea
            name="body"
            rows={4}
            placeholder="What would you like to build or discuss?"
            maxLength={inquiryLimits.body}
            required
            readOnly={sending}
            {...errorProps("body")}
          />
        </span>
      </label>
      <div className="actions">
        <button
          className="button primary"
          type="submit"
          data-magnetic
          disabled={sending}
          aria-busy={sending}
        >
          <MagneticInner>
            Send Message <Arrow />
          </MagneticInner>
        </button>
        <small id="inquiry-status" role="status" aria-atomic="true" data-state={status.state}>
          {status.state === "success" && (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m3 10 4.5 4.5L17 5" pathLength="1" />
            </svg>
          )}
          {status.message}
        </small>
      </div>
    </form>
  );
}
