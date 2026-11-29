import type { PortfolioProject } from "@/types/project";
import { ProjectPoster } from "./ProjectMedia";
import { SurgeFilm } from "./SurgeFilm";
import styles from "./Showcase.module.css";

export function ChapterShowcase({ project }: { project: PortfolioProject }) {
  if (project.slug === "acm") {
    return (
      <div className={styles.acm}>
        <img className={styles.cloud} src="/media/projects/acm/cloud.webp" width="320" height="130" loading="lazy" alt="" />
        <div className={styles.acmDesktop}><ProjectPoster project={project} sizes="(max-width: 700px) 76vw, 64vw" /></div>
        {project.mobilePoster && <img className={styles.acmPhone} src={project.mobilePoster.src}
          width={project.mobilePoster.width} height={project.mobilePoster.height}
          loading="lazy" alt={project.mobilePoster.alt} />}
        <img className={styles.quest} src="/media/projects/acm/parchment.webp" width="256" height="171" loading="lazy" alt="" />
        <p className={styles.acmStat}><strong>30+</strong> student developers led</p>
      </div>
    );
  }
  if (project.slug === "surge") {
    return (
      <div className={styles.surge}>
        <SurgeFilm />
        <div className={styles.surgeNumbers} data-reveal-group>
          <p className={styles.registrations}><strong data-reveal data-reveal-line>1,801</strong> participant registrations</p>
          <p className={styles.reach}>350+ teams <span>·</span> Approximately 134 universities</p>
        </div>
        <div className={styles.surgeScreen} data-media-drift><ProjectPoster project={project} sizes="(max-width: 700px) 83vw, 40vw" /></div>
      </div>
    );
  }
  return (
    <div className={styles.adobe}>
      <div className={styles.stage} data-media-drift><ProjectPoster project={project} sizes="(max-width: 800px) 92vw, 58vw" /></div>
      <div className={styles.audit}>
        <p className={styles.firstPlace}>First place</p>
        <p className={styles.awardName}>Adobe India Hackathon 2026</p>
        <ol className={styles.pipeline} aria-label="Example audit workflow">
          <li><span>Snapshot</span><code>python.org/about/</code></li>
          <li><span>Finding</span><strong>A link has no accessible name.</strong></li>
          <li><span>Repair</span><strong>Give the link a descriptive label.</strong></li>
        </ol>
      </div>
    </div>
  );
}
