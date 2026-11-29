import { StudioHero } from "@/components/studio/StudioHero";
import { ProjectChapter } from "@/components/work/ProjectChapter";
import { AboutSection } from "@/components/sections/AboutSection";
import { ExperimentsSection } from "@/components/sections/ExperimentsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { siteOrigin } from "@/lib/site-origin";
import styles from "@/components/work/Work.module.css";

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteOrigin}/#person`,
        name: profile.name,
        url: siteOrigin,
        jobTitle: profile.descriptor,
        sameAs: [profile.github, profile.linkedin],
      },
      {
        "@type": "WebSite",
        name: "Om Tiwari",
        url: siteOrigin,
        author: { "@id": `${siteOrigin}/#person` },
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <StudioHero>
        <ProjectChapter project={projects[0]} />
      </StudioHero>
      <section className={styles.work} aria-label="More selected work">
        {projects.slice(1).map((project) => (
          <ProjectChapter key={project.slug} project={project} />
        ))}
      </section>
      <ServicesSection />
      <AboutSection />
      <ExperimentsSection />
      <ContactSection />
    </>
  );
}
