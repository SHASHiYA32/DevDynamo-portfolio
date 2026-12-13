import type { Metadata } from "next";
import WorkIndex from "@/src/components/sections/WorkIndex";
import Contact from "@/src/components/sections/Contact";

export const metadata: Metadata = {
  title: "Work | DevDynamo",
  description: "Websites and web apps built by DevDynamo. Open the live projects and click through them.",
};

export default function WorkPage() {
  return (
    <>
      <WorkIndex />
      <Contact />
    </>
  );
}
