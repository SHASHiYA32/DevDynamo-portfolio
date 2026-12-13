import { contact, founder } from "@/src/lib/content";

export const company = {
  since: 2024,
  location: "Sri Lanka",
};

// Edit the wording freely. These are drafts based on what is already on your site.
export const story = [
  "DevDynamo started in 2024 with a simple idea: build websites and web apps properly. Clean code, a clear design, and someone who stays around after launch.",
  "Today we design and build websites, web applications and custom software for startups, from the first call to launch day and beyond, working remotely from Sri Lanka.",
];

export const mission = "Turn good ideas into fast, clean and reliable software.";

export const timeline = [
  {
    year: "2024",
    title: "DevDynamo founded",
    text: "Started building websites and web apps for startups.",
  },
  // Add more milestones here, for example:
  // { year: "2025", title: "First big launch", text: "What happened." },
  {
    year: "Today",
    title: "One studio for web and software",
    text: "Websites, web apps, mobile apps, cloud hosting and maintenance, all under one process.",
  },
];

export type Member = {
  name: string;
  /** Job title, e.g. "UI/UX designer" */
  role: string;
  /** One or two sentences: what this person does at DevDynamo */
  does: string;
  /** Short list of what they focus on */
  focus: string[];
  /** Optional photo in /public, e.g. "/team/kasun.jpg". Without one, initials are shown. */
  photo?: string;
  links?: { label: string; url: string }[];
};

// The first member is shown large. Add everyone else below, one object each.
export const team: Member[] = [
  {
    name: founder.name,
    role: "Founder and lead developer",
    does: founder.bio,
    focus: ["Clean, scalable architecture", "React and Next.js", "Client projects from first call to launch"],
    photo: founder.photo,
    links: [
      { label: "Portfolio", url: founder.portfolio },
      { label: "GitHub", url: contact.github },
    ],
  },

  // Copy this block for each teammate:
  // {
  //   name: "Full Name",
  //   role: "UI/UX designer",
  //   does: "What they do at DevDynamo in one or two sentences.",
  //   focus: ["Interface design", "Prototyping"],
  //   photo: "/team/name.jpg",
  //   links: [{ label: "LinkedIn", url: "https://..." }],
  // },
];
