// Import the rendercv function and all the refactored components
#import "@preview/rendercv:0.1.0": *

// Apply the rendercv template with custom configuration
#show: rendercv.with(
  name: "Ezz Abuzaid",
  footer: context { [#emph[Ezz Abuzaid -- #str(here().page())\/#str(counter(page).final().first())]] },
  top-note: [ #emph[Last updated in Dec 2026] ],
  locale-catalog-language: "en",
  page-size: "a4",
  page-top-margin: 0.55in,
  page-bottom-margin: 0.55in,
  page-left-margin: 0.6in,
  page-right-margin: 0.6in,
  page-show-footer: true,
  page-show-top-note: true,
  colors-body: rgb(0, 0, 0),
  colors-name: rgb(0, 79, 144),
  colors-headline: rgb(0, 79, 144),
  colors-connections: rgb(0, 79, 144),
  colors-section-titles: rgb(0, 79, 144),
  colors-links: rgb(0, 79, 144),
  colors-footer: rgb(128, 128, 128),
  colors-top-note: rgb(128, 128, 128),
  typography-line-spacing: 0.6em,
  typography-alignment: "justified",
  typography-date-and-location-column-alignment: right,
  typography-font-family-body: "Raleway",
  typography-font-family-name: "Raleway",
  typography-font-family-headline: "Raleway",
  typography-font-family-connections: "Raleway",
  typography-font-family-section-titles: "Raleway",
  typography-font-size-body: 10pt,
  typography-font-size-name: 30pt,
  typography-font-size-headline: 10pt,
  typography-font-size-connections: 10pt,
  typography-font-size-section-titles: 1.4em,
  typography-small-caps-name: false,
  typography-small-caps-headline: false,
  typography-small-caps-connections: false,
  typography-small-caps-section-titles: false,
  typography-bold-name: false,
  typography-bold-headline: false,
  typography-bold-connections: false,
  typography-bold-section-titles: false,
  links-underline: false,
  links-show-external-link-icon: false,
  header-alignment: left,
  header-photo-width: 3.5cm,
  header-space-below-name: 0.7cm,
  header-space-below-headline: 0.7cm,
  header-space-below-connections: 0.7cm,
  header-connections-hyperlink: true,
  header-connections-show-icons: true,
  header-connections-display-urls-instead-of-usernames: false,
  header-connections-separator: "",
  header-connections-space-between-connections: 0.5cm,
  section-titles-type: "with_full_line",
  section-titles-line-thickness: 0.5pt,
  section-titles-space-above: 0.35cm,
  section-titles-space-below: 0.2cm,
  sections-allow-page-break: true,
  sections-space-between-text-based-entries: 0.3em,
  sections-space-between-regular-entries: 1.2em,
  entries-date-and-location-width: 4.15cm,
  entries-side-space: 0.2cm,
  entries-space-between-columns: 0.1cm,
  entries-allow-page-break: false,
  entries-short-second-row: false,
  entries-summary-space-left: 0cm,
  entries-summary-space-above: 0.12cm,
  entries-highlights-bullet:  "•" ,
  entries-highlights-nested-bullet:  "•" ,
  entries-highlights-space-left: 0cm,
  entries-highlights-space-above: 0.12cm,
  entries-highlights-space-between-items: 0.12cm,
  entries-highlights-space-between-bullet-and-text: 0.5em,
  date: datetime(
    year: 2026,
    month: 12,
    day: 21,
  ),
)


= Ezz Abuzaid

  #headline([Software Engineer — measuring and improving AI systems])

#connections(
  [#connection-with-icon("location-dot")[Amman, Jordan]],
  [#link("mailto:ezzabuzaid@gmail.com", icon: false, if-underline: false, if-color: false)[#connection-with-icon("envelope")[ezzabuzaid\@gmail.com]]],
  [#link("tel:+962-7-9280-7794", icon: false, if-underline: false, if-color: false)[#connection-with-icon("phone")[+962 7 9280 7794]]],
  [#link("https://ezz.sh/", icon: false, if-underline: false, if-color: false)[#connection-with-icon("link")[ezz.sh]]],
  [#link("https://linkedin.com/in/ezzabuzaid", icon: false, if-underline: false, if-color: false)[#connection-with-icon("linkedin")[ezzabuzaid]]],
  [#link("https://github.com/ezzabuzaid", icon: false, if-underline: false, if-color: false)[#connection-with-icon("github")[ezzabuzaid]]],
)


== Summary

Software engineer since 2016, focused on measuring and improving AI systems. I build the tooling for it as open-source TypeScript. littlebit tunes hyperparameters by design of experiments, capricious evaluates retrieval, and DeepAgents runs agents with managed context. My foundation is compilers and code generation. At Phi Science I build health products, including Meddit, an AI clinical decision-support tool.

== Tuning and evaluation

#regular-entry(
  [
    #strong[#link("https://github.com/januarylabs/zukhruf/tree/main/packages/search-space")[littlebit]]

  ],
  [
    Dec 2026 – present

  ],
  main-column-second-row: [
    #summary[Hyperparameter-tuning framework built on design of experiments; its search-space core is on npm as `@zukhruf/search-space`]

    - Typed search space with conditional factors and bans, exact size counts, and a cited source for every level (a paper, a code line, a leading tool's default)

    - Designs from full grid and random or log-scale sampling to covering arrays, screening, fractional factorials and response surfaces; run order randomized with replicates and blocks

  ],
)

#regular-entry(
  [
    #strong[#link("https://github.com/ezzabuzaid/capricious")[capricious]]

  ],
  [
    Dec 2026 – present

  ],
  main-column-second-row: [
    #summary[Declarative evaluation of retrieval systems]

    - Test collections, systems, LLM judges, evaluations and comparisons are declared as files; one command plans and runs the stages they need

    - Writes TREC runs with per-query latency and cost, reproduces them from a lock, and fills unjudged documents with a rubric LLM judge (UMBRELA)

  ],
)

#regular-entry(
  [
    #strong[#link("https://github.com/ezzabuzaid/mteb")[MTEB in TypeScript]]

  ],
  [
    Dec 2026

  ],
  main-column-second-row: [
    #summary[MTEB's retrieval and reranking evaluation, ported from Python]

    - Scores each ranked list as trec\_eval does and compares runs, on `@zukhruf/evals`

  ],
)

#regular-entry(
  [
    #strong[#link("https://github.com/ezzabuzaid/llm-fit-bench")[llm-fit-bench]]

  ],
  [
    June 2026

  ],
  main-column-second-row: [
    #summary[Measures which GGUF quantization of a model really runs on a given machine]

    - Sweeps quantizations and settings through llama-bench and reports swap growth as the main metric, since raw tok\/s hides paging. A 12B model \"ran\" at 0.20 tok\/s while it thrashed swap

  ],
)

== Agent systems

#regular-entry(
  [
    #strong[#link("https://github.com/januarylabs/deepagents")[DeepAgents]]

  ],
  [
    July 2025 – present

  ],
  main-column-second-row: [
    #summary[TypeScript workspace for agent systems — 16 packages]

    - Context engine with token estimation, compaction strategies and structured system prompts

    - Text2SQL agent with SQL parser validation, schema introspection and retry loops, plus evals, trajectory and retrieval (sqlite-vec) packages

  ],
)

#regular-entry(
  [
    #strong[#link("https://github.com/ezzabuzaid/context-compiler")[Context Compiler] and #link("https://github.com/ezzabuzaid/elt")[elt]]

  ],
  [
    Sept 2026 – present

  ],
  main-column-second-row: [
    #summary[Data layer for agents, a personal-data warehouse]

    - A CLI that imports a Mac's apps (Mail, Messages, Notes, Calendar, Safari, WhatsApp, Slack, Teams and more) into one Postgres database and keeps it current, so an agent can query it read-only

    - `elt`: the incremental ELT library under it, with SQLite and Postgres destinations and checkpoints per copy

  ],
)

== Compilers and code generation

#regular-entry(
  [
    #strong[#link("https://github.com/januarylabs/sdk-it")[SDK-IT]]

  ],
  [
    Jan 2024 – present

  ],
  main-column-second-row: [
    #summary[Two-way compiler between TypeScript and OpenAPI]

    - Derives OpenAPI specs from TypeScript code with the TypeScript Compiler API

    - Generates type-safe clients from OpenAPI for TypeScript, Dart and Python

  ],
)

== Writing

- #link("https://ezz.sh/posts/harness-led-fine-tuning")[Harness-led Fine-tuning] (Nov 2026)

- #link("https://ezz.sh/posts/agent_vs_harness")[Agent vs Harness: What's the Difference?] (Jan 2026)

- #link("https://ezz.sh/posts/text-2-sql")[Build a Text-to-SQL Agent with LLMs] (Nov 2025)

- #link("https://ezz.sh/posts/backtranslation")[Backtranslation for Data Augmentation in NLP] (Jan 2025)

- #link("https://ezz.sh/posts/gentle-introduction-to-typescript-compiler-api")[TypeScript Compiler API: A Practical Guide] (Nov 2023)

== Community

#regular-entry(
  [
    #strong[Founder], #link("https://theagentlab.dev")[The Agent Lab] -- Amman, Jordan

  ],
  [
    Oct 2025 – present

  ],
  main-column-second-row: [
    - AI builders community with about 370 members; 23 in-person events to date, including technical talks, a hackathon, build days and demo nights

  ],
)

== Experience

#regular-entry(
  [
    #strong[AI Engineer], Phi Science Institute -- Amman, Jordan

  ],
  [
    May 2024 – present

  ],
  main-column-second-row: [
    #summary[Research and education institute in the Arab region; I build its health products]

    - #link("https://www.meddit.ai")[Meddit]: clinical decision support for US clinicians, grounded in RxNorm and FDA drug labels (2026 – present)

    - A telehealth platform in Saudi Arabia with patient, doctor, coordinator and home-care apps (2025)

    - A marketplace for field medical services in Saudi Arabia with customer, provider and admin apps (2025)

  ],
)

#regular-entry(
  [
    #strong[Senior Software Engineer], Limerence -- Amman, Jordan

  ],
  [
    Oct 2021 – May 2024

  ],
  main-column-second-row: [
    #summary[Natural-language interface to Postgres, MySQL and BigQuery]

    - Built the Text2SQL harness behind the chatbot. SQL parser validation, schema introspection, retry loops, multi-turn memory, streaming with context compaction, and tool calling

    - Built a domain-knowledge layer (terms, hints, guardrails, examples, workflows) that makes one specialized agent per domain

    - Wrote codemods with the TypeScript Compiler API that automated Angular upgrades

  ],
)

#regular-entry(
  [
    #strong[Senior Software Engineer], Equiti Group -- Amman, Jordan

  ],
  [
    Mar 2019 – Oct 2021

  ],
  main-column-second-row: [
    #summary[International CFD broker]

    - Built the front-end CRM from scratch in Angular. Helped split a .NET Core monolith into Node.js and .NET 5 services over gRPC, and streamed market data with RxJS and Rx.NET

  ],
)

#regular-entry(
  [
    #strong[JavaScript Engineer], NoventApp for Business Solutions -- Amman, Jordan

  ],
  [
    Jan 2017 – Mar 2019

  ],
  main-column-second-row: [
    #summary[Built a food-delivery app from scratch in Node.js, TypeScript and Angular]

  ],
)

== Skills

#strong[AI:] Hyperparameter tuning (design of experiments), retrieval evaluation (TREC, LLM judges), agent harnesses, context engineering, local inference (llama.cpp)

#strong[Compilers:] Parsers, code generation, TypeScript Compiler API, ESLint rules

#strong[Languages:] TypeScript, SQL, C\#

#strong[Systems:] Node.js, PostgreSQL, SQLite, Docker, Nix

#strong[Spoken:] Arabic (native), English (full professional)
