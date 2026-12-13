import type { Metadata } from "next";
import TeamPage from "@/src/components/sections/TeamPage";
import Contact from "@/src/components/sections/Contact";

export const metadata: Metadata = {
  title: "Team | DevDynamo",
  description: "The people behind DevDynamo, with their roles and what each of them does.",
};

export default function Team() {
  return (
    <>
      <TeamPage />
      <Contact />
    </>
  );
}
