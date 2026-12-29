import { anthropic } from '@ai-sdk/anthropic';
import { ToolLoopAgent } from 'ai';

const outlineAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Create a blog outline for the given topic with:
    1. A catchy headline
    2. An introduction hook
    3. 3-5 main sections with 2-3 bullet points for each
    4. A concluding thought`,
});

const writerAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Strictly follow the outline you are given.
    Write a brief, 200 to 300-word blog post with an engaging and informative tone.`,
});

const editorAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-5-5'),
  instructions: `Edit this draft you are given.
    Your task is to polish the text by fixing any grammatical errors, improving the flow and sentence structure, and enhancing overall clarity.`,
});

// Each agent's output becomes the next agent's prompt
async function runBlogWorkflow(topic: string) {
  console.log('Creating outline...');
  const outline = await outlineAgent.generate({ prompt: topic });

  console.log('Writing draft...');
  const draft = await writerAgent.generate({ prompt: outline.text });

  console.log('Editing...');
  const final = await editorAgent.generate({ prompt: draft.text });

  return final.text;
}

const topic = Bun.argv.slice(2).join(' ') || 'Why TypeScript matters';
console.log(await runBlogWorkflow(topic));
