import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "FAQ · The Thoughtful Feed" };

const categories = [
  {
    name: "Program",
    items: [
      ["Who is the curriculum for?", "The initial framework serves grades 4–12 through age-aware tracks for grades 4–5, 6–8, and 9–12."],
      ["Is the curriculum already in schools?", "Not yet. The program is in an early development stage and is inviting founding pilot schools. Five schools and 500 students are first-year targets, not achieved results."],
      ["What does blended delivery mean?", "Students explore concepts through classroom lessons, practice them in facilitated workshops, reflect personally, and apply them in real situations."],
    ],
  },
  {
    name: "Privacy and evidence",
    items: [
      ["Does the website collect student data?", "No. The public site does not collect student responses, profiles, progress, or social-media information."],
      ["Are the first-year numbers verified impact?", "No. Five pilot schools and 500 students are first-year targets only. Evidence will be labeled as such when it exists."],
    ],
  },
  {
    name: "Participation",
    items: [
      ["How can a school get involved?", "School and district leaders can start a conversation about grade bands, priorities, delivery, and readiness for a founding pilot."],
      ["How can funders or partners help?", "Support may include funding, research, implementation connections, curriculum expertise, or strategic collaboration."],
      ["Will there be educator and family resources?", "Yes. The site is prepared for future facilitation materials, family conversation guides, standards alignment, and reports as real content becomes available."],
    ],
  },
] as const;

const categoryTones = ["yellow", "mint", "coral"] as const;

export default function FaqPage() {
  return (
    <main data-route="faq" data-spatial-chapter="signal-layers" id="main-content" tabIndex={-1}>
      <SpatialHero
        eyebrow="FAQ"
        title="Clear answers about an evolving program."
        body="What is decided, what is still in development, and how schools and partners can participate."
        status="Updated as the program develops"
        scene={spatialScenes.faq}
      />
      <section className="section-block signal-layers-chapter">
        <div className="site-shell faq-wrap signal-layers">
          {categories.map((category, categoryIndex) => (
            <section
              className="faq-category signal-layer"
              data-tone={categoryTones[categoryIndex]}
              aria-labelledby={`faq-${categoryIndex}`}
              key={category.name}
            >
              <h2 className="index-label" id={`faq-${categoryIndex}`}>
                {String(categoryIndex + 1).padStart(2, "0")} / {category.name}
              </h2>
              <Accordion>
                {category.items.map(([question, answer]) => (
                  <AccordionItem key={question} value={question}>
                    <AccordionTrigger>{question}</AccordionTrigger>
                    <AccordionContent><p>{answer}</p></AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>
      </section>
      <CtaBanner
        title="Still wondering about something?"
        body="Tell us what you need to understand and we will respond directly."
        primaryLabel="Ask a question"
        primaryHref="/contact#collaborate"
      />
    </main>
  );
}
