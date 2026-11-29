import Link from "next/link";
import { Arrow } from "@/components/layout/Icons";
import styles from "./Services.module.css";

const services = [
  ["Custom websites", "Design and development for a new site, from the first layout to launch."],
  ["Website redesigns", "A clearer structure, a sharper identity and a simpler path to enquiry."],
  ["Interactive web experiences", "Motion and interaction for launches, campaigns and stories people can explore."],
  ["Full-stack web applications", "Registration flows, dashboards and the systems that keep them running."],
];

export function ServicesSection() {
  return (
    <section className={styles.section} id="services" aria-labelledby="services-title">
      <div className={styles.intro} data-reveal-group>
        <p className="eyebrow" data-reveal>Services</p>
        <h2 id="services-title" className="display-mask">
          <span data-reveal data-reveal-line>What I can</span>
          <span data-reveal data-reveal-line>build for you.</span>
        </h2>
        <Link href="/contact/" className="text-link" data-reveal>Discuss a project <Arrow diagonal /></Link>
      </div>
      <dl className={styles.list}>
        {services.map(([name, description]) => (
          <div key={name} className={styles.service} data-reveal-group data-reveal data-rule-reveal>
            <dt>{name}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
