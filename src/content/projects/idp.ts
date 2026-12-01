import type { Project } from "../types";

export const idp: Project = {
  slug: "intelligent-document-processing",
  title: "Intelligent Document Processing Platform",
  shortTitle: "IDP platform",
  subtitle:
    "A reusable internal platform that turns 200–300-page PDFs into structured, schema-defined fields that other projects can consume through an API or as a module.",
  category: "Enterprise AI / document intelligence",
  status: "Internal platform",
  organisation: "Silver Touch Technologies Ltd.",
  role: "Project lead: architecture, core pipeline, CI/CD",
  team: "Team of about 4–5",
  featured: true,
  order: 1,
  glyph: "idp",
  focus: ["document", "backend"],
  card: {
    problem: "Each project that needed to read large PDFs was on track to build its own ingestion and extraction code.",
    solution: "One multi-stage pipeline: OCR, reading order, normalisation and schema-driven LLM extraction, exposed as a REST API and a Python module.",
    impact: "Reused by about 2–3 internal projects, including an NHAI RFP workflow that extracts 25–30 fields per RFP.",
  },
  techSummary: ["Python", "FastAPI", "Celery", "Azure Document Intelligence", "Azure OpenAI", "Milvus", "PostgreSQL", "GitLab CI/CD"],

  overview: [
    "Several projects at Silver Touch needed the same capability: take a long PDF, understand its structure, and pull out specific fields as structured data. Building that once per project would have meant several half-finished pipelines.",
    "I conceived the IDP platform, designed its architecture and led a team of about four to five engineers building it. I set the technical direction and wrote core pipeline code myself. I also built the GitLab CI/CD pipeline, including blue-green deployment.",
    "The platform handles documents of roughly 200–300 pages and has been reused by about two to three internal projects. One of them is an NHAI integration that extracts 25–30 fields from each RFP and checks them against predefined templates.",
  ],

  problem: {
    context: [
      "Enterprise documents such as RFPs and project reports are long, laid out in columns and tables, and inconsistent between issuers. Teams needed specific fields out of them, in a structure their own applications could use.",
      "Each new use case needed the same groundwork: get text out of a scanned or digital PDF, fix the order it is read in, clean it up, then extract fields. Only the field definitions differed.",
    ],
    who: "Internal project teams whose applications depend on fields locked inside large PDFs.",
    why: "Without a shared platform, every team would rebuild OCR handling, layout recovery and extraction prompts, each with its own gaps.",
    functional: [
      "Ingest PDFs of 200–300 pages.",
      "Recover document structure: text, layout and reading order.",
      "Extract fields defined per use case into structured output.",
      "Serve both networked services (REST) and in-process consumers (Python module).",
    ],
    nonFunctional: [
      "Reusable across projects without forking the pipeline.",
      "Deployable without interrupting the projects that depend on it.",
    ],
  },

  contribution: {
    designed: [
      "The platform concept and its overall architecture.",
      "The stage boundaries: ingestion, OCR, layout and reading order, normalisation, schema-driven extraction.",
      "The two integration surfaces: REST API and direct module import.",
    ],
    implemented: [
      "Core pipeline components, hands-on.",
      "The full GitLab CI/CD pipeline.",
      "Blue-green deployment.",
      "The NHAI RFP integration: RFP structure extraction, 25–30 fields per RFP, template checks.",
    ],
    led: ["A team of about 4–5 engineers: technical direction, architecture decisions and review."],
    team: ["The wider team delivered parts of the pipeline and integrations under that direction."],
    dependencies: ["Azure Document Intelligence for OCR.", "LLM services used by the extraction stage."],
  },

  architecture: {
    intro: [
      "The platform has two halves that meet at storage. Ingestion runs once per document: it reads the PDF, rebuilds its structure and indexes it. Extraction runs per use case: for each field in a schema, it retrieves the relevant parts of the document and asks an LLM to fill that field.",
      "All heavy work is asynchronous. The API records the upload and hands it to queue workers, so a 300-page document never holds a request open, and a failed stage can be retried without repeating the stages before it.",
      "Downstream projects never call the stages directly. They get structured output through the REST API or by importing the platform as a module.",
    ],
    diagram: {
      id: "idp-pipeline",
      title: "IDP system architecture",
      caption: "Ingestion runs left to right on queue workers and writes to the stores below it. Extraction runs right to left, from retrieval out to the consuming projects. The extraction schema is the only per-project input.",
      width: 1000,
      height: 630,
      groups: [
        { label: "Ingestion (asynchronous workers)", x: 8, y: 30, w: 984, h: 90 },
        { label: "Storage (every record scoped to a project)", x: 148, y: 160, w: 844, h: 90 },
        { label: "Integration", x: 8, y: 302, w: 428, h: 200 },
        { label: "Extraction", x: 444, y: 302, w: 548, h: 200 },
        { label: "Delivery", x: 8, y: 530, w: 428, h: 90 },
      ],
      nodes: [
        { id: "upload", label: "PDF upload", sub: "200–300 pages", x: 22, y: 48, w: 110, kind: "source", step: 1, detail: "Long, scanned or digital PDFs such as RFPs, typically 200–300 pages." },
        { id: "api", label: "Upload API", sub: "FastAPI", x: 160, y: 48, w: 128, kind: "api", step: 2, detail: "Accepts the upload, records the document and its job, and returns straight away. Processing continues in the background." },
        { id: "queue", label: "Task queue", sub: "RabbitMQ + Celery", x: 316, y: 48, w: 136, kind: "control", step: 3, detail: "Sends work to Celery workers on separate queues for ingestion, extraction and batch jobs, so each kind of work scales and retries on its own." },
        { id: "ocr", label: "OCR + layout", sub: "Azure Doc. Intelligence", x: 480, y: 48, w: 150, kind: "process", step: 4, detail: "Turns page images into text with positions, tables and layout signals. Signatures and figures are detected as well. The raw output is stored, so later stages never need to run OCR again." },
        { id: "structure", label: "Layout structure", sub: "reading order, tables", x: 658, y: 48, w: 160, kind: "process", step: 5, detail: "Recovers reading order, sections and tables, and normalises the text. The result is a section tree and a graph of how the elements relate, not one flat string." },
        { id: "index", label: "Hybrid index", sub: "dense + sparse vectors", x: 846, y: 48, w: 140, kind: "process", step: 6, detail: "Embeds the document at several levels (whole document, section, paragraph, table) with a dense and a sparse model, so search can match both meaning and exact terms." },

        { id: "pg", label: "Relational DB", sub: "PostgreSQL", x: 160, y: 178, w: 128, kind: "store", detail: "Documents, jobs, schemas and extracted results. Every row belongs to a project." },
        { id: "redis", label: "Cache + locks", sub: "Redis", x: 316, y: 178, w: 136, kind: "store", detail: "Task results and per-document locks, so the same document is never processed twice at the same time." },
        { id: "minio", label: "Object storage", sub: "MinIO · PDFs, OCR", x: 480, y: 178, w: 150, kind: "store", detail: "Original PDFs, raw OCR output and intermediate results, stored under a per-project prefix." },
        { id: "graph", label: "Graph store", sub: "Neo4j", x: 658, y: 178, w: 160, kind: "store", detail: "The document's structure graph: sections, tables, cells and how they connect, plus the entities found in them. Retrieval can use it to pull in neighbouring context." },
        { id: "vectors", label: "Vector store", sub: "Milvus", x: 846, y: 178, w: 140, kind: "store", detail: "Dense and sparse embeddings, partitioned by project." },

        { id: "retrieve", label: "Hybrid retrieval", sub: "per field · RRF", x: 846, y: 320, w: 140, kind: "process", step: 7, detail: "For each schema field, finds the relevant parts of the document by merging dense and keyword search results with reciprocal rank fusion. Lookups by section, table and document graph add more context." },
        { id: "extract", label: "LLM extraction", sub: "Azure OpenAI · per field", x: 652, y: 320, w: 164, kind: "model", step: 8, detail: "Fills each field from its retrieved context, following the schema. Nested objects and repeated items, such as line items, are extracted part by part instead of in one large prompt." },
        { id: "output", label: "Structured output", sub: "value + page + bbox", x: 458, y: 320, w: 164, kind: "store", step: 9, detail: "Every value comes back with the page and position it was taken from, and is checked against the schema before it is saved." },
        { id: "schema", label: "Extraction schema", sub: "fields per use case", x: 652, y: 430, w: 164, kind: "store", detail: "Defines the fields a consuming project needs and guides retrieval for each one. Swapping the schema is how one pipeline serves different projects." },

        { id: "rest", label: "REST API", sub: "poll job · sync call", x: 288, y: 320, w: 140, kind: "api", step: 10, detail: "Internal applications start an extraction job and poll for the result. External callers can make one synchronous call that uploads, processes and returns the fields." },
        { id: "module", label: "Python module", sub: "direct import", x: 288, y: 430, w: 140, kind: "api", detail: "In-process integration for projects that embed the pipeline." },
        { id: "nhai", label: "NHAI RFP workflow", sub: "25–30 fields / RFP", x: 94, y: 320, w: 164, kind: "app", step: 11, detail: "Extracts RFP structure and 25–30 fields per RFP, then checks them against predefined templates." },
        { id: "others", label: "Other projects", sub: "≈2–3 adopters in total", x: 94, y: 430, w: 164, kind: "app", detail: "The platform has been reused by about two to three internal projects in total." },

        { id: "ci", label: "GitLab CI/CD", sub: "built end-to-end", x: 22, y: 548, w: 164, kind: "control", detail: "The full pipeline: lint, test, build images and deploy." },
        { id: "bg", label: "Blue-green", sub: "switch + rollback", x: 222, y: 548, w: 164, kind: "control", detail: "New versions start beside the running ones, and a reverse proxy moves traffic once they are healthy. The old version stays up for rollback. Databases and storage sit outside the switch, so both versions share the same state." },
      ],
      edges: [
        { from: "upload", to: "api" },
        { from: "api", to: "queue" },
        { from: "queue", to: "ocr" },
        { from: "ocr", to: "structure" },
        { from: "structure", to: "index" },
        { from: "api", to: "pg", fromSide: "b", toSide: "t" },
        { from: "queue", to: "redis", fromSide: "b", toSide: "t", kind: "control" },
        { from: "ocr", to: "minio", fromSide: "b", toSide: "t" },
        { from: "structure", to: "graph", fromSide: "b", toSide: "t" },
        { from: "index", to: "vectors", fromSide: "b", toSide: "t" },
        { from: "vectors", to: "retrieve", fromSide: "b", toSide: "t" },
        { from: "retrieve", to: "extract" },
        { from: "schema", to: "extract", fromSide: "t", toSide: "b", kind: "control" },
        { from: "schema", to: "retrieve", fromSide: "r", toSide: "b", kind: "control" },
        { from: "extract", to: "output" },
        { from: "output", to: "rest" },
        { from: "output", to: "module", fromSide: "b", toSide: "r" },
        { from: "rest", to: "nhai" },
        { from: "module", to: "others" },
        { from: "ci", to: "bg", kind: "control" },
      ],
    },
    notes: [
      {
        title: "Structure before extraction",
        body: "OCR text alone loses columns, tables and section boundaries. Ingestion rebuilds them first, so retrieval can target a section or a table instead of a page of mixed text.",
      },
      {
        title: "Hybrid retrieval for each field",
        body: "Dense embeddings catch paraphrases. Keyword search catches exact terms such as clause numbers and amounts. The two result lists are merged, and only the best matches reach the LLM.",
      },
      {
        title: "Every value cites its source",
        body: "Extracted values carry the page and bounding box they came from, so a reviewer can check any field against the original PDF.",
      },
      {
        title: "One store per kind of data",
        body: "Relational data in PostgreSQL, embeddings in Milvus, the document graph in Neo4j, files in MinIO, locks in Redis. Every record carries its project, so projects sharing the platform never see each other's data.",
      },
    ],
  },

  decisions: [
    {
      title: "One platform instead of per-project pipelines",
      context: "Multiple projects needed the same ingest-and-extract capability, differing mainly in which fields they wanted.",
      choice: "Build a shared, reusable platform whose only per-project input is an extraction schema.",
      rationale: [
        "OCR, layout recovery and normalisation are the same work whatever field is being extracted.",
        "Improvements to shared stages reach every consumer at once.",
      ],
      tradeoffs: [
        "A platform has consumers, so changes need care. A regression affects every project at once.",
        "The schema interface has to be general enough for different projects without becoming vague.",
      ],
    },
    {
      title: "Schema-driven extraction",
      context: "Each consumer needs different fields, and the output has to be something an application can rely on structurally.",
      choice: "Define the target fields as a schema per use case and drive the LLM extraction stage from it.",
      rationale: [
        "New use cases mostly mean a new schema, not new pipeline code.",
        "Consumers receive output in a known shape.",
      ],
      tradeoffs: [
        "The quality of the schema (field names, descriptions) directly affects extraction quality.",
      ],
    },
    {
      title: "Two integration surfaces: REST API and direct module",
      context: "Some consuming projects are separate services. Others are Python applications that can embed the pipeline.",
      choice: "Expose the platform through a FastAPI REST API and as an importable Python module.",
      rationale: [
        "Services integrate over the network without sharing a runtime.",
        "In-process consumers avoid a network hop and a separate deployment.",
      ],
      tradeoffs: ["Two surfaces to keep consistent and versioned."],
    },
    {
      title: "Blue-green deployment",
      context: "Other projects depend on the platform, so a broken deploy affects more than one team.",
      choice: "Deploy each new version beside the running one and switch traffic only when the new version is healthy.",
      rationale: [
        "Switching traffic avoids downtime during releases.",
        "Rollback means switching back to an environment that is still running.",
      ],
      tradeoffs: ["Two environments run during a release, which costs extra resources."],
    },
  ],

  challenges: [
    {
      title: "Reading order on complex layouts",
      problem: "Raw OCR output from multi-column pages and tables does not follow the order a person reads in. Fields that belong together end up far apart in the text.",
      cause: "OCR reports text by position on the page, not by logical flow.",
      solution: "A dedicated layout and reading-order stage before normalisation and extraction, so the LLM only ever sees ordered text.",
      outcome: "Extraction works on coherent text instead of untangling layout and extracting fields in one step.",
    },
    {
      title: "Serving several projects from one pipeline",
      problem: "Each consumer had its own field list and integration style. Hard-coding either would have turned the platform back into per-project code.",
      solution: "Kept per-project knowledge in the extraction schema, and offered both a REST API and a module interface.",
      outcome: "About two to three internal projects reuse the same pipeline.",
    },
    {
      title: "Shipping changes to a shared platform",
      problem: "Every release affects every consumer.",
      solution: "Built the GitLab CI/CD pipeline end-to-end with blue-green deployment.",
      outcome: "Releases switch traffic to a healthy new environment, and rollback is a switch back.",
    },
  ],

  implementation: [
    {
      title: "Pipeline",
      body: [
        "Each stage takes the previous stage's output and adds one kind of structure. Ingestion accepts the PDF. OCR (Azure Document Intelligence) produces positioned text. The layout stage recovers reading order. Normalisation produces a consistent document representation. The extraction stage runs the LLM against the use case's schema.",
      ],
    },
    {
      title: "Integration",
      body: [
        "FastAPI exposes the platform to networked consumers. The same pipeline is importable as a Python module for in-process use. The NHAI integration uses it to extract RFP structure and 25–30 fields per RFP, then checks the extracted values against predefined templates.",
      ],
    },
    {
      title: "Delivery",
      body: [
        "I built the GitLab CI/CD pipeline end-to-end. Deployments are blue-green: the new version comes up in an idle environment, traffic moves once it is healthy, and the previous environment stays available for rollback.",
      ],
    },
  ],

  results: {
    intro: [
      "This platform's outcomes are about reuse and scale, not speed. No accuracy, latency or time-saving figures are claimed because none were formally measured.",
    ],
    metrics: [
      { label: "Document size handled", value: "200–300", unit: "pages", context: "Typical documents processed by the pipeline.", evidence: "scope" },
      { label: "Fields per NHAI RFP", value: "25–30", unit: "fields", context: "Extracted per RFP, then checked against predefined templates.", evidence: "scope" },
      { label: "Internal projects reusing the platform", value: "≈2–3", unit: "projects", context: "Adoption across Silver Touch projects.", evidence: "observed" },
      { label: "Team led", value: "4–5", unit: "people", context: "Engineers on the platform.", evidence: "scope" },
    ],
  },

  lessons: [
    {
      title: "Put the variation in data, not code",
      body: "The platform stayed reusable because what differs between projects, the fields, lives in a schema. Everything else is the same code path for every consumer.",
    },
    {
      title: "Deployment strategy is part of the architecture",
      body: "Once other teams depend on a service, how it is released matters as much as how it is built. Blue-green deployment was a requirement that came from having consumers.",
    },
  ],

  stack: [
    { purpose: "Programming", items: [{ name: "Python", use: "Pipeline and services" }] },
    { purpose: "Backend", items: [
      { name: "FastAPI", use: "REST API for consuming services" },
      { name: "Celery, RabbitMQ", use: "Asynchronous ingestion and extraction workers" },
    ] },
    { purpose: "AI / ML", items: [
      { name: "Azure Document Intelligence", use: "OCR and layout signals" },
      { name: "Azure OpenAI", use: "Schema-driven field extraction" },
      { name: "Dense + sparse embeddings", use: "Hybrid retrieval with rank fusion" },
    ] },
    { purpose: "Databases & caching", items: [
      { name: "PostgreSQL", use: "Documents, jobs, schemas and results" },
      { name: "Milvus", use: "Vector store" },
      { name: "Neo4j", use: "Document structure graph" },
      { name: "MinIO", use: "PDFs, OCR output and intermediate results" },
      { name: "Redis", use: "Task results and locks" },
    ] },
    { purpose: "Deployment", items: [
      { name: "Docker", use: "Packaging" },
      { name: "GitLab CI/CD", use: "Build, test and blue-green deploy pipeline" },
    ] },
  ],

  evidence: [],
  related: { projects: ["parakh", "tender-ai"], articles: ["pdf-is-not-just-text"] },
  todo: [
    "Timeline: when did IDP start, and when was it first adopted?",
    "Which projects adopted it (names, if shareable)?",
    "Any measured accuracy, latency or effort savings, with the measurement method. Leave empty if not measured.",
    "Alternatives you genuinely considered (e.g. per-project pipelines, other OCR engines) and what you'd change today.",
  ],
};
