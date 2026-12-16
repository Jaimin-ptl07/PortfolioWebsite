import type { Project } from "../types";

const REPO = "https://github.com/Jaimin-ptl07/FinancialDocumentIntelligence";

export const fdi: Project = {
  slug: "financial-document-intelligence",
  title: "Financial Document Intelligence",
  shortTitle: "Financial Document Intelligence",
  subtitle:
    "An evidence-first research platform for the annual reports of Indian listed companies. A 22-stage ingestion DAG turns each PDF into financial facts that trace back to the page, and a LangGraph multi-agent system answers questions using only figures it has verified.",
  category: "Independent AI systems project",
  status: "Independent POC",
  role: "Sole architect and developer",
  timeline: "Jul – Dec 2026, ongoing",
  featured: true,
  order: 4,
  glyph: "fdi",
  focus: ["document", "retrieval", "llm", "backend"],
  card: {
    problem: "Annual reports bury financial statements in multi-page tables, notes and inconsistent layouts, and a number without its source is useless for financial work.",
    solution: "A content-addressed ingestion DAG, a Financial Object Graph projected into Postgres, and a LangGraph supervisor whose answers contain only figures verified by lookup.",
    impact: "Hybrid retrieval raised answer-in-context recall from 70.4% to 91.3%, and all 13 injected fault scenarios recovered without losing or repeating work.",
  },
  techSummary: ["Python 3.13", "FastAPI", "LangGraph", "Celery + RabbitMQ", "PostgreSQL 18", "Milvus (dense + BM25)", "Azure OpenAI", "Azure Document Intelligence", "Langfuse", "Next.js 16"],

  overview: [
    "Annual reports of listed companies hold structured financial data in an unstructured form. Statements run across pages, tables carry multi-level headers, units change between tables, and the number that matters is often explained in a note several pages later.",
    "FDI is a platform I designed and built alone. You upload several years of annual reports into a Company. Each Report goes through a 22-stage ingestion DAG: Azure Document Intelligence OCR, structure repair, a document tree and structure graph, standalone/consolidated basis detection, a hybrid retrieval index in Milvus, and a Financial Object Graph. That graph is projected into Postgres as Financial facts: 578 Concepts per Fiscal year and basis, each linked to the page and region it was read from, with restatements flagged.",
    "On top of that sits a research assistant. A LangGraph supervisor plans each question and hands the work to six specialists (research, verification, analytics, comparison, extraction and reporting). Every statement in an answer is a Claim tied to Evidence. Figures are verified by lookup, without a model. An answer is written from verified Claims only, and when nothing can be verified it says what was missing.",
    "Two rules run through the whole system. Financial arithmetic is done by deterministic code, never by a model. And no figure reaches an answer unless it has been checked against its source. Everything else (prompt and model versioning, evaluation, tracing, the audit log) exists to keep those two rules true while the system changes.",
  ],

  problem: {
    context: [
      "Financial values in annual reports are not independent facts. They add up to totals, carry over between statements, change meaning with their units and basis, and get restated a year later. An extractor that reads each value correctly in isolation can still produce a set of numbers that doesn't reconcile.",
      "LLM assistants make this worse in a specific way: they answer fluently with figures that look right. For financial work an answer is only useful if every number in it can be traced to a page, and if the system says plainly when it cannot answer.",
    ],
    who: "Analysts, auditors and researchers who need checkable figures and answers from Indian annual reports.",
    why: "Manual extraction is slow. Unverified automated answers are risky.",
    functional: [
      "File Reports under a Company identified by its CIN, and check each upload against the CIN printed inside it.",
      "OCR each Report, repair its structure, stitch tables across pages and detect standalone vs consolidated sections.",
      "Build Financial facts with provenance, flag restatements and keep both values when sources disagree.",
      "Compute Metrics (margins, growth, ROE, debt/equity and others) deterministically.",
      "Answer research questions with cited, verified figures, in a chat that remembers the conversation.",
      "Run user-defined extraction schemas across Reports, with draft dry runs, review and CSV/XLSX export.",
      "Export a Report's factsheet as JSON or as an XBRL instance document.",
    ],
    nonFunctional: [
      "Traceability: every fact and every answer figure links to its page and bounding region.",
      "Reproducibility: a stage re-run on the same input produces a byte-identical artefact.",
      "Durability: a killed worker, a broker outage or a database cut never loses or duplicates a request.",
      "Safe change: a prompt or model change goes live only after an eval shows no regression and an admin approves it.",
      "Auditability: who did what is recorded in the same transaction as the change.",
    ],
    constraints: [
      "Built and run by one person, on a laptop-sized Docker stack.",
      "Azure spend is real money, so every model call is cached by content, metered and capped.",
    ],
  },

  contribution: {
    designed: [
      "The whole architecture: the stage framework, the Financial Object Graph, the facts projection, the Evidence model, the agent runtime and supervisor, the answer policy, the LLMOps registry and the evaluation harnesses.",
      "28 architecture decision records, each with the options considered and their consequences.",
      "The modular-monolith layout: 13 business modules with import contracts enforced in CI.",
    ],
    implemented: [
      "The backend (FastAPI, Celery, LangGraph, SQLAlchemy/Alembic) and every ingestion stage.",
      "The Next.js frontend: Companies and Filings, the Research chat, Financials, Schemas & Extraction, Audit log, and Prompts & models.",
      "Hand-keyed ground truth, the S1 benchmark, Layer 7 user simulation, the tool-routing set and the failure matrix.",
      "Docker Compose stacks for development, laptop and production, CI, and the self-hosted Langfuse stack.",
    ],
    dependencies: [
      "Azure Document Intelligence for OCR with page coordinates.",
      "Azure OpenAI for section classification, Concept mapping, field extraction and the agents.",
      "BGE-small (BAAI/bge-small-en-v1.5), run locally on CPU, for embeddings.",
    ],
  },

  architecture: {
    intro: [
      "FDI is a modular monolith: one Python package, deployed as several processes. The API process admits requests and streams results. Two Celery worker pools do the slow work, one for ingestion stages and jobs, one for agent runs, so research load can never starve ingestion. Every queued request is written with an outbox row in the same transaction and published afterwards, so a crash between the two delays a request but never loses it.",
      "Postgres is the source of truth for anything relational or graph-shaped: the document registry, Financial facts, the structure graph, agent runs and checkpoints, the prompt/model registry and the audit log. MinIO holds the PDFs and every stage artefact, keyed by a hash of its inputs. Milvus holds one collection with a dense and a BM25 channel per chunk.",
    ],
    diagram: {
      id: "fdi-system",
      title: "Runtime topology",
      caption: "The services in the Compose stack. The API never does slow work itself: it writes the request and its outbox row in one transaction, and one of the two worker pools picks it up.",
      width: 1060,
      height: 530,
      groups: [{ label: "Models and observability", x: 10, y: 34, w: 860, h: 86 }],
      nodes: [
        { id: "langfuse", label: "Langfuse", sub: "self-hosted LLM traces", x: 20, y: 50, w: 170, kind: "control", detail: "Every model call is traced, with its prompt and reply, to a self-hosted Langfuse instance over plain OTLP. Sentry receives errors only, never prompt or answer content (ADR-0024)." },
        { id: "bge", label: "BGE-small", sub: "local embeddings, CPU", x: 230, y: 50, w: 170, kind: "model", detail: "BAAI/bge-small-en-v1.5 through fastembed: 384 dimensions, ONNX on CPU, loaded lazily on first use. It replaced Azure embeddings, so embedding costs nothing per call." },
        { id: "di", label: "Azure DI", sub: "OCR with page coordinates", x: 450, y: 50, w: 200, kind: "process", detail: "Azure Document Intelligence returns paragraphs, tables, cells and their bounding regions. Those coordinates are carried through every later stage and end up as the highlight in the PDF viewer." },
        { id: "aoai", label: "Azure OpenAI", sub: "model per operation", x: 670, y: 50, w: 190, kind: "model", detail: "Used by 14 operations: section classification, Concept mapping, field extraction, the agents and the eval judge. Which deployment, temperature and price each operation uses is a versioned model config in the registry." },
        { id: "ui", label: "Next.js 16 UI", sub: "fetch + SSE", x: 20, y: 190, w: 160, kind: "app", step: 1, detail: "Companies, Reports, Financials, the Research chat and admin screens. API types are generated from a committed OpenAPI snapshot, and the answer and agent activity stream in over server-sent events." },
        { id: "api", label: "FastAPI", sub: "JWT gate · /api/v1", x: 230, y: 190, w: 170, kind: "api", step: 2, detail: "159 HTTP operations behind an application-level JWT gate; only /auth, /health and /ready are public. Expensive requests go through one admission path with a rate limit and quota." },
        { id: "outbox", label: "Transactional outbox", sub: "relay + leases", x: 230, y: 320, w: 170, kind: "control", step: 3, detail: "A request and its outbox row commit together, then the API publishes the row. A separate relay publishes anything left unsent, with exponential backoff. Rows are locked FOR UPDATE SKIP LOCKED so nothing is published twice at once (ADR-0010)." },
        { id: "mq", label: "RabbitMQ", sub: "celery · fdi.agent", x: 230, y: 450, w: 170, kind: "process", step: 4, detail: "Two queues: celery for ingestion stages and jobs, fdi.agent for agent runs. Delivery is at least once, so every consumer is idempotent by lease." },
        { id: "ingest", label: "Ingestion worker", sub: "22-stage content-addressed DAG", x: 450, y: 250, w: 200, kind: "process", step: 5, detail: "A Celery prefork worker that runs one stage per task. Each stage's output is keyed by a hash of its inputs, so an unchanged input is a cache hit and never calls Azure or bills again." },
        { id: "minio", label: "MinIO", sub: "PDFs + every stage artefact", x: 820, y: 180, w: 220, kind: "store", step: 6, detail: "Source PDFs and every stage artefact at artifacts/{doc}/{stage}/v{version}/{input_hash}.json. Bumping a stage's version is how a backfill is done." },
        { id: "milvus", label: "Milvus", sub: "dense vectors + BM25", x: 820, y: 270, w: 220, kind: "store", step: 7, detail: "One collection with a dense BGE vector and a BM25 sparse vector per chunk, plus scalar fields for basis, kind, section and page so scoped searches are filtered inside Milvus." },
        { id: "postgres", label: "Postgres 18", sub: "facts · graph · runs · registry", x: 820, y: 360, w: 220, kind: "store", step: 8, detail: "The document registry, stage runs, Financial facts, the structure graph, agent runs and LangGraph checkpoints, the prompt/model registry, usage ledger and audit log. Agent events are rows announced with NOTIFY, which the API turns into SSE." },
        { id: "agent", label: "Agent worker", sub: "LangGraph supervisor", x: 450, y: 410, w: 200, kind: "process", step: 9, detail: "A separate Celery pool that runs agent graphs. A run holds a lease, pins its prompt and model versions, and checkpoints every step to Postgres, so a killed worker resumes from the last step without repeating tool calls." },
        { id: "redis", label: "Redis", sub: "results · rate limits", x: 820, y: 450, w: 220, kind: "store", detail: "Celery's result backend and the rate-limit counters." },
      ],
      edges: [
        { from: "ui", to: "api" },
        { from: "api", to: "outbox", fromSide: "b", toSide: "t", label: "one transaction" },
        { from: "outbox", to: "mq", fromSide: "b", toSide: "t", label: "publish" },
        { from: "mq", to: "ingest", fromSide: "r", toSide: "l" },
        { from: "mq", to: "agent", fromSide: "r", toSide: "l" },
        { from: "ingest", to: "di", fromSide: "t", toSide: "b" },
        { from: "ingest", to: "aoai", fromSide: "r", toSide: "b" },
        { from: "ingest", to: "minio", fromSide: "r", toSide: "l" },
        { from: "ingest", to: "milvus", fromSide: "r", toSide: "l" },
        { from: "ingest", to: "postgres", fromSide: "r", toSide: "l" },
        { from: "agent", to: "milvus", fromSide: "r", toSide: "l" },
        { from: "agent", to: "postgres", fromSide: "r", toSide: "l" },
        { from: "agent", to: "aoai", fromSide: "r", toSide: "b", kind: "control" },
      ],
    },
    notes: [
      {
        title: "Provenance end to end",
        body: "OCR coordinates are carried through structure repair, the document tree, chunking and the facts branch. Evidence ids name a location in one Report version (a passage, a table cell, a note, a statement line or a fact), never how it was found. So a citation recorded in an answer months ago can still be opened and checked against its full context.",
      },
      {
        title: "Production shape",
        body: "In production only the Caddy edge proxy publishes ports; CI checks this when it renders the Compose files. Images are built for two architectures and pushed to GHCR from main. A laptop overlay runs the same stack with one worker for both queues and memory limits on every service.",
      },
    ],
    views: [
      {
        heading: "Ingestion: PDF to Financial facts",
        intro: [
          "Every stage implements the same three-field protocol (name, version, dependencies) and an async run. The framework owns everything else: hashing, caching, persistence, usage metering and scheduling the next stages. Two branches leave the shared trunk. The retrieval branch builds the search index the agents read. The facts branch builds the Financial Object Graph that the Financial facts are projected from.",
        ],
        diagram: {
          id: "fdi-dag",
          title: "The 22-stage ingestion DAG",
          caption: "Stages grouped by what they produce: the shared trunk, the retrieval branch and the facts branch that builds the Financial Object Graph. Only three stages call a model (OCR, section classification and Concept mapping), and all three are cached by input hash, so re-processing an unchanged Report costs nothing.",
          width: 1060,
          height: 500,
          groups: [
            { label: "Retrieval", x: 300, y: 170, w: 440, h: 220 },
            { label: "Facts", x: 740, y: 170, w: 318, h: 310 },
          ],
          nodes: [
            { id: "pdf", label: "Report PDF", sub: "upload to a Company", x: 20, y: 60, w: 120, kind: "source", step: 1, detail: "Intake checksums, de-duplicates and versions the PDF, stores it in MinIO and dispatches the root stage." },
            { id: "ocr", label: "ocr", sub: "Azure DI", x: 170, y: 60, w: 110, kind: "process", step: 2, detail: "The root stage. Paragraphs with roles and spans, tables with cells and bounding regions, sections and figures. One usage event per page is recorded for billing." },
            { id: "docstruct", label: "Document structure", sub: "structure · normalize · ast", x: 310, y: 60, w: 190, kind: "process", step: 3, detail: "structure removes running headers and footers and stitches tables split across pages. normalize builds a clean text representation, and ast builds the document tree with tables attached to their sections." },
            { id: "geom", label: "Geometry & basis", sub: "graph · provenance · basis", x: 530, y: 60, w: 200, kind: "process", step: 4, detail: "graph builds the Document → Section → Paragraph/Table structure graph. provenance maps every node back to page coordinates. basis finds the standalone and consolidated regions of the Report, so later stages never mix the two." },
            { id: "minio", label: "MinIO", sub: "artefacts keyed by hash", x: 880, y: 60, w: 160, kind: "store", detail: "Every stage writes one JSON artefact keyed by stage, version and input hash. A rerun with the same inputs finds the key and skips the stage body entirely." },
            { id: "side", label: "Side branches", sub: "ontology · quality · knowledge", x: 20, y: 190, w: 250, kind: "process", detail: "ontology maps headings to canonical concepts, quality checks the tree, the tables and balance-sheet reconciliation, and knowledge consolidates them per document. graph_load writes the structure graph into Postgres, linking pairs figures with captions, and issuer reads the CIN the Report prints." },
            { id: "semantic", label: "semantic", sub: "LLM: section type", x: 310, y: 190, w: 190, kind: "model", step: 5, detail: "One Azure OpenAI call per section, classifying it as balance sheet, income statement, cash flow, notes, MD&A, auditor's or directors' report. A content-filter rejection degrades that one section to OTHER, but more than 5% failures fails the stage, so an outage is never cached." },
            { id: "retrieval", label: "Retrieval index", sub: "chunks · embedding · index", x: 530, y: 190, w: 200, kind: "process", step: 6, detail: "Section chunks plus one card per table. A table card is a location summary (note, statement, basis, unit, columns and row labels), not the data: values are read at prompt time. Embedded with BGE-small and upserted into Milvus." },
            { id: "milvus", label: "Milvus", sub: "dense vector + BM25", x: 530, y: 320, w: 200, kind: "store", step: 7, detail: "Collection v3 declares a BM25 function over an analysed text field next to the dense vector, with basis and kind as filterable scalars. Company and Fiscal year are not stored: they resolve to document ids in Postgres at query time, so a correction never leaves stale rows." },
            { id: "stmt", label: "Statement index", sub: "faces + note windows", x: 750, y: 190, w: 150, kind: "process", step: 8, detail: "statement_index finds the statement face pages per basis by their table content. note_index maps each note reference to its text window, title and tables." },
            { id: "fogobj", label: "fog_objects", sub: "lines, values, no LLM", x: 910, y: 190, w: 145, kind: "process", step: 9, detail: "Deterministic graph objects: statement lines, values for the current and comparative years, and the note each line refers to. Amounts are parsed in code, including lakh/crore grouping and bracketed negatives." },
            { id: "fogmap", label: "fog_mapping", sub: "memory, lexical, LLM", x: 910, y: 300, w: 145, kind: "model", step: 10, detail: "Maps each line to a Concept: first from mapping memory, then by lexical match, and only then with Azure OpenAI. The model labels lines; it never produces a value. This is the only billed stage in the facts branch." },
            { id: "fogreason", label: "fog_reason", sub: "compose · validate", x: 750, y: 300, w: 150, kind: "control", step: 11, detail: "Composition, validation and calibration over the mapped graph. When several lines claim one Concept it arbitrates, and it checks totals against their components." },
            { id: "facts", label: "Financial facts", sub: "Postgres projection", x: 750, y: 410, w: 150, kind: "store", step: 12, detail: "Observations and facts per Concept × Fiscal year × basis, projected from the graph artefacts. Drop the tables and a backfill rebuilds the same rows with the same ids (ADR-0006)." },
            { id: "issuer", label: "issuer", sub: "reads printed CIN", x: 910, y: 410, w: 145, kind: "process", detail: "Reads the CIN printed in the Report and files it under its Company. Projection needs both this and fog_reason, so whichever finishes second triggers it." },
          ],
          edges: [
            { from: "pdf", to: "ocr" },
            { from: "ocr", to: "docstruct" },
            { from: "docstruct", to: "geom" },
            { from: "ocr", to: "side", fromSide: "b", toSide: "t" },
            { from: "docstruct", to: "semantic", fromSide: "b", toSide: "t" },
            { from: "geom", to: "retrieval", fromSide: "b", toSide: "t" },
            { from: "semantic", to: "retrieval", fromSide: "r", toSide: "l" },
            { from: "retrieval", to: "milvus", fromSide: "b", toSide: "t" },
            { from: "geom", to: "stmt", fromSide: "r", toSide: "t" },
            { from: "stmt", to: "fogobj", fromSide: "r", toSide: "l" },
            { from: "fogobj", to: "fogmap", fromSide: "b", toSide: "t" },
            { from: "fogmap", to: "fogreason", fromSide: "l", toSide: "r" },
            { from: "fogreason", to: "facts", fromSide: "b", toSide: "t" },
            { from: "issuer", to: "facts", fromSide: "l", toSide: "r", kind: "control" },
          ],
        },
        notes: [
          {
            title: "Why the split matters",
            body: "Ingestion is document-shaped and cached forever. Extraction against a user's schema is a separate queued job that reads the cached artefacts, groups fields into retrieval units and makes one retrieval and one model call per unit. Changing a schema never re-runs ingestion.",
          },
        ],
      },
      {
        heading: "Answering a research question",
        intro: [
          "The supervisor is a LangGraph state graph: context → understand → scope → plan → research → verify → synthesize → record. The model is used to understand the question, to let each specialist choose its tools, and to write the final prose. Scope resolution, period arithmetic, figure verification and the answer check are code.",
        ],
        diagram: {
          id: "fdi-agents",
          title: "Supervisor graph and verification",
          caption: "Specialists propose Claims through tools backed by deterministic services. Verification checks each figure by lookup and recomputation, without a model. The writer sees only verified Claims, and its text is checked again before it is streamed.",
          width: 1060,
          height: 440,
          groups: [{ label: "Services", x: 430, y: 344, w: 620, h: 86 }],
          nodes: [
            { id: "q", label: "Question", sub: "Research chat", x: 20, y: 60, w: 140, kind: "app", step: 1, detail: "Posted to a Conversation. The API writes the message, the agent run and its outbox row in one transaction and answers 202 with the run id." },
            { id: "ctx", label: "context", sub: "history + Claims", x: 195, y: 60, w: 125, kind: "process", step: 2, detail: "Reads the Conversation's recent messages and the Claims already verified in it, so a follow-up can lean on the previous answer." },
            { id: "und", label: "understand", sub: "1 model call", x: 355, y: 60, w: 135, kind: "model", step: 3, detail: "Classifies the request and names the Companies, Fiscal years and basis it is about, as a typed output." },
            { id: "scope", label: "scope", sub: "Company, years, basis", x: 525, y: 60, w: 140, kind: "process", step: 4, detail: "Resolves Companies through the CIN registry, tolerating misspellings and acronyms. An ambiguous Company becomes a clarifying question. Relative periods such as 'last financial year' are computed in code against the Fiscal years the Company actually has." },
            { id: "plan", label: "plan", sub: "validated tasks", x: 700, y: 60, w: 120, kind: "control", step: 5, detail: "Builds agent tasks for the specialists. The plan is validated in pure code before anything runs." },
            { id: "spec", label: "Specialist agents", sub: "research · analytics · comparison", x: 650, y: 210, w: 280, kind: "model", step: 6, detail: "Six specialists, each with its own prompt and only the tools it may call. Each turn is one model call, then the requested tool calls. Every call is recorded per run, step and call id, so a resumed run skips calls it already made. Write tools pause the run for the user's approval." },
            { id: "verify", label: "verify", sub: "lookup, no model", x: 425, y: 210, w: 165, kind: "control", step: 7, detail: "Seven checks per figure: the Evidence exists, and Company, Fiscal year, basis, unit, value and reconciliation all agree. A computed figure must equal the Metric recomputed from the facts. Only qualitative Claims get a model judgement, recorded as one. Key figures that fail get one more research round." },
            { id: "synth", label: "synthesize", sub: "from verified Claims", x: 230, y: 210, w: 165, kind: "model", step: 8, detail: "Writes the answer from numbered verified Claims, cited as [n]. Unverified Claims are listed apart, each with the reason it failed." },
            { id: "policy", label: "Answer policy", sub: "no unverified figure", x: 20, y: 210, w: 180, kind: "control", step: 9, detail: "Every figure in the written text must be a verified Claim's value at the precision printed. One violation discards the text and renders the verified Claims deterministically instead. With nothing verified, the answer states what is missing and why, never a guess." },
            { id: "session", label: "Research session", sub: "Findings, Evidence", x: 20, y: 360, w: 190, kind: "store", detail: "Findings, Evidence snapshots and results are saved, and can be exported or turned into a Research report." },
            { id: "ckpt", label: "Checkpoints", sub: "Postgres, every step", x: 230, y: 360, w: 180, kind: "store", detail: "LangGraph checkpoints in their own Postgres schema, written synchronously before the next step starts. A killed worker loses at most the step it was in." },
            { id: "ret", label: "Retrieval service", sub: "hybrid search, inspect", x: 440, y: 360, w: 190, kind: "process", detail: "One service for every retrieval path: dense, BM25, structural and cross-document. All return Evidence with location-based ids, and scope is enforced by the service, never by the caller's arguments." },
            { id: "factsvc", label: "Financial facts", sub: "facts, concept search", x: 650, y: 360, w: 180, kind: "store", detail: "get_financial_fact, history and comparisons over the projected facts. An unknown Concept tag is an error with did_you_mean suggestions, and find_concepts lets an agent search the 578 Concepts by an analyst's words." },
            { id: "calc", label: "Calculation engine", sub: "13 Metrics, exact decimals", x: 850, y: 360, w: 190, kind: "control", detail: "A closed catalogue of Metrics defined in code, computed in exact decimals in normalised units. A Metric that cannot be computed returns not_computable or not_comparable with the reason. A gap is never filled." },
          ],
          edges: [
            { from: "q", to: "ctx" },
            { from: "ctx", to: "und" },
            { from: "und", to: "scope" },
            { from: "scope", to: "plan" },
            { from: "plan", to: "spec", fromSide: "b", toSide: "t" },
            { from: "spec", to: "ret", fromSide: "b", toSide: "t" },
            { from: "spec", to: "factsvc", fromSide: "b", toSide: "t" },
            { from: "spec", to: "calc", fromSide: "b", toSide: "t" },
            { from: "spec", to: "verify", fromSide: "l", toSide: "r", label: "Claims" },
            { from: "verify", to: "synth", fromSide: "l", toSide: "r" },
            { from: "synth", to: "policy", fromSide: "l", toSide: "r" },
            { from: "policy", to: "q", fromSide: "t", toSide: "b", label: "SSE" },
            { from: "policy", to: "session", fromSide: "b", toSide: "t", label: "record" },
          ],
        },
      },
      {
        heading: "Changing a prompt or a model safely",
        intro: [
          "Prompts and model configs used to be constants in code, so changing one meant a deploy, and CI was the only safety net. The registry lets an admin change them without a deploy, but keeps a gate in its place: a draft goes live only after an eval on the same items shows no drop, and an admin approves it.",
        ],
        diagram: {
          id: "fdi-llmops",
          title: "Prompt and model registry",
          caption: "A draft is evaluated against live on the same items and approved by an admin. Runs pin the versions they start with, so no answer mixes two versions. Every call is priced, capped and traced.",
          width: 1060,
          height: 400,
          nodes: [
            { id: "edit", label: "Prompts & models", sub: "admin screen or code", x: 20, y: 60, w: 160, kind: "app", step: 1, detail: "An admin edits a prompt or an operation's model config on the Prompts & models screen. A prompt changed in code becomes a 'from code' draft on the local environment." },
            { id: "draft", label: "Draft", sub: "one per name", x: 215, y: 60, w: 140, kind: "store", step: 2, detail: "Prompt versions and model configs are rows in Postgres, with at most one live and one draft per name, enforced by partial unique indexes." },
            { id: "eval", label: "llm_eval job", sub: "live vs draft, same items", x: 390, y: 60, w: 180, kind: "process", step: 3, detail: "Runs both sides in one eval run. Agent operations run the supervisor on S1 benchmark items; Concept mapping runs the fog_mapping stage on the ground-truth Reports. Evals are read-only, one at a time, deadline-bound and charged to the admin's daily spend cap." },
            { id: "gate", label: "Gate", sub: "strict no-drop", x: 605, y: 60, w: 170, kind: "control", step: 4, detail: "Per kind, no drop in accuracy, citation validity or completion rate, and no item that live got right and the draft got wrong. There is no tolerance and no override. The LLM judge is shown but never gates. Evidence goes stale when live changes or the draft is edited." },
            { id: "approve", label: "Admin approves", sub: "audited", x: 810, y: 60, w: 170, kind: "app", step: 5, detail: "Only an admin can approve, and every draft, eval, approval, discard and rollback is an audit event." },
            { id: "live", label: "Live version", sub: "prompt hash + model", x: 810, y: 200, w: 170, kind: "store", step: 6, detail: "The API hears an approval at once over LISTEN/NOTIFY; workers poll every 30 seconds. If the registry is unreadable a process serves its cached live set for about five minutes, then the in-code prompts. It never falls back to a draft." },
            { id: "pin", label: "Run pins versions", sub: "agent, stage, extraction", x: 590, y: 200, w: 190, kind: "process", step: 7, detail: "An agent run pins its prompt and model versions when it is claimed and stores the pin. A resume re-pins exactly those versions, checked by hash." },
            { id: "policy", label: "Model-call policy", sub: "timeout · retry · budget", x: 375, y: 200, w: 180, kind: "control", step: 8, detail: "Every model call goes through one policy: timeout, bounded retries with backoff (honouring Retry-After), and the run's budget." },
            { id: "aoai", label: "Azure OpenAI", sub: "pinned deployment", x: 170, y: 200, w: 170, kind: "model", step: 9, detail: "The deployment, model family and temperature come from the pinned model config." },
            { id: "ledger", label: "Usage ledger", sub: "cost, daily spend cap", x: 170, y: 330, w: 170, kind: "store", step: 10, detail: "Each call is recorded with its operation, prompt version and hash, model config version and cost in USD. Approval refuses a model config with no prices." },
            { id: "bench", label: "Benchmarks", sub: "S1 · FOG truth", x: 20, y: 200, w: 130, kind: "source", detail: "The hand-keyed benchmark items and ground-truth Reports an eval runs on." },
            { id: "lf", label: "Langfuse", sub: "traces + run scores", x: 375, y: 330, w: 180, kind: "store", detail: "Generation spans with content, and run-quality scores per agent run." },
            { id: "prod", label: "Promote to prod", sub: "export / import bundle", x: 810, y: 330, w: 170, kind: "process", detail: "Approve locally, then export the approved versions with their eval evidence and import them on production at the same name, number and hash. Production refuses drafts, evals and approvals." },
          ],
          edges: [
            { from: "edit", to: "draft" },
            { from: "draft", to: "eval" },
            { from: "eval", to: "gate" },
            { from: "gate", to: "approve" },
            { from: "approve", to: "live", fromSide: "b", toSide: "t" },
            { from: "live", to: "pin", fromSide: "l", toSide: "r" },
            { from: "pin", to: "policy", fromSide: "l", toSide: "r" },
            { from: "policy", to: "aoai", fromSide: "l", toSide: "r" },
            { from: "aoai", to: "ledger", fromSide: "b", toSide: "t" },
            { from: "policy", to: "lf", fromSide: "b", toSide: "t", label: "trace" },
            { from: "bench", to: "eval", fromSide: "t", toSide: "b", kind: "control" },
            { from: "live", to: "prod", fromSide: "b", toSide: "t", label: "export" },
          ],
        },
      },
      {
        heading: "Code organisation",
        intro: [
          "The backend is 13 business modules in a fixed order. A module imports only from the modules below it, and only through their public API. Every module's domain package is pure: no I/O, configuration, clock or randomness. 33 import-linter contracts enforce this in CI.",
        ],
        diagram: {
          id: "fdi-modules",
          title: "Thirteen modules, one direction",
          caption: "Lowest first. An arrow points from a module to the next one up; each module may import from any module before it, never after.",
          width: 1040,
          height: 290,
          conceptual: true,
          nodes: [
            { id: "m1", label: "identity", sub: "users, JWT", x: 20, y: 60, w: 125, step: 1, detail: "Users, password hashing, access and refresh tokens. There is no self-signup: accounts are created from the CLI." },
            { id: "m2", label: "audit", sub: "append-only events", x: 165, y: 60, w: 125, kind: "store", step: 2, detail: "An append-only record of who did what, written in the same transaction as the change (ADR-0018)." },
            { id: "m3", label: "llmops", sub: "registry, traces", x: 310, y: 60, w: 125, kind: "control", step: 3, detail: "The prompt and model registry, the eval gate, call metadata and Langfuse tracing." },
            { id: "m4", label: "usage", sub: "cost ledger", x: 455, y: 60, w: 125, step: 4, detail: "OCR and LLM usage events, costs and the daily spend cap." },
            { id: "m5", label: "jobs", sub: "admission, outbox", x: 600, y: 60, w: 125, kind: "control", step: 5, detail: "One admission path for expensive requests, API jobs with leases, the outbox and its dispatcher." },
            { id: "m6", label: "documents", sub: "intake + DAG", x: 745, y: 60, w: 125, step: 6, detail: "Intake, the stage framework and resolver, and the structure stages." },
            { id: "m7", label: "companies", sub: "CIN registry", x: 890, y: 60, w: 125, step: 7, detail: "Companies identified by CIN, Fiscal years, Workspaces, and filing Reports under the right Company." },
            { id: "m8", label: "facts", sub: "FOG, facts, Metrics", x: 890, y: 200, w: 125, kind: "store", step: 8, detail: "The Financial Object Graph stages, the facts projection, concept search and the Calculation engine." },
            { id: "m9", label: "retrieval", sub: "Milvus, Evidence", x: 745, y: 200, w: 125, step: 9, detail: "Chunks, embedding and index stages, hybrid search, the structure graph store and the unified Evidence service." },
            { id: "m10", label: "extraction", sub: "schemas, runs", x: 600, y: 200, w: 125, step: 10, detail: "Immutable schema versions, extraction runs across Reports, dry runs, review and export." },
            { id: "m11", label: "agents", sub: "runtime, tools", x: 455, y: 200, w: 125, kind: "model", step: 11, detail: "The agent run lifecycle, budgets, leases, approvals, checkpointer, events, Claims, verification checks and the tool registry." },
            { id: "m12", label: "research", sub: "supervisor, chat", x: 310, y: 200, w: 125, kind: "model", step: 12, detail: "The supervisor graph, Conversations, Research sessions and reports." },
            { id: "m13", label: "evaluation", sub: "benchmarks", x: 165, y: 200, w: 125, kind: "control", step: 13, detail: "Ground-truth scoring, the S1 and Layer 7 harness domain code and reports. It sits on top so that it can use everything and nothing depends on it." },
          ],
          edges: [
            { from: "m1", to: "m2" },
            { from: "m2", to: "m3" },
            { from: "m3", to: "m4" },
            { from: "m4", to: "m5" },
            { from: "m5", to: "m6" },
            { from: "m6", to: "m7" },
            { from: "m7", to: "m8", fromSide: "b", toSide: "t" },
            { from: "m8", to: "m9", fromSide: "l", toSide: "r" },
            { from: "m9", to: "m10", fromSide: "l", toSide: "r" },
            { from: "m10", to: "m11", fromSide: "l", toSide: "r" },
            { from: "m11", to: "m12", fromSide: "l", toSide: "r" },
            { from: "m12", to: "m13", fromSide: "l", toSide: "r" },
          ],
        },
        notes: [
          {
            title: "Restructured without changing behaviour",
            body: "The move to modules was done with the routes, the OpenAPI document, the ORM metadata and the stage registry frozen as snapshots, so the tests proved nothing observable had changed.",
          },
        ],
      },
    ],
  },

  decisions: [
    {
      title: "Code computes, the model labels",
      context: "Margins, growth rates and ratios must be exact and reproducible. The first /ask baseline answered 0 of 10 calculation questions when the model did the arithmetic itself.",
      choice: "All financial arithmetic is done by a Calculation engine with a closed catalogue of Metrics defined in code, in exact decimals over Financial facts. In the facts branch, amounts are parsed in code and the model only maps a line to a Concept. An agent requests a Metric and explains it; it never does the sum (ADR-0007).",
      rationale: [
        "A Metric computed in code from tagged inputs is exact and repeatable, and a wrong one traces to a wrong input.",
        "Refusal is a result: not_computable names the missing Concept and year, not_comparable names the rule that failed (basis, unit, period end or a restated input).",
        "Verification can recompute any figure an agent states.",
      ],
      tradeoffs: [
        "A question outside the catalogue gets 'not a Metric FDI computes' until someone adds one in a reviewed pull request.",
        "Every Metric needs a formula over Concepts, with ordered alternatives where the taxonomy has two homes for one figure.",
      ],
      alternatives: [
        { option: "Let the model compute from retrieved facts", note: "Flexible, but unverifiable and measurably wrong: 0 of 10 in the baseline." },
        { option: "Free-form formulas from the caller", note: "Moves formula authorship out of code review, so 'operating margin' would mean whatever the last caller said. Later added in a narrow form, calculate_formula, whose result verification re-derives from the facts." },
      ],
    },
    {
      title: "Evidence-first answers: only verified Claims reach the answer",
      context: "A fluent answer with one wrong figure is worse than no answer for financial work, and asking the model to be careful is not a control.",
      choice: "Every statement is a Claim tied to Evidence. Figures are verified by seven lookup checks, without a model. The writer sees only verified Claims, and a pure answer policy rejects any figure in its text that is not one of them (ADR-0012, ADR-0019).",
      rationale: [
        "The guarantee lives in code that can be unit-tested, not in a prompt.",
        "Wrong scope (Company, year, basis or unit) is 'unsupported', a different value is 'contradicted', and neither ever reaches the prose.",
        "The chat streams only answers that passed the policy, so a user never sees text that is later withdrawn.",
      ],
      tradeoffs: [
        "Some correct answers are withheld because their Evidence could not be checked, which shows up as lower completion.",
        "Qualitative Claims still need a model judgement, which is recorded as a judgement and not presented as a lookup.",
      ],
    },
    {
      title: "A content-addressed, versioned stage DAG",
      context: "Twenty-two stages over large PDFs, three of them billed, are slow and costly to re-run. Iterating on one stage must not recompute the others.",
      choice: "Key every stage's artefact by stage, version and a hash of its inputs. A cache hit skips the stage body. Bumping a stage's version is the backfill mechanism. Artefacts are canonical JSON, so a rerun is byte-identical.",
      rationale: [
        "An unchanged input never calls Azure or bills again.",
        "Staleness is computed from recorded hashes and versions, so 'what needs re-running' is a query, not a guess.",
        "A stage test pins the facts-branch code, so a change in its logic forces a version decision.",
      ],
      tradeoffs: [
        "Artefacts accumulate in storage.",
        "Correctness depends on hashing everything that affects a stage. Schema- and registry-dependent stages fold that material into their key.",
      ],
    },
    {
      title: "Hybrid retrieval in one Milvus collection, Evidence by location",
      context: "Dense-only retrieval found the answer-bearing passage for 138 of 196 target fields. Financial documents are full of exact terminology that embeddings blur.",
      choice: "Declare a BM25 function next to the dense vector in one Milvus collection, fuse the two rankings with reciprocal rank fusion, and give every result a location-based Evidence id. Basis and kind are filterable scalars; Company and Fiscal year are resolved in Postgres at query time (ADR-0005).",
      rationale: [
        "Measured: answer-in-context recall rose from 70.4% to 91.3%.",
        "RRF combines ranks, so dense and BM25 scores never need calibrating against each other.",
        "The same passage found by both channels is one Evidence, and a cited id can be inspected again later.",
        "Correcting a Report's Company or Fiscal year never leaves stale rows in the index.",
      ],
      tradeoffs: [
        "Milvus cannot add a BM25 function to a live collection, so a schema change means a new collection and a reindex (embeddings stay cached).",
        "17 of 196 fields were still missed.",
      ],
    },
    {
      title: "LangGraph inside Celery, with an outbox and leases",
      context: "Agent runs are long, call slow external models and must survive worker crashes, broker outages and duplicate delivery without repeating side effects.",
      choice: "Celery is the durable execution boundary; LangGraph is the workflow inside it, checkpointed to Postgres. Every queued request goes through a transactional outbox, and every consumer holds a lease with a stale-lease sweep (ADR-0008, ADR-0010).",
      rationale: [
        "A crash between commit and publish delays a request by one relay tick at most. It is never stranded.",
        "A duplicate or superseded delivery writes nothing, because every write is conditional on the lease token.",
        "A resumed run skips tool calls it already recorded, so recovery repeats no work.",
        "Budgets, cancellation and approvals are enforced by the runtime between steps, not left to the model.",
      ],
      tradeoffs: [
        "One more service (the outbox relay) and one more table.",
        "Celery's rules have to be followed exactly: tasks are never async def, and no engine, pool or event loop is built at import time, because fork() copies them broken.",
      ],
      alternatives: [
        { option: "Publish inside the transaction", note: "A broker that accepted the message before a failed commit would deliver a request that does not exist." },
        { option: "CDC (Debezium)", note: "Production-grade, but a new piece of infrastructure for a one-table backlog." },
      ],
    },
    {
      title: "Financial facts are a rebuildable projection",
      context: "Facts must be queryable across Reports and years, but the record of how each value was derived lives in per-Report graph artefacts.",
      choice: "Project the graph artefacts, plus user-reviewed extracted values, into Postgres tables that nothing else writes. Row ids are UUIDv5 of the Observation's identity, values are NUMERIC parsed from the printed text, and one pure function picks the fact (ADR-0006).",
      rationale: [
        "Drop the tables and a backfill brings back the same rows with the same ids.",
        "The projection is lossless: on both TCS Reports, 605 facts matched the scorer's output exactly.",
        "The unit is read from the page and recorded with where it was read; an unread unit is 'unknown' and the Calculation engine refuses it.",
      ],
      tradeoffs: ["Two representations of the same data to keep in step, guarded by tests that compare them."],
    },
    {
      title: "Prompts and models versioned in Postgres, gated by eval and admin",
      context: "Changing a prompt or a model meant a deploy. Removing the deploy must not remove the safety net.",
      choice: "A registry of prompt versions and per-operation model configs. A draft goes live only after an in-process eval on the same items shows no drop on any kind, and an admin approves it. Runs pin versions; rollback is instant (ADR-0025).",
      rationale: [
        "No tolerance and no override: a regression on one item that live answered correctly blocks approval.",
        "Pinning means no answer mixes two prompt versions, even across a resume.",
        "Seeding the registry from the in-code prompts kept every artefact key byte-for-byte identical, so the rollout re-billed nothing.",
      ],
      tradeoffs: [
        "Evals cost real Azure spend, so they are capped by the admin's daily budget and run one at a time.",
        "Some operations (report writing, field extraction) have no eval and are approved on review alone.",
      ],
    },
    {
      title: "A modular monolith, enforced by contracts",
      context: "The backend had grown through dozens of slices, and the package layout no longer said who could depend on whom.",
      choice: "Reorganise into 13 business modules in a fixed order, each with a pure domain package, and enforce the order with 33 import-linter contracts in CI (ADR-0027).",
      rationale: [
        "One deployable and one transaction boundary, with the coupling rules of separate services.",
        "Pure domain code is fast to test and safe to reason about.",
      ],
      tradeoffs: ["Cross-module writes must go through the owning module, which adds some indirection."],
      alternatives: [{ option: "Microservices", note: "Network boundaries and distributed transactions for a one-person system with one database." }],
    },
  ],

  challenges: [
    {
      title: "Tables that span pages",
      problem: "Financial statements routinely continue across pages. OCR returns each page's fragment as a separate table, with headers sometimes repeated and sometimes missing.",
      solution: "A pure stitching rule in the structure stage, after Microsoft's vertical-merge heuristic. Two tables merge only if they are on adjacent pages, have the same column count, sit within 300 characters in reading order with nothing but page headers, footers and page numbers between them, and the second table either has no header of its own or repeats the first one's exactly. The merged table keeps both pages' bounding regions.",
      outcome: "Downstream stages see logical tables, not page fragments. The header check stops a same-shaped but different schedule, such as a prior-year comparative table, from being spliced on.",
    },
    {
      title: "Dense retrieval missed 58 of 196 fields",
      problem: "With dense-only retrieval, the passage holding the value was not retrieved for 58 of 196 target fields (70.4% answer-in-context recall).",
      diagnosis: "An A/B on a real Milvus instance over a fixed set of 196 fields.",
      solution: "Added a BM25 channel to the same collection and fused the rankings with reciprocal rank fusion.",
      outcome: "Recall rose to 179 of 196 (91.3%), recovering 41 of the 58 misses. Company-level fields went from 0 of 9 to 7 of 9.",
    },
    {
      title: "Row-level chunks flooded the reranker",
      problem: "One chunk per table row produced about 1,985 same-scored fragments. Embedding took about 18 minutes per document, and the fragments crowded each other out at rerank time.",
      solution: "One card per table instead: a location summary of note, statement, basis, unit, columns and row labels. The values are fetched from the table at prompt time, not indexed.",
      outcome: "767 cards. Embedding dropped to 210 seconds and recall held.",
    },
    {
      title: "Table cards built from the wrong column",
      problem: "Many extraction errors looked like 'wrong row' or 'wrong sign' mistakes by the model.",
      cause: "Indian statement tables start with a roman-numeral index column (I., VIII, XIII.). Row labels were read from column 0, so the cards were semantically empty and never retrieved.",
      solution: "Pick the label column as the one with the most descriptive cells (longer than three characters, with a space or a lowercase letter), a test that roman numerals deliberately fail.",
      outcome: "Field accuracy rose from 156 to 173 of 188. Most of the 'extraction' errors had been a retrieval bug.",
    },
    {
      title: "Agents guessed Concept tags",
      problem: "In the first Layer 7 user-simulation run, the research agent answered 'could not verify' for facts that existed.",
      diagnosis: "It was inventing tags (RFOGRS_total_income, BASICEPS) for a taxonomy of 578 opaque codes. An unknown tag came back as a bare not_found gap, the same answer as an undisclosed line, so the agent concluded the figure was missing.",
      solution: "A pure concept search behind a new find_concepts tool, and every fact and Metric tool now refuses an unknown name with did_you_mean suggestions instead of a gap. The fix went into the tools, not the prompts.",
      outcome: "Concept and Metric discovery, misspelled Company names and gap-aware answers were fixed in the same round from that run's failures.",
    },
    {
      title: "Derived figures answered with their inputs",
      problem: "Asked for TCS's net profit margin, the assistant verified revenue and profit and answered with those two numbers.",
      cause: "A lookup runs one Research task, but calculate_metric belonged to the Analytics agent, and the Research prompt forbade computing.",
      solution: "Research may call calculate_metric, and a new calculate_formula tool does exact signed sums, differences and ratios over facts. Its result carries a formula that verification parses and recomputes from the facts, so the computed figure itself verifies.",
      outcome: "Missing inputs are reported as gaps, so an uncomputable figure is stated as one instead of being approximated.",
    },
    {
      title: "The graph database was costing more than it gave",
      problem: "Structure graphs lived in Neo4j. A profile on 2026-12-05 found 32,085 nodes and 70,283 relationships for 5 Reports in a 19 MB store, on a container using 864 MiB of RAM.",
      diagnosis: "Only one-hop queries, no cross-Report edges, zero calls of the agent's structure tool in recorded runs, 10,024 duplicated node ids from concurrent loads, and synchronous reads blocking the event loop.",
      solution: "Moved the graph to two Postgres tables with a primary key and CHECK-constrained types, behind an async store, and reloaded existing Reports from their stored artefacts without OCR or Azure (ADR-0026).",
      outcome: "One fewer service, no duplicates, transactional deletes. A graph engine returns only for a concrete multi-hop need, one rung at a time.",
    },
    {
      title: "Restatements that weren't",
      problem: "The design said 'values that differ beyond rounding were restated'. Comparing TCS FY2024-25 with FY2025-26's comparative column flagged 58 differences.",
      diagnosis: "All 132 face lines agreed. Every one of the 58 differences was a note row whose label repeats across notes ('Loans', 'Others'): mapping noise, not a revision by the issuer.",
      solution: "A Restatement is now the same face line differing by more than half a printed step. Any other difference is recorded as 'sources differ', with both values kept.",
      outcome: "Restatement flags mean what they say, and a trend never silently mixes restated and original figures.",
    },
    {
      title: "Content filters on ordinary annual-report prose",
      problem: "Azure's content filter rejected normal paragraphs (POSH disclosures, safety incidents, geopolitical risk) with a 400, failing section classification and every stage after it.",
      solution: "Each section's call is guarded and degrades that section to OTHER. The degradation is bounded: more than 5% failed calls, or all of them, fails the stage and stores nothing.",
      outcome: "One flagged paragraph no longer fails a 1,000-section filing, and an outage can never be cached as an all-OTHER artefact.",
    },
  ],

  implementation: [
    {
      title: "The stage framework",
      body: [
        "A stage is a near-pure async transform. It reads upstream artefacts and injected services and returns a body. It owns no persistence, hashing or scheduling. The runner computes the input hash, checks the cache, runs the body on a miss, rejects NaN and infinity, stores canonical JSON, records usage on both the success and failure paths, and returns the successors to enqueue.",
        "A stage with several dependencies is dispatched once per finishing predecessor. If not every dependency is recorded yet it does nothing, and the last one to finish dispatches it again.",
      ],
      code: {
        language: "python",
        caption: "The whole stage contract (modules/documents/pipeline/stage.py)",
        source: `class Stage(Protocol):
    name: str
    version: int
    deps: tuple[str, ...]
    async def run(self, ctx: StageContext) -> object: ...

# artifact key: artifacts/{doc_id}/{stage}/v{version}/{input_hash}.json
# root stage:    input_hash = sha256(document.checksum)
# derived stage: input_hash = sha256("\\n".join(dep output hashes))`,
      },
    },
    {
      title: "Celery rules, each from a measured failure",
      body: ["Prefork workers reuse a process for many tasks and fork copies state without its threads. These rules are enforced by tests or lint, not by memory."],
      points: [
        "A task is def, never async def: Celery reports SUCCESS on an un-awaited coroutine.",
        "The correlation ID is bound in the sync wrapper before asyncio.run, because contextvars are copied in, not out, and cleared in finally so the next task cannot inherit it.",
        "No engine, pool or event loop is built at import time; the Celery app reads its settings lazily.",
        "Concurrency comes from configuration, never from a --concurrency flag.",
      ],
    },
    {
      title: "Hybrid retrieval and Evidence",
      body: [
        "Dense and BM25 hits are fused by rank. Ties are broken by id so results never depend on input order, and when both channels return the same chunk the more complete citation is kept. Every retrieval path (facts, hybrid search, structural lookups, cross-document fan-out) returns one Evidence shape whose id names a location in one Report version.",
      ],
      code: {
        language: "python",
        caption: "Reciprocal rank fusion as implemented (modules/retrieval/domain/chunks.py, abridged)",
        source: `_RRF_K = 60

def fuse(vector_hits, keyword_hits, *, k, rrf_k=_RRF_K):
    scores, richest = {}, {}
    for hits in (vector_hits, keyword_hits):
        for rank, hit in enumerate(hits, start=1):
            full_id = f"{hit['doc_id']}:{hit['chunk_id']}"
            scores[full_id] = scores.get(full_id, 0.0) + 1.0 / (rrf_k + rank)
            if full_id not in richest or _citation_richness(hit) > _citation_richness(richest[full_id]):
                richest[full_id] = hit
    ordered = sorted(scores, key=lambda fid: (-scores[fid], fid))  # deterministic ties
    return [{**richest[fid], "score": scores[fid]} for fid in ordered[:k]]

# Evidence ids:  {doc}:s{i}  {doc}:t{i}:r{row}:c{col}  {doc}:p{n}
#                {doc}:note:{basis}:{ref}  {doc}:fact:{basis}:{tag}`,
      },
    },
    {
      title: "The Calculation engine",
      body: [
        "Metrics are data in code: a name, a formula over Concepts with ordered alternatives, a unit and a period rule. The engine works in normalised absolute units with exact decimals, so a ratio of crore over lakh is still correct. Effective tax rate is (PBT − PAT) / PBT, which is independent of whether an issuer prints tax as a positive expense or a bracketed deduction.",
      ],
      code: {
        language: "python",
        caption: "One of the 13 catalogue Metrics (modules/facts/domain/calculation.py)",
        source: `Metric(
    "revenue_growth", "Revenue growth",
    "(revenue[t] - revenue[t-1]) / revenue[t-1] x 100",
    (_REVENUE, Input("revenue_prior", ("RFONET", "RFOGRS"), offset=-1)),
    numerator=(("revenue", 1), ("revenue_prior", -1)),
    denominator=(("revenue_prior", 1),), unit=MetricUnit.PERCENT,
)`,
      },
    },
    {
      title: "The answer policy",
      body: [
        "The last gate before a user sees anything. Every figure in the written answer must match a verified Claim at the precision it is printed, so '18.2%' matches 18.2203. Figures from the user's own question are allowed. Anything else and the model's text is thrown away and the verified Claims are rendered deterministically.",
      ],
      code: {
        language: "python",
        caption: "modules/agents/domain/answer_policy.py",
        source: `def enforce(answer, verified, *, lead="", allowed=()) -> PolicyOutcome:
    offending = unverified_figures(answer, verified, allowed)
    if not offending and answer.strip():
        return PolicyOutcome(answer.strip(), replaced=False)
    return PolicyOutcome(render_answer(verified, lead=lead), replaced=True,
                         offending=tuple(format(f, "f") for f in offending))`,
      },
    },
    {
      title: "Evaluation, in layers",
      body: [
        "Every number the project quotes is scored against hand-keyed ground truth read off the issuers' PDFs with a different extractor (pdftotext -table), so the pipeline is never scored against itself. Values are keyed as printed, never rescaled, and 'not reported' is recorded separately from 'missed'.",
      ],
      points: [
        "Pipeline scoring: Financial facts against the truth files for TCS, RIL and REMC.",
        "S1 (benchmark v0, 96 items): fact lookup, calculation, cross-company, note research and unanswerable questions through /ask, with accuracy, task completion, citation validity, Recall@K, MRR, latency and cost per completed task. An LLM judge is optional and never gates.",
        "Layer 7 user simulation (30 scenarios, 38 turns): 10 categories from factual to adversarial, 7 personas, multi-turn conversations run through the public API and scored deterministically.",
        "Tool routing (45 items): two or three questions per agent tool, scoring whether the right tool was called and that no write tool was.",
        "Failure matrix (13 scenarios): faults injected into the running stack, each with an expected outcome and a measured recovery time.",
      ],
    },
    {
      title: "Frontend",
      body: [
        "Next.js 16 with React 19, TypeScript, Tailwind CSS 4 and TanStack Query. API types are generated from a committed OpenAPI snapshot, and CI fails if they drift. The Research screen has three panes: Conversations, the thread, and an Evidence pane where pdf.js renders the source page with the cited regions highlighted. Answers carry citation chips, a verified-Claims list and a separate 'could not verify' section, and export to Markdown or CSV. A command palette, keyboard shortcuts and a design-token system complete it, and every screen passes an axe accessibility check.",
      ],
    },
    {
      title: "Quality gates",
      body: ["CI runs five jobs. Integration tests use testcontainers against real Postgres, MinIO and RabbitMQ."],
      points: [
        "Backend: ruff, mypy --strict, import-linter contracts, unit tests, a migration-drift check (alembic upgrade head then alembic check), integration tests.",
        "Frontend: lint, typecheck, API-type drift check, Vitest, production build.",
        "Compose: renders the dev, laptop and production stacks and checks that only the edge proxy publishes ports.",
        "Images: multi-architecture builds pushed to GHCR from main.",
      ],
    },
  ],

  results: {
    intro: [
      "All numbers come from the repository's own measurement documents, on a corpus of five Reports (TCS for two years, RIL, REMC and a distractor). They are proof-of-concept results on a small, hand-keyed truth set, not general accuracy claims, and FDI has no production users.",
      "The end-to-end /ask baseline was recorded on purpose before the agent system was built, so later changes could be compared with it. It is low, and it is shown here because it is what drove the agent work: verified facts, the Calculation engine, Concept search and gap-aware answers. The full re-run after those changes has not been recorded yet.",
    ],
    headline: [
      { label: "Answer-in-context recall, hybrid vs dense-only", before: 70.4, after: 91.3, unit: "%", better: "higher", decimals: 1, context: "138 → 179 of 196 target fields, A/B on a real Milvus.", evidence: "benchmark" },
      { label: "Field accuracy after the table-label fix", before: 156, after: 173, unit: "of 188", better: "higher", context: "Row labels read from the descriptive column instead of column 0.", evidence: "benchmark" },
      { label: "Injected fault scenarios passed", value: "13/13", unit: "scenarios", context: "Worst recovery 2.99 s. Nothing published twice, no tool call repeated.", evidence: "benchmark" },
      { label: "Ingestion stages", value: "22", unit: "stages", context: "Content-addressed DAG; three call a model, all cached by input.", evidence: "scope" },
    ],
    metrics: [
      { label: "Answer-in-context recall", before: 70.4, after: 91.3, unit: "%", better: "higher", decimals: 1, context: "Dense-only vs dense + BM25 + RRF, same 196 fields.", evidence: "benchmark" },
      { label: "Fields with the answer retrieved", before: 138, after: 179, unit: "of 196", better: "higher", context: "Same A/B.", evidence: "benchmark" },
      { label: "Field accuracy", before: 156, after: 173, unit: "of 188", better: "higher", context: "After reading table-card labels from the descriptive column.", evidence: "benchmark" },
      { label: "Chunks", before: 1985, after: 767, unit: "chunks", better: "lower", context: "Row fragments → one card per table (≈1,985 before).", evidence: "observed" },
      { label: "Embedding preparation", before: 1080, after: 210, unit: "s", better: "lower", context: "≈18 minutes → 210 seconds, recall held.", evidence: "observed" },
      { label: "Financial facts vs ground truth, TCS FY2025-26", value: "33 of 38", unit: "correct", context: "0 wrong, 5 missed, against face-level truth. The scorer and the Postgres projection agree exactly.", evidence: "benchmark" },
      { label: "Generalisation across issuers", value: "187/190", unit: "TCS fields", context: "RIL 186/190 on the same run. The basis fallback took RIL from 0 extracted fields to 186.", evidence: "benchmark" },
      { label: "Note-driven extraction, TCS P&L", value: "93.9%", unit: "precision", context: "31 of 33 values right, at 66.0% recall (31 of 47), with 9 model calls.", evidence: "benchmark" },
      { label: "Failure matrix", value: "13/13", unit: "passed", context: "LLM down or throttled, Postgres cut mid-run, Milvus or MinIO down, worker crash, duplicate delivery, cancel, runaway loop and more. Worst recovery 2.99 s.", evidence: "benchmark" },
      { label: "Tool selection, 2026-12-13 run", value: "98.8%", unit: "of items", context: "85 of 86 v0 items called the expected tools; 28 of 32 Layer 7 turns.", evidence: "benchmark", note: "Expectations were set from that run's correct answers, so this measures consistency, not an independent target." },
      { label: "/ask baseline accuracy (before the agent system)", value: "14.6%", unit: "of 96 items", context: "14 correct, 10.4% task completion, Recall@10 41.9%. Recorded 2026-11-26 as the starting point.", evidence: "benchmark" },
      { label: "/ask baseline latency", value: "14.4 s", unit: "P50", context: "P95 23.9 s, on the same baseline run with GPT-4.1 on Azure OpenAI. Cost ₹59.54 per completed task.", evidence: "benchmark" },
      { label: "Restatement check", value: "132/132", unit: "face lines agree", context: "TCS FY2024-25 vs FY2025-26's comparative column. The 58 apparent differences were note-row mapping noise.", evidence: "benchmark" },
      { label: "Taxonomy", value: "578", unit: "Concepts", context: "Each fact is a Concept × Fiscal year × basis, linked to its page.", evidence: "scope" },
      { label: "Architecture decisions", value: "28", unit: "ADRs", context: "Each with options considered and consequences.", evidence: "scope" },
      { label: "Backend modules", value: "13", unit: "modules", context: "159 HTTP operations. Module order enforced by 33 import-linter contracts.", evidence: "scope" },
    ],
    viz: ["fdi-recall", "fdi-embedding"],
    caveats: [
      "Ground truth covers statement faces only: every issuer's profit and loss plus TCS's consolidated balance sheet. Cash flows and note-level detail are not keyed yet, so there is no full accuracy baseline.",
      "Retrieval recall and field accuracy were measured on fixed field sets during development. They describe this corpus, not annual reports in general.",
      "The /ask baseline predates the agent system. The fixes made since have not been re-measured in a recorded full run.",
      "The agent load test has not been run, because each run spends Azure credit.",
      "FDI is an independent project with no production deployment or users.",
    ],
  },

  lessons: [
    {
      title: "Draw the probabilistic boundary on purpose",
      body: "Deciding exactly where model output stops and code starts was the most important design choice. Every later guarantee (exact Metrics, verified figures, the answer policy) depends on it.",
    },
    {
      title: "A refusal is a result",
      body: "not_computable, not_comparable, 'sources differ' and 'could not verify, here is what is missing' are first-class outputs. Making them explicit is what lets the system be strict without being useless.",
    },
    {
      title: "Put fixes in tools, not prompts",
      body: "When agents guessed Concept tags, a better prompt would have helped one model on one day. A search tool and did_you_mean errors fixed it for every agent, and they are testable.",
    },
    {
      title: "Measure before you believe a design",
      body: "The restatement rule, the row-level chunking and the graph database all looked right on paper, and measurement showed each was wrong. The repo's design documents record where measurement overturned them.",
    },
    {
      title: "Record a baseline before you build",
      body: "The 14.6% /ask baseline was uncomfortable to record, but every agent fix since was chosen from its failures and from the user-simulation run, not from intuition.",
    },
    {
      title: "Lexical retrieval still earns its place",
      body: "Adding BM25 recovered 41 of the 58 fields dense-only retrieval missed. In documents full of fixed financial terminology, keyword matching is worth keeping.",
    },
  ],

  stack: [
    { purpose: "Programming", items: [
      { name: "Python 3.13", use: "Backend, workers and CLIs (uv, ruff, mypy --strict)" },
      { name: "TypeScript", use: "Frontend" },
    ] },
    { purpose: "Backend", items: [
      { name: "FastAPI", use: "HTTP API, JWT gate, SSE" },
      { name: "Celery + RabbitMQ", use: "Stage DAG, jobs and agent runs on separate pools" },
      { name: "LangGraph", use: "Supervisor and specialist graphs, checkpointed" },
      { name: "SQLAlchemy + Alembic", use: "ORM and migrations, drift-checked in CI" },
      { name: "import-linter", use: "Module order and domain purity contracts" },
    ] },
    { purpose: "AI / ML", items: [
      { name: "Azure Document Intelligence", use: "OCR with bounding regions" },
      { name: "Azure OpenAI", use: "Section classification, Concept mapping, extraction, agents" },
      { name: "BGE-small (fastembed)", use: "Local 384-d embeddings on CPU" },
      { name: "BM25 + RRF", use: "Lexical channel and rank fusion" },
    ] },
    { purpose: "Databases & caching", items: [
      { name: "PostgreSQL 18", use: "Facts, structure graph, runs, checkpoints, registry, audit" },
      { name: "Milvus 2.6", use: "Dense + BM25 index" },
      { name: "MinIO", use: "Content-addressed artefacts" },
      { name: "Redis", use: "Celery results, rate limits" },
    ] },
    { purpose: "Infrastructure", items: [
      { name: "Langfuse (self-hosted)", use: "LLM traces and run scores" },
      { name: "OpenTelemetry + Sentry", use: "Errors and spans, content-free" },
    ] },
    { purpose: "Deployment", items: [
      { name: "Docker Compose", use: "Dev, laptop and production stacks" },
      { name: "Caddy", use: "The only public edge in production" },
      { name: "GitHub Actions + GHCR", use: "CI and multi-architecture images" },
    ] },
    { purpose: "Frontend", items: [
      { name: "Next.js 16 + React 19", use: "App Router UI" },
      { name: "TanStack Query + Tailwind CSS 4", use: "Data fetching and styling" },
      { name: "pdf.js", use: "Source pages with highlighted regions" },
      { name: "Playwright + Vitest", use: "End-to-end and unit tests" },
    ] },
  ],

  evidence: [
    { label: "Source code on GitHub", url: REPO, kind: "GitHub" },
    { label: "Architecture decision records (28)", url: `${REPO}/tree/main/docs/adr`, kind: "Docs" },
    { label: "The pipeline, end to end", url: `${REPO}/blob/main/docs/architecture/pipeline-end-to-end.md`, kind: "Docs" },
    { label: "Failure matrix report", url: `${REPO}/blob/main/docs/operations/failure-matrix/2026-11-29-s10.md`, kind: "Docs" },
    { label: "The /ask baseline", url: `${REPO}/blob/main/docs/groundtruth/benchmark/v0/baseline/README.md`, kind: "Docs" },
  ],
  related: { notes: ["dense-only-missed-58-fields", "llm-reads-code-calculates"], articles: ["vector-search-graphrag"] },
  todo: [
    "Screenshots of the Research chat, the Evidence pane and the Financials tab, if you want them shown (real captures only).",
    "Add the first full S1 and Layer 7 runs after the agent fixes once they are recorded, as the 'after' to the 14.6% baseline.",
    "Agent load test results, once it has been run.",
  ],
};
