import { profile } from "@/content/profile";
import { Arrow } from "@/components/layout/Icons";
import { Photo } from "@/components/work/ProjectMedia";
import styles from "./Sections.module.css";

export function AboutSection() {
  return (
    <section
      id="about"
      className={`${styles.about} ${profile.portrait ? styles.withPortrait : ""}`}
      data-reveal-group
    >
      <div className={styles.aboutLabel}>
        <span className="eyebrow" data-reveal>
          A little about the person
        </span>
        {!profile.portrait && (
          <div className={styles.aboutPoster} aria-hidden="true" data-reveal-group data-seam-reveal>
            <span>Design × code × curiosity</span>
            <p><span data-reveal>Ideas.</span><span data-reveal>Into</span><span data-reveal>interfaces.</span></p>
            <span>Om Tiwari / India</span>
          </div>
        )}
        {profile.portrait && <Photo photo={profile.portrait} portrait />}
      </div>
      <div className={styles.aboutContent}>
        <h2 className="display-mask">
          <span data-reveal data-reveal-line>A curious mind.</span>
          <span data-reveal data-reveal-line>A builder’s instinct.</span>
          <span className="serif" data-reveal data-reveal-line>A thing for the details.</span>
        </h2>
        <div className={styles.aboutCopy}>
          <p data-reveal>
            I’m Om Tiwari, a creative developer at Shiv Nadar University.
            <br />
            I lead web development for our ACM chapter and Surge, our sports festival.
            I’ll be joining Adobe as a Product Intern.
          </p>
          <p data-reveal>
            At Civics Unplugged, I built Fellowship and Academy pages that help
            students find their way into both programs.
          </p>
        </div>
        <div className={styles.aboutLinks}>
          <a className="text-link" href={profile.resume}>View resume (PDF)</a>
          <a className="text-link" href={profile.linkedin}>LinkedIn <Arrow diagonal /></a>
          <a className="text-link" href={profile.civicsUnplugged}>
            Visit Civics Unplugged <Arrow diagonal />
          </a>
          <a className="text-link" href={profile.recommendation}>
            Read the Civics Unplugged recommendation (PDF) <Arrow diagonal />
          </a>
        </div>
        <div className={styles.approach} data-reveal-group>
          <div data-reveal>
            <span>01</span>
            <h3>Find the idea.</h3>
            <p>The audience, the purpose, the thing that makes it yours.</p>
          </div>
          <div data-reveal>
            <span>02</span>
            <h3>Make it feel right.</h3>
            <p>
              Type, space and interaction, with a reason behind each choice.
            </p>
          </div>
          <div data-reveal>
            <span>03</span>
            <h3>Build it properly.</h3>
            <p>Responsive development, careful checks and room to grow.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
