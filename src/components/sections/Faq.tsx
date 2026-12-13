"use client";

import { useState } from "react";
import Reveal from "@/src/components/Reveal";
import { contact, faqs } from "@/src/lib/content";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="faq" id="faq">
      <div className="faq__intro">
        <Reveal as="h2" className="faq__title display">
          Questions founders ask.
        </Reveal>
        <p className="faq__note">
          Still have a question? <a href={`mailto:${contact.email}`}>Send us an email</a> and we will get back to you.
        </p>
      </div>

      <div className="faq__list">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div className="faq-item" data-open={isOpen} key={f.q}>
              <h3>
                <button
                  type="button"
                  className="faq-item__btn"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${i}`}
                  id={`faq-btn-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="faq-item__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="faq-item__q">{f.q}</span>
                  <span className="faq-item__icon" aria-hidden="true" />
                </button>
              </h3>
              <div className="faq-item__panel" id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-btn-${i}`}>
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
