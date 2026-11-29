import type { PortfolioProject } from "@/types/project";

export const projects: PortfolioProject[] = [
  {
    slug: "acm",
    number: "01",
    title: "ACM SNU",
    shortTitle: "ACM SNU",
    category: "Community, reimagined",
    summary:
      "I designed and built our chapter’s pixel-art website independently. I also lead 30+ student developers on web projects and technical events.",
    role: "Development Lead",
    contribution: [
      "Designed and built the official ACM SNU website independently.",
      "Organised chapter events, team profiles and the arcade so students could reach each from the homepage.",
      "Designed pixel-art characters and quest boards into the chapter experience.",
    ],
    technologies: ["React", "Creative frontend", "Responsive design"],
    liveUrl: "https://snu.acm.org/",
    poster: {
      src: "/media/projects/acm/desktop.webp",
      alt: "The ACM SNIoE homepage, with a pixel-art character, purple clouds and an invitation to the computing community",
      width: 1600,
      height: 904,
      kind: "capture",
      caption: "The chapter’s pixel-art homepage",
    },
    screenshots: [
      {
        src: "/media/projects/acm/events.webp",
        alt: "ACM SNIoE featured-events section, showing the ICPC Preparation Series on a pixel-art parchment board",
        width: 1600,
        height: 900,
        caption:
          "Chapter events appear as quests on a pixel-art noticeboard.",
      },
    ],
    mobilePoster: {
      src: "/media/projects/acm/mobile.webp",
      alt: "ACM SNIoE homepage on a narrow screen",
      width: 390,
      height: 844,
    },
    accent: "#bda7f5",
    problem:
      "A computing community needs more than a list of links. The chapter needed a recognisable home where students could find events, meet the team and get a feel for the people behind it.",
    decisions: [
      {
        title: "Give the community a world.",
        body: "The pixel-art direction turns a conventional student chapter website into an invitation. Characters, clouds and playful type carry the same visual language through the page.",
      },
      {
        title: "Make the useful things easy to find.",
        body: "Events, chapter information, team profiles and the arcade have clear destinations. The character of the opening leads into practical content.",
      },
      {
        title: "Build beyond the opening screen.",
        body: "Students can browse events, open member profiles and play the arcade games on the chapter site.",
      },
    ],
    photographs: [],
  },
  {
    slug: "surge",
    number: "02",
    title: "Surge",
    shortTitle: "Surge",
    category: "Built for the big game",
    summary:
      "I led the redesign of Surge’s sports festival platform, which recorded 1,801 participant registrations.",
    detailSummary: "I led the redesign of Surge’s sports festival website and reworked its backend. The portal recorded 1,801 participant registrations across 350+ teams from approximately 134 universities across India.",
    role: "Web Development Lead",
    contribution: [
      "Redesigned and rearchitected an existing festival platform.",
      "Developed and maintained the Next.js website end to end.",
    ],
    technologies: ["Next.js", "TypeScript", "Full-stack development"],
    liveUrl: "https://surgesnu.com/",
    poster: {
      src: "/media/projects/surge/desktop.webp",
      alt: "The Surge sports festival website with its bold sports identity and event navigation",
      width: 1600,
      height: 900,
      kind: "capture",
      caption: "The Surge sports festival homepage",
    },
    screenshots: [
      {
        src: "/media/projects/surge/campus-map.webp",
        alt: "Surge campus guide showing a three-dimensional campus map, place filters and details for the Indoor Sports Complex",
        width: 1600,
        height: 899,
        caption:
          "The campus guide lets teams search for venues and filter the map.",
      },
    ],
    mobilePoster: {
      src: "/media/projects/surge/mobile.webp",
      alt: "Surge sports festival homepage on a narrow screen",
      width: 390,
      height: 844,
    },
    accent: "#a4bfb0",
    problem:
      "A festival platform has to hold up as a working product. My work started with an existing website and focused on its design, architecture and continued development.",
    decisions: [
      {
        title: "Turn the energy up.",
        body: "A confident sports-led visual direction gives the festival an immediate identity while keeping event discovery central to the experience.",
      },
      {
        title: "Work through the platform.",
        body: "The redesign was paired with rearchitecture and end-to-end development in Next.js. This was work on an existing platform, including its ongoing maintenance.",
      },
      {
        title: "Help teams find their venue.",
        body: "Teams can look up their venue and see where it sits on campus before they arrive for a match.",
      },
    ],
    photographs: [],
  },
  {
    slug: "adobe",
    number: "03",
    title: "Brand AI-Readiness Audit",
    shortTitle: "Brand Audit",
    category: "From evidence to action",
    summary:
      "Our three-person team won first place at the Adobe India Hackathon 2026 grand finale with a tool that turns website audit findings into a repair plan.",
    role: "Audit orchestration and validation",
    certificateUrl: "/media/projects/adobe/winner.webp",
    contribution: [
      "Implemented the workflow that runs the audit stages against one website snapshot.",
      "Implemented evidence validation for audit findings.",
      "Contributed to the report and repair exports, including affected pages and checks for each fix.",
    ],
    technologies: ["Python", "Structured reports", "Agent workflows"],
    poster: {
      src: "/media/projects/adobe/stage-1800.webp",
      alt: "Finalists and presenters on stage beneath the Adobe University Hackathon 2026 screen",
      width: 1800,
      height: 1013,
      widths: [720, 1200, 1800],
      kind: "photograph",
      caption: "Adobe University Hackathon 2026 · Grand finale",
    },
    screenshots: [{
      src: "/media/projects/adobe/workflow.svg",
      alt: "The audit workflow from a shared website snapshot to validated findings and a repair plan",
      width: 1440,
      height: 900,
      caption: "One website snapshot feeds the audit stages and repair export.",
    }],
    accent: "#a4bfb0",
    problem:
      "A list of warnings is only useful when someone can understand the evidence behind it and decide what to fix. This team project connects a bounded website acquisition to structured findings and recommendations.",
    decisions: [
      {
        title: "Acquire once. Inspect together.",
        body: "The orchestrator acquires a bounded, read-only website snapshot. Specialist stages inspect crawlability, content freshness, entity signals and on-site engagement against that shared evidence.",
      },
      {
        title: "Keep findings traceable.",
        body: "The project composes and deduplicates findings, records supporting evidence, prioritises actions and emits structured reports.",
      },
      {
        title: "Give site owners a way to check each fix.",
        body: "Each repair export pairs a recommended change with its affected pages and acceptance checks, so the site owner can verify the result.",
      },
    ],
    photographs: [{
      src: "/media/projects/adobe/presentation-1440.webp",
      alt: "A prize presentation at the Adobe University Hackathon grand finale",
      width: 1440,
      height: 1080,
      widths: [640, 960, 1440],
      crop: { desktop: "center", mobile: "center" },
      caption: "Prize presentation at the 2026 grand finale.",
    }],
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
