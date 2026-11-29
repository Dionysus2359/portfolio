import Link from "next/link";
import { SectionNavLink } from "./SectionNavLink";
import { ScrambleLabel } from "./ScrambleLabel";
import styles from "./Layout.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.wordmark} aria-label="Om Tiwari home">
        <ScrambleLabel>Om Tiwari</ScrambleLabel>
      </Link>
      <nav aria-label="Main navigation" className={styles.nav}>
        <SectionNavLink section="work"><ScrambleLabel>Work</ScrambleLabel></SectionNavLink>
        <SectionNavLink section="about"><ScrambleLabel>About</ScrambleLabel></SectionNavLink>
        <Link href="/contact/"><ScrambleLabel>Let’s talk</ScrambleLabel></Link>
      </nav>
    </header>
  );
}
