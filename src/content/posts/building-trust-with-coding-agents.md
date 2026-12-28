---
title: "Refuse, Forgive, Tolerate, Repair"
description: "How I hold coding agents to my rules by writing the rules as code."
publishedAt: "2026-12-28T00:00:00.00Z"
featured: 1
tags: ["AI", "Agents", "ESLint", "Policy as Code"]
---

How can I be accountable for the code the agent produces and for the software it makes? I noticed that I spent 2026 building the machinery to answer that one question.

The more I think about it, the more I find that I have been learning how to do this my entire career. Not to trust coding agents, because there were none, but to build confidence in the code I write and make sure the people I work with have it too.

## It started with an icon

In 2017 I created an ESLint rule that would catch direction-dependent icons and warn the developer to add the proper classes to flip them to the current page direction.

It was perhaps one of my first "unlocks". The first thing that sparked in my mind was "does that mean I don't have to write silly documents for those quirks?"

It grew from there. Static analysis, AST and string manipulation became a huge part of my career, and I'd credit them for most of the "impressed" looks on people's faces. I used every possible route to make the code tell about itself. I called it "bespoke code for live documentation".

> Not until recently did I learn there is a term for enforcing a policy through code instead of writing it as a plain language rule: "policy as code".

[ESLint](/posts/gentle-introduction-to-eslint-rules) was my introduction, but there are different layers at which you can enforce a policy: the language compiler, version control hooks, your integration pipeline, and nowadays the coding agent hooks.

## Four answers to a broken rule

Although I say enforce, I mean it a bit loosely here. When something breaks a rule, there are 4 answers:

1. **Refuse** it and stop the operation.
2. **Forgive** it: state the policy and let it pass.
3. **Tolerate** it: let it pass, but correct it under the hood.
4. **Repair** it: change the code itself.

### Refuse

I want my agents to push the whole branch, never a commit they picked. In the 30 days before I wrote [a git hook](https://github.com/ezzabuzaid/agent-plugin/tree/main/apps/personal/git-hooks/push-guard) for it, they pushed a picked commit more than 200 times. In the 4 weeks since, they tried 4 times.

The hook refuses the push and names the one to run instead.

### Forgive

The icon rule was this one. It warned, and the developer could carry on.

### Tolerate

Agents write SQL for SQLite as if it was Postgres. This query names its columns after the alias, and SQLite answers with a syntax error:

```sql
SELECT * FROM (VALUES ('a', 1), ('b', 2)) t(name, total)
```

I could hand that error to the agent and pay for another step. Instead, the code rewrites the query and runs it again:

```sql
SELECT * FROM (SELECT 'a' AS "name", 1 AS "total" UNION ALL SELECT 'b', 2) t
```

The agent gets its rows.

The shell is the same story. Agents write bash even when the shell is zsh, so I gave them bash.

> [!NOTE]
> Tolerate has consequences. It [conceals the problem](https://www.rfc-editor.org/rfc/rfc9413.html#section-4.2), which makes it harder to fix later.

### Repair

`eslint --fix` is the one most people know. When you tolerate, what the agent wrote stays as it is. When you repair, the file changes.

## Back to the question

How can I be accountable for the code the agent produces? By writing the policy as code first. Instruction is the last resort, for what the code cannot enforce.

That covers the rules I thought of. The rest is still on me.
