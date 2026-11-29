import { ViewTransition, type CSSProperties } from "react";
import type { PortfolioProject, EditorialPhoto } from "@/types/project";
import styles from "./Work.module.css";

function responsiveSources(src: string, widths?: readonly number[]) {
  return widths?.map(width => `${src.replace(/-\d+\.webp$/, `-${width}.webp`)} ${width}w`).join(", ");
}

export function ProjectPoster({ project, priority = false, sizes = "92vw" }: {
  project: PortfolioProject;
  priority?: boolean;
  sizes?: string;
}) {
  const poster = project.poster;
  return (
    <ViewTransition name={`project-${project.slug}-poster`} default="none" share="project-morph">
      <img
        data-project-poster={project.slug}
        src={poster.src}
        srcSet={responsiveSources(poster.src, poster.widths)}
        sizes={sizes}
        alt={poster.alt}
        width={poster.width}
        height={poster.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        data-critical-image={priority ? "" : undefined}
      />
    </ViewTransition>
  );
}

export function ProjectMedia({ project, priority = false }: { project: PortfolioProject; priority?: boolean }) {
  return (
    <div className={styles.mediaDrift} data-media-drift>
      <figure className={`${styles.media} ${styles[project.slug]}`} data-media-reveal
        style={{ "--media-aspect": `${project.poster.width} / ${project.poster.height}` } as CSSProperties}>
        {project.poster.kind === "photograph" ? (
          <a href={project.poster.src} aria-label="Open full-size Adobe grand finale photograph">
            <ProjectPoster project={project} priority={priority} />
          </a>
        ) : <ProjectPoster project={project} priority={priority} />}
        <figcaption className={styles.mediaCaption}>
          {project.poster.caption}
          <span>{project.poster.kind === "photograph" ? "Open full image ↗" : "Desktop view"}</span>
        </figcaption>
      </figure>
    </div>
  );
}

export function Photo({ photo, portrait = false }: { photo: EditorialPhoto; portrait?: boolean }) {
  return (
    <figure className={`${styles.editorialPhoto} ${portrait ? styles.portrait : ""}`}
      style={{ "--crop-desktop": photo.crop.desktop, "--crop-mobile": photo.crop.mobile } as CSSProperties}>
      <img src={photo.src} srcSet={responsiveSources(photo.src, photo.widths)}
        sizes={portrait ? "(max-width: 600px) 88vw, 36vw" : "(max-width: 700px) 91vw, 50vw"}
        width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
      {(photo.caption || photo.credit) && (
        <figcaption>{photo.caption}{photo.credit && <span>Photography by {photo.credit}</span>}</figcaption>
      )}
    </figure>
  );
}
