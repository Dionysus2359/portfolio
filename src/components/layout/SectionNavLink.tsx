"use client";

import type { ReactNode } from "react";
import Link from "next/link";

export function SectionNavLink({ section, className, children }: {
  section: "work" | "about" | "services";
  className?: string;
  children: ReactNode;
}) {
  const fragment = `#${section}`;
  return (
    <Link
      href={`/${fragment}`}
      className={className}
      onNavigate={(event) => {
        // A repeat click should still return to the section after manual scrolling.
        if (location.pathname !== "/" || location.hash !== fragment) return;
        const target = document.getElementById(section);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView();
      }}
    >
      {children}
    </Link>
  );
}
