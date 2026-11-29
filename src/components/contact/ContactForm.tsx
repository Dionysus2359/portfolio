"use client";
import { useRef, useState, type FormEvent } from "react";
import { profile } from "@/content/profile";
import { submitEnquiry, submissionUrl } from "@/lib/contact";
import { Arrow } from "@/components/layout/Icons";
import styles from "./Contact.module.css";

const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`;
type Status = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [copyFeedback, setCopyFeedback] = useState("");
  const locked = useRef(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyFeedback("Email address copied.");
    } catch {
      setCopyFeedback("Select and copy the email address above.");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked.current || !accessKey) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.has("botcheck")) return;

    const name = form.elements.namedItem("name") as HTMLInputElement;
    const message = form.elements.namedItem("message") as HTMLTextAreaElement;
    name.setCustomValidity(name.value.trim() ? "" : "Please enter your name.");
    message.setCustomValidity(message.value.trim().length >= 10 ? "" : "Please describe your project in at least 10 characters.");
    if (!form.reportValidity()) return;

    locked.current = true;
    setStatus("sending");
    setFeedback("Sending your enquiry…");
    try {
      await submitEnquiry(data);
      form.reset();
      setStatus("success");
      setFeedback("Thank you. Your enquiry was submitted. I’ll reply by email.");
    } catch (error) {
      locked.current = false;
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Submission failed. Please try again or email me directly.");
    }
  };

  return (
    <form
      action={submissionUrl}
      method="post"
      onSubmit={submit}
      className={styles.form}
      onInput={(event) => {
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity("");
      }}
    >
      <input type="hidden" name="access_key" value={accessKey ?? ""} />
      <input type="hidden" name="subject" value="New portfolio enquiry" />
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <fieldset className={styles.fields} disabled={status === "sending" || status === "success"}>
        <legend className="sr-only">Your project enquiry</legend>
        <div className={styles.formRow}>
          <label>
            Your name <span>*</span>
            <input
              name="name"
              id="enquiry-name"
              autoComplete="name"
              required
              maxLength={100}
              placeholder="What should I call you?"
            />
          </label>
          <label>
            Your email <span>*</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={180}
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label>
          What are you thinking? <span>*</span>
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={3000}
            rows={4}
            placeholder="A little about your idea, your business and what you’d like to make happen."
          />
        </label>
        <div className={styles.formRow}>
          <label>
            Project type <span className={styles.optional}>optional</span>
            <select name="projectType" defaultValue="">
              <option value="">Let’s figure it out</option>
              <option>New website</option>
              <option>Website redesign</option>
              <option>Interactive web experience</option>
              <option>Full-stack web application</option>
              <option>Creative collaboration</option>
            </select>
          </label>
          <label>
            Timeline <span className={styles.optional}>optional</span>
            <select name="timeline" defaultValue="">
              <option value="">Still exploring</option>
              <option>Within a month</option>
              <option>1–3 months</option>
              <option>Flexible</option>
            </select>
          </label>
        </div>
        <label>
          Budget in mind <span className={styles.optional}>optional</span>
          <input
            name="budget"
            maxLength={100}
            placeholder="Your comfortable range, in any currency"
          />
        </label>
      </fieldset>
      <div className={styles.formAction}>
        {status === "success" ? (
          <button type="button" className="button-link" onClick={() => {
            locked.current = false;
            setStatus("idle");
            setFeedback("");
            const name = document.getElementById("enquiry-name");
            requestAnimationFrame(() => name?.focus());
          }}>Start another enquiry <Arrow diagonal /></button>
        ) : (
          <button type="submit" className="button-link" disabled={!accessKey || status === "sending"}>
            {status === "sending" ? "Sending…" : "Send enquiry"} <Arrow diagonal />
          </button>
        )}
        <div className={styles.delivery}>
          <p>{accessKey ? "Your enquiry is delivered through Web3Forms." : "The form is currently offline."}{" "}
            <a href="/privacy/">Privacy details</a>
          </p>
          <details className={styles.emailOptions}>
            <summary>Email me directly</summary>
            <div className={styles.emailPanel}>
              <p className={styles.emailAddress}>{profile.email}</p>
              <div className={styles.emailActions}>
                <a href={gmailComposeUrl} target="_blank" rel="noreferrer">Open in Gmail</a>
                <button type="button" onClick={copyEmail}>Copy email address</button>
              </div>
              <p role="status" className={styles.copyFeedback}>{copyFeedback}</p>
            </div>
          </details>
        </div>
      </div>
      <p role="status" aria-live="polite" className={styles.feedback}>{feedback}</p>
    </form>
  );
}
