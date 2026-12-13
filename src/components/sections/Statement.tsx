import Reveal from "@/src/components/Reveal";

export default function Statement() {
  return (
    <section className="statement" aria-label="About DevDynamo">
      <Reveal as="p" mode="scrub" className="statement__text">
        Based in Sri Lanka, we are a collective of developers and designers
        obsessed with clean code and user experience.
      </Reveal>
      <p className="statement__side">
        Website development, web applications, UI/UX design, API development,
        cloud deployment and maintenance.
      </p>
    </section>
  );
}
