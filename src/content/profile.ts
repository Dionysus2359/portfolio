import type { EditorialPhoto } from "@/types/project";

export const profile = {
  name: "Om Tiwari",
  descriptor: "Creative developer",
  email: "omtiwari2359@gmail.com",
  github: "https://github.com/Dionysus2359",
  linkedin: "https://www.linkedin.com/in/om-tiwari-240817247",
  resume: "/om-tiwari-resume.pdf",
  civicsUnplugged: "https://www.cusociety.com/civics-unplugged",
  recommendation: "https://drive.google.com/file/d/1p05LZVr7jz8vYPH9Fwmp3c8R0dk287OE/view?usp=drive_link",
  portrait: {
    src: "/media/about/om-arch-1080.webp",
    alt: "Om under a carved stone arch overlooking the water",
    width: 1080,
    height: 1440,
    widths: [480, 768, 1080],
    crop: { desktop: "50% 45%", mobile: "50% 45%" },
  } satisfies EditorialPhoto,
  heroPortrait: false,
};
