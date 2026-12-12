"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_ERROR = "Something went wrong.";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // True only when the error is about the email itself. A connection or
  // server failure must not mark the field invalid for screen readers.
  const [emailRejected, setEmailRejected] = useState(false);
  const errorId = useId();
  const successRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // On a slow connection the field is on screen before this code has
  // loaded. An email entered in that gap is in the field but not in
  // `email`, so the first submit would reject a valid address and blank
  // the field. Adopt what is already there.
  useEffect(() => {
    const typed = inputRef.current?.value;
    if (typed) setEmail(typed);
  }, []);

  // The form (and the focused button) disappears on success, so move focus
  // to the confirmation; screen readers then read it out. Its classes keep
  // the global :focus-visible ring and 4px radius off, so it looks the same.
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "loading") return;

    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      setErrorMsg("Enter a valid email address.");
      setEmailRejected(true);
      return;
    }

    setStatus("loading");
    setEmailRejected(false);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus("error");
        setErrorMsg(data.error ?? GENERIC_ERROR);
        // The API answers 400 when it rejects what was sent, which from
        // this form is the email.
        setEmailRejected(res.status === 400);
        return;
      }
      setStatus("success");
    } catch {
      // fetch() only rejects when the request never completes (offline, a
      // dropped connection). The error's own text is browser jargon such as
      // "Failed to fetch" or "Load failed", so it is never shown.
      setStatus("error");
      setErrorMsg(GENERIC_ERROR);
    }
  }

  if (status === "success") {
    return (
      <motion.div
        ref={successRef}
        role="status"
        tabIndex={-1}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 rounded-full border border-success/30 bg-success/10 px-6 py-4 text-step-0 font-medium text-success focus:outline-none focus-visible:rounded-full"
      >
        <Check className="h-5 w-5" aria-hidden="true" />
        You&apos;re on the list. We&apos;ll email you.
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-start"
    >
      <div className="flex-1">
        <label htmlFor="waitlist-email" className="sr-only">
          Email address
        </label>
        <input
          ref={inputRef}
          id="waitlist-email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error" && emailRejected}
          aria-describedby={status === "error" ? errorId : undefined}
          className="w-full rounded-full border border-white/20 bg-black/30 px-5 py-3.5 text-step-0 text-ink placeholder:text-muted outline-none focus-visible:border-gold"
        />
        <AnimatePresence>
          {status === "error" && (
            <motion.p
              id={errorId}
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 pl-2 text-step--1 text-danger"
            >
              {errorMsg}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus
          to <body> mid-request, and nothing brings it back on an error.
          handleSubmit ignores repeat submits while loading. */}
      <button
        type="submit"
        aria-disabled={status === "loading"}
        className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-step-0 font-semibold text-ink-dark shadow-[0_12px_32px_-10px_rgba(232,116,47,0.7)] transition hover:bg-accent-strong active:scale-95 aria-disabled:cursor-default aria-disabled:opacity-70 aria-disabled:active:scale-100"
      >
        {status === "loading" && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        Join the waitlist
      </button>
    </form>
  );
}
