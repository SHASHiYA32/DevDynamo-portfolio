import type { Metadata } from "next";
import AboutPage from "@/src/components/sections/AboutPage";
import Contact from "@/src/components/sections/Contact";

export const metadata: Metadata = {
  title: "About | DevDynamo",
  description:
    "Meet Nimsara Perera, founder of DevDynamo, a web and software studio from Sri Lanka building websites and web apps for startups since 2024.",
};

export default function About() {
  return (
    <>
      <AboutPage />
      <Contact />
    </>
  );
}
