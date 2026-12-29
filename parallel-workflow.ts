import { anthropic } from '@ai-sdk/anthropic';
import { ToolLoopAgent } from 'ai';

const techResearchAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Research the latest AI/ML trends. Include 3 key developments,
the main companies involved, and the potential impact. Keep the report very concise (100 words).`,
  tools: {
    web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
});

const financeResearchAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Research current fintech trends. Include 3 key trends,
their market implications, and the future outlook. Keep the report concise (100 words).`,
  tools: {
    web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
});

const healthResearchAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Research recent medical breakthroughs. Include 3 significant advances,
their practical applications, and estimated timelines. Keep the report concise (100 words).`,
  tools: {
    web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
});

const aggregratorAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Combine the three research findings you are given into a single executive summary.
      Highlight common themes, surprising connections, and the most important key takeaways
      from all three reports. The final summary should be around 200 words.`,
});

async function runParallelWorkflow() {
  // All three start at once; this waits until every one has finished
  const [tech, health, finance] = await Promise.all([
    techResearchAgent.generate({ prompt: 'Research the latest AI/ML trends.' }),
    healthResearchAgent.generate({ prompt: 'Research recent medical breakthroughs.' }),
    financeResearchAgent.generate({ prompt: 'Research current fintech trends.' }),
  ]);

  const summary = await aggregratorAgent.generate({
    prompt: `**Technology Trends:**
  ${tech.text}

  **Health Breakthroughs:**
  ${health.text}

  **Finance Innovations:**
  ${finance.text}`,
  });

  return summary.text;
}

console.log(await runParallelWorkflow());
