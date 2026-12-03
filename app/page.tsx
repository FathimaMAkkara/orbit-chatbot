"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, ChevronDown, Copy, Menu, MessageSquarePlus, Paperclip, Sparkles, WandSparkles } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const starters = [
  { icon: "✳", title: "Explain a complex idea", prompt: "Explain quantum computing in a way a curious 12-year-old would understand." },
  { icon: "⌘", title: "Write something", prompt: "Help me write a warm, thoughtful thank-you note to a mentor." },
  { icon: "◈", title: "Make a plan", prompt: "Help me create a simple, realistic weekly meal plan." },
  { icon: "⟡", title: "Brainstorm ideas", prompt: "Give me five creative names for a neighborhood book club." },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);

  async function sendMessage(raw: string) {
    const content = raw.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not reach the assistant.");
      setMessages([...next, { role: "assistant", content: data.content }]);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); inputRef.current?.focus(); }
  }

  function onSubmit(event: FormEvent) { event.preventDefault(); void sendMessage(input); }
  function reset() { setMessages([]); setError(""); setSidebarOpen(false); inputRef.current?.focus(); }

  return (
    <main className="app-shell">
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row"><div className="brand-mark"><Sparkles size={18} strokeWidth={2.2} /></div><span className="brand-name">orbit<span className="brand-period">.</span></span><span className="brand-caption">AI STUDIO</span></div>
        <button onClick={reset} className="new-chat"><MessageSquarePlus size={17} /><span>New conversation</span><kbd>⌘ K</kbd></button>
        <div className="side-section"><span className="side-label">YOUR SPACE</span><button className="history-link active"><span className="history-dot" />Today<span className="history-count">{messages.length > 0 ? "1" : "0"}</span></button></div>
        <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><WandSparkles size={16} /></div><div><strong>A little more magic</strong><p>Explore what Orbit can do.</p></div><span className="upgrade-arrow">↗</span></div><div className="profile-row"><div className="avatar">Y</div><div className="profile-copy"><strong>Your workspace</strong><span>Personal plan</span></div><ChevronDown size={15} className="profile-chevron" /></div></div>
      </aside>

      <section className="main-panel">
        <header className="topbar"><button className="icon-button menu-toggle" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button><div className="model-select"><span className="model-status" /><span>Orbit Assistant</span><span className="model-version">v1</span><ChevronDown size={14} /></div><div className="topbar-right"><span className="secure-label"><span className="secure-dot" />Private session</span><button className="top-avatar" aria-label="Your account">Y</button></div></header>
        <div className="conversation-scroll">
          {messages.length === 0 ? <div className="welcome-wrap"><div className="welcome-content"><div className="eyebrow"><span className="eyebrow-line" /> YOUR THINKING PARTNER <span className="eyebrow-line" /></div><div className="welcome-orb"><div className="orb-halo" /><div className="orb-core"><Sparkles size={23} /></div><i className="orb-spark spark-one">✳</i><i className="orb-spark spark-two">✧</i></div><h1>Good ideas start<br />with <span>a conversation.</span></h1><p className="welcome-subtitle">Curious about something? Working through an idea?<br className="desktop-break" /> I’m here for all of it.</p><div className="starter-grid">{starters.map((item) => <button key={item.title} className="starter-card" onClick={() => void sendMessage(item.prompt)}><span className="starter-icon">{item.icon}</span><span className="starter-text">{item.title}</span><span className="starter-arrow">↗</span></button>)}</div><p className="welcome-footnote">A fresh perspective is just one question away.</p></div><div className="welcome-decoration decoration-left">✳</div><div className="welcome-decoration decoration-right">✧</div></div> : <div className="messages-list">{messages.map((message, index) => <article key={index} className={`message-row ${message.role}`}><div className={`message-avatar ${message.role === "assistant" ? "assistant-avatar" : "user-avatar"}`}>{message.role === "assistant" ? <Sparkles size={15} /> : "Y"}</div><div className="message-body"><div className="message-author">{message.role === "assistant" ? "Orbit" : "You"}</div><div className="message-content">{message.role === "assistant" ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown> : <p>{message.content}</p>}</div>{message.role === "assistant" && <button className="copy-button" aria-label="Copy response" onClick={() => { void navigator.clipboard.writeText(message.content); setCopied(index); window.setTimeout(() => setCopied(null), 1400); }}>{copied === index ? <Check size={14} /> : <Copy size={14} />}{copied === index ? "Copied" : "Copy"}</button>}</div></article>)}{loading && <article className="message-row assistant"><div className="message-avatar assistant-avatar"><Sparkles size={15} /></div><div className="message-body"><div className="message-author">Orbit</div><div className="typing-indicator"><i /><i /><i /><span>Thinking it through</span></div></div></article>}{error && <div className="error-banner"><span>{error}</span><button onClick={() => void sendMessage(messages.at(-1)?.content ?? "")}>Try again</button></div>}<div ref={bottomRef} /></div>}
        </div>
        <div className="composer-area"><form className="composer" onSubmit={onSubmit}><textarea ref={inputRef} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(input); } }} placeholder="Ask me anything..." aria-label="Message Orbit" /><div className="composer-toolbar"><button type="button" className="attach-button" aria-label="Attachments are coming soon" title="Attachments coming soon"><Paperclip size={17} /></button><div className="composer-hint">Thoughtful answers, one prompt at a time <span>✳</span></div><button type="submit" className="send-button" aria-label="Send message" disabled={!input.trim() || loading}><ArrowUp size={17} /></button></div></form><p className="disclaimer">Orbit can make mistakes. For important decisions, verify the details.</p></div>
      </section>
    </main>
  );
}
