import type { Metadata } from "next";
import { profile } from "@/content/profile";
import styles from "../Document.module.css";
export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How this portfolio handles contact information and local preferences.",
  alternates: { canonical: "/privacy/" },
};
export default function PrivacyPage() {
  return (
    <article className={styles.document} data-arrival>
      <span className="eyebrow muted">Last updated / 29 November 2026</span>
      <h1>
        A little clarity
        <br />
        <span className="serif">on privacy.</span>
      </h1>
      <p>
        This is Om Tiwari’s personal portfolio. It uses Vercel Web Analytics and
        Speed Insights on the production site to understand visits and loading
        performance. It has no advertising trackers or visitor accounts.
      </p>
      <h2>Visits and performance</h2>
      <p>
        Vercel processes page locations, referrers, browser and device information,
        approximate location, and performance measurements for these reports.
        These tools do not use analytics cookies. This site removes query strings
        and URL fragments from the page URLs it reports, and does not send contact
        form contents or track them as custom events. Monitoring is disabled in
        local and preview builds.
      </p>
      <p>
        Read Vercel’s <a href="https://vercel.com/docs/analytics/privacy-policy">Web
        Analytics privacy information</a> and <a href="https://vercel.com/docs/speed-insights/privacy-policy">Speed
        Insights privacy information</a> for details of their processing.
      </p>
      <h2>Contacting me</h2>
      <p>
        When you submit an enquiry, your browser sends your name, email, message
        and any project type, timeline or budget you enter to Web3Forms. It
        processes the submission and forwards it to my inbox. Web3Forms may
        process technical information, including your IP address, for security
        and spam prevention. See the{" "}
        <a href="https://web3forms.com/privacy">Web3Forms privacy policy</a>.
        The portfolio does not save form contents in browser storage. If you use
        the direct email link, your email provider handles your message.
      </p>
      <p>
        When you email me, I use your message and contact details to respond and
        discuss your enquiry. Please avoid sending sensitive information in an
        initial enquiry.
      </p>
      <h2>Local preferences</h2>
      <p>
        If you choose reduced effects, the site saves a single preference in
        your browser’s local storage under “om-effects”. It helps the site
        remember your graphics preference and is not sent to a server. Clearing
        this site’s browser storage removes it. Your operating system’s
        reduced-motion preference is also respected.
      </p>
      <h2>Hosting and external links</h2>
      <p>
        The hosting provider may process standard request information, such as
        an IP address and requested URL, to serve and protect the website. Links
        to GitHub, LinkedIn and project websites take you to services with their
        own privacy practices. Fonts and portfolio media are served from this
        site.
      </p>
      <h2>Questions</h2>
      <p>
        Contact <a href={`mailto:${profile.email}`}>{profile.email}</a> about
        this portfolio or your enquiry.
      </p>
    </article>
  );
}
