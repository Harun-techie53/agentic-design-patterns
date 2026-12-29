# Agentic Design Patterns

The work in this project came from the Kaggle notebook [Day 1b: Agent Architectures](https://www.kaggle.com/code/kaggle5daysofai/day-1b-agent-architectures).

## Agent architecture patterns

The diagrams below are from that notebook (Copyright 2025 Google LLC, [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)). The notebook uses Google's ADK; this project implements the same patterns with the Vercel AI SDK.

### 1. Dynamic Decision Workflow (LLM orchestrator)

A coordinator agent calls specialist agents as tools. Code: [`decision-workflow.ts`](decision-workflow.ts). Here the results go back to the coordinator as tool results, not through a shared state.

![Multi-agent team diagram](docs/diagrams/multi-agent-team.png)

### 2. Sequential workflow

Agents run in a fixed order, and each one's output feeds the next. Code: [`sequential-workflow.ts`](sequential-workflow.ts).

![Sequential workflow diagram](docs/diagrams/sequential-agent.png)

### 3. Parallel workflow

Independent agents run at the same time, then an aggregator combines their results. Code: [`parallel-workflow.ts`](parallel-workflow.ts).

![Parallel workflow diagram](docs/diagrams/parallel-agent.png)

### 4. Loop workflow

A story is critiqued and rewritten until it is approved or reaches the round limit. Code: [`loop-workflow.ts`](loop-workflow.ts). Here a writer makes the first draft, and a separate refiner agent does the rewrites.

<img src="docs/diagrams/loop-agent.png" alt="Loop workflow diagram" width="300">

### Which pattern to choose

![Decision tree for choosing a workflow pattern](docs/diagrams/agent-decision-tree.png)

## Setup

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To type check:

```bash
bun check
```

Run `bun lint` to find problems in the code and `bun fmt` to format it.

This project was created using `bun init` in bun v1.5.0. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
