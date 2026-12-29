import { ToolLoopAgent, tool, type ModelMessage } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';

// Define a subagent for research tasks
const researchSubagent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `You are a specialized research agent. Your only job is to use the
    web_search tool to find 2-3 pieces of relevant information on the given topic and present the findings with citations.`,
  tools: {
    web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
});

// Create a tool that delegates to the subagent
const researchTool = tool({
  description: 'Research a topic or question in depth.',
  inputSchema: z.object({
    task: z.string().describe('The research task to complete'),
  }),
  execute: async ({ task }, { abortSignal }) => {
    const result = await researchSubagent.generate({
      prompt: task,
      abortSignal,
    });
    // Return the source URLs too, so the findings can be cited
    const sources = result.steps
      .flatMap((step) => step.sources)
      .flatMap((source) => (source.sourceType === 'url' ? [source.url] : []));
    return `${result.text}\n\nSources:\n${sources.join('\n')}`;
  },
});

// Define a subagent for summarizing research findings
const summarizerSubagent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `You are a specialized summarization agent. Your only job is to turn the
    research findings you are given into a concise summary, keeping their citations.`,
});

// Create a tool that delegates to the summarizer
const summarizeTool = tool({
  description: 'Summarize research findings concisely.',
  inputSchema: z.object({
    findings: z.string().describe('The research findings to summarize'),
  }),
  execute: async ({ findings }, { abortSignal }) => {
    const result = await summarizerSubagent.generate({
      prompt: findings,
      abortSignal,
    });
    return result.text;
  },
});

// Main agent orchestrates research, then summarization
const mainAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `You are a research coordinator. Your goal is to answer the user's query by orchestrating a workflow.
1. First, you MUST call the \`research\` tool to find relevant information on the topic provided by the user.
2. Next, after receiving the research findings, you MUST call the \`summarize\` tool to create a concise summary.
3. Finally, present the final summary clearly to the user as your response.`,
  tools: {
    research: researchTool,
    summarize: summarizeTool,
  },
});

// Chat with the main agent in the terminal (Ctrl+C or Ctrl+D to quit)
const messages: ModelMessage[] = [];
process.stdout.write('You: ');

for await (const line of console) {
  if (line.trim()) {
    messages.push({ role: 'user', content: line });
    try {
      const result = await mainAgent.stream({ messages });
      process.stdout.write('Agent: ');
      for await (const chunk of result.textStream) {
        process.stdout.write(chunk);
      }
      process.stdout.write('\n');
      // Keep the reply so follow-up questions have context
      messages.push(...(await result.responseMessages));
    } catch (error) {
      console.error(error);
      messages.pop();
    }
  }
  process.stdout.write('You: ');
}
