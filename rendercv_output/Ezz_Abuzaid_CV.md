# Ezz Abuzaid's CV

- Phone: +962 7 9280 7794
- Email: [ezzabuzaid@gmail.com](mailto:ezzabuzaid@gmail.com)
- Location: Amman, Jordan
- Website: [ezz.sh](https://ezz.sh/)
- LinkedIn: [ezzabuzaid](https://linkedin.com/in/ezzabuzaid)
- GitHub: [ezzabuzaid](https://github.com/ezzabuzaid)


# Summary
Software engineer since 2016. I build agent harnesses and the tooling that measures them, in TypeScript and in the open. Recent work is evaluation-first. A retrieval-evaluation engine, MTEB's retrieval evaluation ported to TypeScript, and benchmarks of local models on consumer hardware. Earlier work is compilers. Parsers, code generators and TypeScript Compiler API tooling. At Phi Science I build health products, including Meddit, a clinical decision-support tool. I founded The Agent Lab, an AI builders community in Amman.

# Evaluation and research tooling
## **[capricious](https://github.com/ezzabuzaid/capricious)**

Dec 2026 – present

Declarative evaluation of retrieval systems

- Test collections, systems, LLM judges, evaluations and comparisons are declared as files; one command plans and runs the stages they need

- Writes TREC runs with per-query latency and cost, reproduces them from a lock, and fills unjudged documents with a rubric LLM judge (UMBRELA)



## **[MTEB in TypeScript](https://github.com/ezzabuzaid/mteb)**

Dec 2026

MTEB's retrieval and reranking evaluation, ported from Python

- Scores each ranked list as trec_eval does and compares runs, on `@zukhruf/evals`



## **[llm-fit-bench](https://github.com/ezzabuzaid/llm-fit-bench)**

June 2026

Measures which GGUF quantization of a model really runs on a given machine

- Sweeps quantizations and settings through llama-bench and reports swap growth as the main metric, since raw tok/s hides paging. A 12B model "ran" at 0.20 tok/s while it thrashed swap



# Agents and infrastructure
## **[DeepAgents](https://github.com/januarylabs/deepagents)**

July 2025 – present

TypeScript workspace for agent systems — 16 packages

- Context engine with token estimation, compaction strategies and structured system prompts

- Text2SQL agent with SQL parser validation, schema introspection and retry loops, plus evals, trajectory and retrieval (sqlite-vec) packages



## **[Context Compiler](https://github.com/ezzabuzaid/context-compiler) and [elt](https://github.com/ezzabuzaid/elt)**

Sept 2026 – present

Personal-data warehouse for agents

- A CLI that imports a Mac's apps (Mail, Messages, Notes, Calendar, Safari, WhatsApp, Slack, Teams and more) into one Postgres database and keeps it current, so an agent can query it read-only

- `elt`: the incremental ELT library under it, with SQLite and Postgres destinations and checkpoints per copy



## **[zukhruf](https://github.com/januarylabs/zukhruf)**

Oct 2026 – present

Small Node.js libraries, 52 packages

- Includes a mutex with interchangeable lock stores and fencing tokens, evaluation metrics and statistics, and SQLite queues, snapshots and change feeds



# Compilers and code generation
## **[SDK-IT](https://github.com/januarylabs/sdk-it)**

Jan 2024 – present

Two-way compiler between TypeScript and OpenAPI

- Derives OpenAPI specs from TypeScript code with the TypeScript Compiler API

- Generates type-safe clients from OpenAPI for TypeScript, Dart and Python



# Writing
- [Harness-led Fine-tuning](https://ezz.sh/posts/harness-led-fine-tuning) (Nov 2026)

- [Agent vs Harness: What's the Difference?](https://ezz.sh/posts/agent_vs_harness) (Jan 2026)

- [Build a Text-to-SQL Agent with LLMs](https://ezz.sh/posts/text-2-sql) (Nov 2025)

- [Backtranslation for Data Augmentation in NLP](https://ezz.sh/posts/backtranslation) (Jan 2025)

- [TypeScript Compiler API: A Practical Guide](https://ezz.sh/posts/gentle-introduction-to-typescript-compiler-api) (Nov 2023)

# Community
## **Founder**, [The Agent Lab](https://theagentlab.dev) -- Amman, Jordan

Oct 2025 – present

- AI builders community with about 370 members; 23 in-person events to date, including technical talks, a hackathon, build days and demo nights



# Experience
## **AI Engineer**, Phi Science Institute -- Amman, Jordan

May 2024 – present

AI and deep-tech education across the Arab region; I build its health products

- [Meddit](https://www.meddit.ai): clinical decision support for US clinicians, grounded in RxNorm and FDA drug labels (2026 – present)

- A telehealth platform in Saudi Arabia with patient, doctor, coordinator and home-care apps (2025)

- A marketplace for field medical services in Saudi Arabia with customer, provider and admin apps (2025)



## **Senior Software Engineer**, Limerence -- Amman, Jordan

Oct 2021 – May 2024

Natural-language interface to Postgres, MySQL and BigQuery

- Built the Text2SQL harness behind the chatbot. SQL parser validation, schema introspection, retry loops, multi-turn memory, streaming with context compaction, and tool calling

- Built a domain-knowledge layer (terms, hints, guardrails, examples, workflows) that makes one specialized agent per domain

- Wrote codemods with the TypeScript Compiler API that automated Angular upgrades



## **Senior Software Engineer**, Equiti Group -- Amman, Jordan

Mar 2019 – Oct 2021

International CFD broker

- Built the front-end CRM from scratch in Angular. Helped split a .NET Core monolith into Node.js and .NET 5 services over gRPC, and streamed market data with RxJS and Rx.NET



## **JavaScript Engineer**, NoventApp for Business Solutions -- Amman, Jordan

Jan 2017 – Mar 2019

Built a food-delivery app from scratch in Node.js, TypeScript and Angular



# Skills
**AI:** Agent harnesses, context engineering, retrieval and retrieval evaluation (TREC, LLM judges), local inference (llama.cpp)

**Compilers:** Parsers, code generation, TypeScript Compiler API, ESLint rules

**Languages:** TypeScript, SQL, C#

**Systems:** Node.js, PostgreSQL, SQLite, Docker, Nix

**Spoken:** Arabic (native), English (full professional)
