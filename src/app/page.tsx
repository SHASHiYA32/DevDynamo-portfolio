import Hero from "@/src/components/sections/Hero";
import Statement from "@/src/components/sections/Statement";
import Journey from "@/src/components/Journey";
import Services from "@/src/components/sections/Services";
import Process from "@/src/components/sections/Process";
import Stack from "@/src/components/sections/Stack";
import Work from "@/src/components/sections/Work";
import Team from "@/src/components/sections/Team";
import Faq from "@/src/components/sections/Faq";
import Contact from "@/src/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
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
