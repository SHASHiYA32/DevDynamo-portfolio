import Hero from "@/components/sections/Hero";
import Statement from "@/components/sections/Statement";
import Journey from "@/components/Journey";
import Services from "@/components/sections/Services";
import Process from "@/components/sections/Process";
import Stack from "@/components/sections/Stack";
import Work from "@/components/sections/Work";
import Team from "@/components/sections/Team";
import Faq from "@/components/sections/Faq";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      {/* One continuous line is drawn through everything in here, from Services down to the founder */}
      <Journey>
        <Services />
        <Process />
        <Stack />
        <Work />
        <Team />
      </Journey>
      <Faq />
      <Contact />
    </>
  );
}
