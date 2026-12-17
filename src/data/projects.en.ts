import type { ProjectCopy } from "@/types/project";

// Version anglaise des textes de data/projects.ts, par slug. lib/projects vérifie au chargement que chaque projet
// a sa traduction, avec les mêmes ADR et les mêmes démos disponibles : un oubli fait échouer le build.
export const projectsEn: Record<string, ProjectCopy> = {
  "telio-artisans": {
    tagline: "Quotes, job-site tracking and invoicing for building tradespeople, from the first quote to payment",
    quickRead: {
      context:
        "Personal project. A plumber, an electrician or a mason spends evenings on paperwork: quotes in Word with several VAT rates (20%, 10%, 5.5%), deposits chased by text message, job-site photos lost in the phone, invoices retyped from the quote. Rounding errors and forgotten deposits cost money, and exchanges with the client are scattered.",
      built: [
        "Quotes and invoices: labour and supplies, discounts, several VAT rates, a service catalogue; invoice generated from the quote with the deposit deducted, credit notes, continuous numbering, Factur-X PDFs (EN 16931) sent to an approved e-invoicing platform",
        "Client portal through a signed link: the client views the quote, signs or declines it, pays the deposit by card and downloads their PDFs",
        "On site: scheduled jobs, job-site log, before/after photos, signed handover report",
        "Team: owner and worker roles, email invitations, Google sign-in; one-click demo on a disposable organisation, purged after 24 h",
      ],
      impact: [
        "Live, without real users: no usage figures",
        "Full CI: lint, typecheck, unit and e2e tests, migrations checked against an empty database",
        "E2e tests that check isolation between organisations",
      ],
    },
    demos: {
      desktop: {
        title: "From quote to invoice",
        description:
          "The owner creates a quote with several VAT rates, the client signs it and pays the deposit on the portal, then the Factur-X invoice comes out with the deposit deducted.",
      },
      mobile: {
        title: "On the job site",
        description: "A worker opens their job, adds before/after photos and gets the handover report signed.",
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Store every amount as an integer",
        context:
          "A tradesperson's quote combines per-line discounts, an overall discount and VAT broken down by rate. With floats, one-cent gaps appear between the form preview and the PDF: unacceptable on a legal invoice.",
        decision:
          "Cents for money, basis points for rates and discounts (2000 = 20%), thousandths for quantities, rounding in BigInt. The calculation lives in a package shared by the front end and the API; the API always recomputes totals instead of trusting the client.",
        alternatives: [
          {
            option: "PostgreSQL/Prisma Decimal type with decimal.js",
            whyNot: "One more dependency, to serialise between front and back, without the same type on both sides",
          },
          {
            option: "Server-side calculation only",
            whyNot: "The live form preview would have needed a network round trip on every keystroke",
          },
        ],
        tradeoffs: [
          "Conversion on every input and every display (2.5 m² becomes 2500): risk of unit bugs at the boundaries",
          "Zod schemas and the interface must format everywhere",
          "Code is less readable for a new developer",
        ],
      },
    ],
  },
  "cloze-audit-contrats": {
    tagline: "AI contract review: every risky clause cites its exact line in the PDF, verified before display",
    quickRead: {
      context:
        "Reading a contract to find risky clauses (unlimited liability, termination…) takes time, and general-purpose AI tools can invent or distort a clause. Without a verifiable source, their answer cannot be trusted on a legal document. Cloze is designed as a multi-organisation SaaS for teams that review contracts.",
      built: [
        "Asynchronous PDF and DOCX ingestion: split by page and by section, embeddings stored in pgvector",
        "Analysis as validated structured output (up to 3 repair attempts); every citation is checked server-side (edit distance, 0.85 threshold) and marked verified or not; risk rules specific to each organisation",
        "Streaming Q&A (SSE) over a hybrid search, 70% vector and 30% full text, in a single SQL query; with no relevant passage in the contract, the assistant declines to answer without calling the model",
        "Synchronised PDF viewer: clicking a citation opens the right page and highlights the passage",
      ],
      impact: [
        "Not deployed yet: no users or usage metrics",
        "A full analysis takes about 14 s and costs about $0.023 with gpt-4.1",
        "On a test contract, gpt-4.1-mini missed an unlimited liability clause 5 times out of 5; gpt-4.1 found it 2 times out of 2, all citations verified",
      ],
    },
    demos: {
      desktop: {
        title: "From PDF to risky clauses",
        description: "A contract is uploaded then analysed; clicking a citation highlights the passage in the PDF.",
      },
      mobile: {
        title: "Reviewing an audit on the go",
        description: "The risky clauses and their citations, viewed on a phone.",
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Verify every AI citation server-side before displaying it",
        context:
          "On a legal document, an invented citation is worse than no answer. An LLM paraphrases, sometimes invents, and can return a passage ID that does not exist, or even one that belongs to another organisation.",
        decision:
          "Every citation is checked deterministically by the server (normalisation and edit distance) before it reaches the user. The model provides no confidence field: status, severity and page number are recomputed by the code.",
        alternatives: [
          {
            option: "Ask the model for a confidence score",
            whyNot: "The model grades itself: the score is not reliable",
          },
          {
            option: "OpenAI's native JSON Schema mode",
            whyNot: "Ties the schema to one provider; Java records, BeanOutputConverter and Jakarta Validation instead",
          },
          {
            option: "RAG for the full analysis",
            whyNot: "A search can miss a clause: the whole contract goes into a single prompt",
          },
        ],
        tradeoffs: [
          "Contract size is bounded by the context window: beyond 200,000 tokens, the analysis is refused",
          "Every repair attempt pays for the whole prompt again",
          "A correct paraphrase by the model can come out unverified",
          "Switched to gpt-4.1, about 5 times more expensive than the mini version",
        ],
      },
    ],
  },
  "retro-rent-car": {
    tagline: "Rental of classic cars, motorbikes and vans: booking, Stripe payment and back office",
    quickRead: {
      context:
        "Training project built by 4 developers. Renting a classic vehicle for a wedding, a film shoot or a drive is often done by phone or email, without seeing availability. The goal was a catalogue where clients see free dates, book and pay on their own, and where the rental company manages its fleet and bookings in one place.",
      built: [
        "Booking with blocked dates: the calendar disables periods already taken and the total price, options included, is computed live",
        "Stripe Checkout payment and webhook: the paid booking switches to “confirmed”, the PDF invoice is generated and the confirmation email sent",
        "Catalogue of cars, motorbikes and vans with advanced filters, rated reviews, favourites, notifications and similar vehicles",
        "Back office: dashboard, management of vehicles and categories, users (roles, bans) and booking statuses",
      ],
      impact: [
        "Training project without real clients: no usage figures",
        "Automatic deployment to a VPS by GitHub Actions on every push to main",
        "Unit tests (filters, duration calculation) and a functional test of the booking flow",
        "Work by 4 developers with one branch per person and pull requests",
      ],
    },
    demos: {
      desktop: {
        title: "Book a vehicle, then manage it as admin",
        description: "The client booking flow, then the administrator flow in the back office.",
      },
      mobile: {
        title: "Booking from a phone",
        description: "The client flow on a phone screen.",
      },
    },
    decisions: [
      {
        ref: "ADR-01",
        title: "Model three vehicle types with Doctrine JOINED inheritance",
        context:
          "Cars, motorbikes and vans share most things (make, model, year, price, images, options, reviews, bookings), but each type has its own fields, such as the motorbike type or a van's features.",
        decision:
          "A common Vehicle table and child tables Car, Motorcycle and Van. Bookings, favourites and reviews all point to Vehicle: one relation instead of three.",
        alternatives: [
          {
            option: "A single table for every type (single table)",
            whyNot: "Many empty columns depending on the type, and no possible NOT NULL on type-specific fields",
          },
          {
            option: "Three independent entities",
            whyNot: "Booking, review and favourite relations tripled, with all the logic around them",
          },
        ],
        tradeoffs: [
          "A join every time a vehicle is read",
          "Filters are written once per type (cars, motorbikes, vans)",
          "Adding a vehicle type requires a migration and a change to the DiscriminatorMap",
        ],
      },
    ],
  },
};
