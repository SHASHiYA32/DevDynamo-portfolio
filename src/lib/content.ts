export const services = [
  {
    title: "Web Development",
    text: "Corporate, WordPress, WooCommerce and Shopify sites that convert at enterprise scale.",
    img: "/services/web.png",
  },
  {
    title: "Mobile Apps",
    text: "Native iOS, Android, Flutter and React Native apps built for performance and adoption.",
    img: "/services/mobile.png",
  },
  {
    title: "Software and Web Apps",
    text: "Complex business requirements turned into fast web applications and custom software that can grow with you.",
    img: "/services/s&w.png",
  },
  {
    title: "Hosting, Cloud and Maintenance",
    text: "Full-stack cloud management, round-the-clock uptime monitoring and dedicated upkeep for your infrastructure.",
    img: "/services/claud.png",
  },
] as const;

export const steps = [
  { title: "Requirement", text: "We listen first, then write down exactly what you need." },
  { title: "Planning", text: "Scope, timeline and stack agreed before any code is written." },
  { title: "Design", text: "Interfaces drawn and checked on real screens, phone to desktop." },
  { title: "Development", text: "Clean, typed code shipped in small steps you can review." },
  { title: "Testing", text: "We find the bugs so your customers don't have to." },
  { title: "Deployment", text: "Live on Vercel or AWS with monitoring switched on." },
  { title: "Support", text: "Updates and quick fixes once you're live." },
] as const;

export const pillars = [
  { title: "Clean code", text: "Scalable, maintainable and readable codebases." },
  { title: "Secure", text: "Security best practices built in by default." },
  { title: "Support", text: "Ongoing maintenance and rapid bug fixes." },
] as const;

export const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Supabase",
  "PostgreSQL",
  "Tailwind CSS",
  "AWS / Vercel",
  "GitHub",
] as const;

// Add more projects to this list. The first 4 show by default; the rest sit behind a "See more" button.
export const projects: { title: string; stack: string; url: string; image: string; }[] = [
  {
    title: "Velaura",
    stack: "React, Tailwind, Next.js, GSAP, Three.js",
    url: "https://dd-velaura.vercel.app/",
    image: "/work/velaura.png",
  },
  {
    title: "DDash",
    stack: "React, Tailwind, Next.js, GSAP",
    url: "https://ddash-by-devdynamo.vercel.app/",
    image: "/work/DDash.png",
  },
  {
    title: "DD/UI",
    stack: "React, Tailwind, NPM",
    url: "https://ddui-by-devdynamo.vercel.app/",
    image: "/work/DDUI.png",
  },
  {
    title: "Aura Finance",
    stack: "Next.js, Supabase",
    url: "https://personal-finance-tracker-psi-six.vercel.app/",
    image: "/work/finance.png",
  },
  {
    title: "Todo System",
    stack: "React, Tailwind",
    url: "https://next-js-todo-app-gamma-five.vercel.app/",
    image: "/work/todo.png",
  },
  {
    title: "Point of Sale System",
    stack: "React, Tailwind",
    url: "https://pos-system-livid-pi.vercel.app/",
    image: "/work/pos.png",
  },
  {
    title: "Aurex Productions",
    stack: "React, Tailwind",
    url: "https://aurex-production.vercel.app/",
    image: "/work/aurex.png",
  },
];

export const founder = {
  name: "Nimsara Perera",
  role: "Founder and full-stack developer",
  bio: "Specializes in building high-performance web applications with a focus on clean, scalable architecture and modern design patterns.",
  skills:
    "React, Next.js, TypeScript, JavaScript, Tailwind CSS, PHP, HTML, CSS, Java, C#, C++ and .NET.",
  portfolio: "https://shashintha-nimsara.vercel.app",
  photo:
    "/team/founder.jpeg",
};

export const contact = {
  email: "devdynamoltd@gmail.com",
  phone: "0763513533",
  github: "https://github.com/SHASHiYA32",
};

export const roles = ["founder", "lead developer", "web architect", "full-stack dev"] as const;

export const faqs = [
  {
    q: "How much does a project cost?",
    a: "Every project is different. After a short call we send a clear quote based on your goals and scope.",
  },
  {
    q: "How long does it take?",
    a: "A focused website usually takes a few weeks. Larger web apps take longer. We agree a timeline before we start.",
  },
  {
    q: "Do you work with international clients?",
    a: "Yes. We are based in Sri Lanka and work remotely, so time zones are not a problem.",
  },
  {
    q: "Which technologies do you use?",
    a: "Mostly Next.js, React, TypeScript, Node.js and Supabase, hosted on Vercel or AWS.",
  },
  {
    q: "Do you offer support after launch?",
    a: "Yes. Updates, quick bug fixes and monitoring are available once you are live.",
  },
] as const;
