import { useState } from "react";
import { Mail, Send, CheckCircle2, AlertTriangle } from "lucide-react";
import { api } from "../../api/client.js";
import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import { Textarea } from "../../components/ui/textarea.jsx";
import { SITE } from "../../config.js";
import { track } from "../../analytics.js";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (website) return;
    if (!name.trim() || !email.trim() || message.trim().length < 10) return;
    setBusy(true);
    setStatus(null);
    try {
      await api.contact({ name, email, message, website });
      setStatus("success");
      track("contact_submit");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch (err) {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-lg font-medium tracking-tight text-zinc-100">Contact us</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Found a bug, have a question, or want to share feedback? Send us a message.
      </p>

      <div className="mt-5 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 text-sm text-zinc-400">
        <Mail size={15} strokeWidth={1.5} className="text-indigo-400" />
        Prefer email? {SITE.email}
      </div>

      {status === "success" && (
        <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-400">
          <CheckCircle2 size={15} strokeWidth={1.5} />
          Thanks — your message has been sent. We&apos;ll get back to you soon.
        </div>
      )}

      {status === "error" && (
        <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
          <AlertTriangle size={15} strokeWidth={1.5} />
          Something went wrong. Please try again in a few minutes.
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300">Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300">Email</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300">Message</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            minLength={10}
            required
          />
        </div>

        <div
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
          aria-hidden="true"
        >
          <label htmlFor="website">Leave this field empty</label>
          <input
            id="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <Button type="submit" variant="primary" className="w-full sm:w-auto" disabled={busy}>
          {busy ? "Sending…" : "Send message"}
          <Send size={16} strokeWidth={1.5} />
        </Button>
      </form>
    </div>
  );
}
