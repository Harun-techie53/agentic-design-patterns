import { anthropic } from '@ai-sdk/anthropic';
import { hasToolCall, tool, ToolLoopAgent } from 'ai';
import { z } from 'zod';

const initialWriterAgent = new ToolLoopAgent({
  model: anthropic('claude-haiku-4-5'),
  instructions: `Based on the user's prompt, write the first draft of a short story (around 100-150 words).
    Output only the story text, with no introduction or explanation.`,
});

const criticAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-6'),
  instructions: `You are a constructive story critic. Review the story you are given.
    
    Evaluate the story's plot, characters, and pacing.
    - If the story is well-written and complete, you MUST respond with the exact phrase: "APPROVED"
    - Otherwise, provide 2-3 specific, actionable suggestions for improvement.`,
});

const exitLoop = tool({
  description:
    "Call this ONLY when the critique is 'APPROVED', meaning the story is finished and needs no more changes.",
  inputSchema: z.object({}),
  execute: async () => ({
    status: 'approved',
    message: 'Story approved. Exiting refinement loop.',
  }),
});

const refinerAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5'),
  instructions: `You are a story refiner. You are given a story draft and a critique.
    - IF the critique is EXACTLY "APPROVED", you MUST call the \`exit_loop\` tool and nothing else.
    - OTHERWISE, rewrite the story draft to fully incorporate the feedback from the critique.
    Output only the story text, with no introduction or explanation.`,
  tools: { exit_loop: exitLoop },
  // Stop as soon as the exit tool is called
  stopWhen: hasToolCall('exit_loop'),
});

// Caps the cost if the critic never approves
const MAX_ITERATIONS = 5;

async function runStoryWorkflow(prompt: string) {
  console.log('Writing first draft...');
  let story = (await initialWriterAgent.generate({ prompt })).text;

  for (let i = 1; i <= MAX_ITERATIONS; i++) {
    console.log(`Critiquing (round ${i}/${MAX_ITERATIONS})...`);
    const critique = (await criticAgent.generate({ prompt: story })).text;

    console.log('Refining...');
    const refined = await refinerAgent.generate({
      prompt: `Story Draft:\n${story}\n\nCritique:\n${critique}`,
    });

    const approved = refined.steps
      .flatMap((step) => step.toolCalls)
      .some((call) => call.toolName === 'exit_loop');
    if (approved) {
      console.log('Story approved.');
      return story;
    }
    story = refined.text;
  }

  console.log('Reached the iteration limit without approval.');
  return story;
}

const prompt = Bun.argv.slice(2).join(' ') || 'A lighthouse keeper who finds a message in a bottle';
console.log(await runStoryWorkflow(prompt));
