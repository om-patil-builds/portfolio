"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the address to copy it");
    }
  }
  return <button className="copy-email" aria-label="Copy email address" onClick={copy}><span className="symbol" aria-hidden="true">content_copy</span><span role="status">{status}</span></button>;
}

export function Inquiry({ email }: { email: string }) {
  const topics = ["Freelance project", "Development role", "API development"];
  const [topic, setTopic] = useState(topics[0]);
  return <form className="inquiry inset" action={`mailto:${email}`} method="get" onSubmit={event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = `${fields.get("body")}\n\n${fields.get("name")}\n${fields.get("email")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
  }}>
    <p className="label">Quick inquiry</p>
    <div className="actions" role="group" aria-label="Inquiry topic">{topics.map(item =>
      <button key={item} type="button" className="chip" aria-pressed={item === topic} onClick={() => setTopic(item)}>{item}</button>
    )}</div>
    <div className="field-pair"><label>Your name<input name="name" autoComplete="name" required /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required /></label></div>
    <label>Project brief or role details<textarea name="body" rows={3} required /></label>
    <div className="actions"><small>Opens your email app</small><button className="button primary" data-magnetic><span className="magnetic-inner">Create email draft ↗</span></button></div>
  </form>;
}
