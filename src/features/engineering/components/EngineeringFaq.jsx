import * as Accordion from "@radix-ui/react-accordion";
import { FiChevronDown } from "react-icons/fi";

const ENGINEERING_FAQS = [
  {
    question: "What is CrashLens?",
    answer:
      "An error-monitoring and observability platform that captures exceptions, performance, logs, and monitor signals, then groups repeat failures into actionable issues.",
  },
  {
    question: "What happens after the SDK sends an event?",
    answer:
      "The gateway routes the project DSN to event-service. It validates and publishes event.ingested; a worker deduplicates and fingerprints the event, then issue-service upserts the matching issue.",
  },
  {
    question: "Why return 202 before the issue is created?",
    answer:
      "The SDK gets a quick acknowledgement without waiting for worker or database processing. A 202 means the event was accepted for processing—not that issue creation has finished.",
  },
  {
    question: "How are service boundaries maintained?",
    answer:
      "The gateway handles HTTP routing, authentication, and rate limits. Services own their data; synchronous cross-service reads use APIs, while RabbitMQ carries asynchronous events.",
  },
  {
    question: "How are telemetry and dashboard access authenticated?",
    answer:
      "SDK ingestion uses a project-scoped DSN. Engineers use JWT-backed accounts and organization roles for dashboard access; ingestion does not require a user session.",
  },
  {
    question: "What happens when message processing fails?",
    answer:
      "Worker and issue consumers retry through a TTL/dead-letter flow up to three times. Retry coverage is not uniform yet: event-service does not currently have a publisher retry/DLQ wrapper.",
  },
];

export function EngineeringFaq() {
  return (
    <section
      className="engineering-faq"
      id="faq"
      aria-labelledby="engineering-faq-title"
    >
      <div className="engineering-faq-heading">
        <div>
          <p className="eyebrow">TECHNICAL REVIEW / FAQ</p>
          <h2 id="engineering-faq-title">Engineering FAQ</h2>
        </div>
        <p className="muted">
          The short answers on data flow, access, and delivery guarantees.
        </p>
      </div>

      <Accordion.Root
        className="engineering-faq-list"
        type="single"
        collapsible
      >
        {ENGINEERING_FAQS.map((item, index) => (
          <Accordion.Item
            className="engineering-faq-item"
            key={item.question}
            value={`faq-${index + 1}`}
          >
            <Accordion.Header className="engineering-faq-header">
              <Accordion.Trigger className="engineering-faq-trigger">
                <span className="engineering-faq-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="engineering-faq-question">{item.question}</span>
                <FiChevronDown
                  className="engineering-faq-chevron"
                  aria-hidden="true"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="engineering-faq-content">
              <p>{item.answer}</p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}

export default EngineeringFaq;
