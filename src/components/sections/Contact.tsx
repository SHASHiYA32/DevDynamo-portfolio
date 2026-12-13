import Reveal from "@/src/components/Reveal";
import { contact } from "@/src/lib/content";

export default function Contact() {
  return (
    <section className="contact" id="contact">
      <Reveal as="h2" className="contact__title display">
        Ready to build something amazing?
      </Reveal>

      <div className="contact__row">
        <div>
          <p className="status">
            <i aria-hidden="true" />
            Available for new projects
          </p>
          <p className="contact__lede">Get in touch with us today.</p>
        </div>

        <div>
          <a className="contact__mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <div className="contact__links">
            <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            <a href={contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
