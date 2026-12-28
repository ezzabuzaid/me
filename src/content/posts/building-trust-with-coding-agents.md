---
title: "Building Trust with Coding Agents"
description: "How can I be accountable for the code the agent produces and for the software it makes? Refuse, forgive, tolerate and repair."
publishedAt: "2026-12-28T00:00:00.00Z"
featured: 1
tags: ["AI", "Agents", "ESLint", "Policy as Code"]
---

I noticed that I spent 2026 building the machinery that would let me build trust with coding agents. All of this to answer one question: how can I be accountable for the code the agent produces and for the software it makes?

The more I think about it, the more I find that I have been learning how to do this my entire career. Not to trust coding agents, because there were none, but to build confidence in the code I write and make sure the people I work with have it too.

Static analysis, AST, string manipulation, etc. were all a huge part of my career. I'd credit them for most of the "impressed" looks on people's faces. I have always been deeply invested in automating as much code as possible, to make it less prone to human error.

I remember once in 2017 I created an [ESLint rule](/posts/gentle-introduction-to-eslint-rules) that would catch direction-dependent icons and warn the developer to add the proper classes to flip them to the current page direction. It was perhaps one of my first "unlocks" and a new look at code and software verification in general. The first thing that sparked in my mind was "does that mean I don't have to write silly documents for those quirks?" And it grew from there, to use every possible route to make the code tell about itself, and to work on what I call "bespoke code for live documentation".

> Not until recently did I learn there is a term for that: "policy as code". It means enforcing the policy through code instead of writing it as a plain language rule.

Perhaps ESLint was my introduction to static analysis, but right after that came all the different layers at which you can enforce a policy: your integration pipeline, version control hooks, the language compiler, and nowadays the coding agent hooks.

Although I say enforce, I mean it a bit loosely here, and I divide it into 4 categories.

## Refuse

Refuse is when you raise an error or stop an operation because it does not comply with the rules.

I want my agents to push the whole branch, never a commit they picked. That rule was already written in their memory, and in 30 days they pushed a picked commit 216 times. The rule in words did not hold, so now [a git hook](https://github.com/ezzabuzaid/agent-plugin/tree/main/apps/personal/git-hooks/push-guard) refuses the push and names the one to run instead.

## Forgive

Forgive is where you state the policy, but not complying does no harm.

The icon rule was this one. It warned, and the developer could carry on.

## Tolerate

Tolerate is where you allow something to pass, but under the hood you manipulate it into its correct form. The agent doesn't spend another step on it.

Agents write bash, even when the shell is zsh. An unquoted `$FILES` with three names in it is three arguments in bash and one in zsh, so I set the agent's shell to split it the way bash does.

SQL has the same problem. Agents write this for SQLite, but naming the columns after the alias is Postgres syntax:

```sql
SELECT * FROM (VALUES ('a', 1), ('b', 2)) t(name, total)
```

SQLite answers with a syntax error. Instead of handing that error to the agent, the code rewrites the query and runs it again:

```sql
SELECT * FROM (SELECT 'a' AS "name", 1 AS "total" UNION ALL SELECT 'b', 2) t
```

## Repair

Repair is where you fix the code itself, the way `eslint --fix` changes the file. When you tolerate, what the agent wrote stays as it is.

## Back to the question

How can I be accountable for the code the agent produces? By writing the policy as code first. Instruction is the last resort, for what the code cannot enforce.
