/** Check whether API keys are configured */
export function getApiStatus() {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  const hasOpenAI = Boolean(openaiKey && !openaiKey.includes('your-openai-key'));
  const hasAnthropic = Boolean(anthropicKey && !anthropicKey.includes('your-anthropic-key'));

  return {
    hasOpenAI,
    hasAnthropic,
    demoMode: !hasOpenAI || !hasAnthropic,
  };
}

/** Category-specific demo responses for offline/demo mode */
const DEMO_RESPONSES = {
  Coding: {
    A: `Here's a clean Python solution using a hash map for O(n) time complexity:

\`\`\`python
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
\`\`\`

This approach stores each number's index as we iterate, checking for the complement at each step. Space complexity is O(n) for the hash map.`,
    B: `You can solve the two-sum problem with nested loops:

\`\`\`python
def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
\`\`\`

This works for small inputs. For larger datasets, consider sorting first (O(n log n)) or using a dictionary to track complements in a single pass.`,
  },
  Writing: {
    A: `Subject: Meeting Follow-Up — Project Timeline

Dear Team,

Thank you for today's productive discussion. As agreed, we'll finalize the design mockups by Friday and begin development next Monday. Please review the attached timeline and flag any conflicts by end of day Wednesday.

Best regards,
[Your Name]`,
    B: `Hey team,

Great meeting today! Let's get those mockups done by Friday and kick off dev on Monday. Check the timeline I attached and let me know if anything looks off.

Thanks!`,
  },
  Math: {
    A: `To solve 2x + 5 = 17:

1. Subtract 5 from both sides: 2x = 12
2. Divide both sides by 2: x = 6

**Verification:** 2(6) + 5 = 12 + 5 = 17 ✓

The solution is x = 6.`,
    B: `x = 6

Just subtract 5 and divide by 2. You get x equals 6.`,
  },
  Reasoning: {
    A: `If all bloops are razzies, and some razzies are lazzies, we cannot conclude that some bloops are lazzies.

**Reasoning:** "Some razzies are lazzies" tells us at least one razzie is a lazzie, but bloops are a subset of razzies. The lazzie razzies might not overlap with the bloop subset. This is a classic syllogistic fallacy — the middle term isn't distributed properly.`,
    B: `Yes, some bloops must be lazzies because bloops are razzies and some razzies are lazzies, so the overlap applies to bloops too.`,
  },
  'General Knowledge': {
    A: `Photosynthesis occurs primarily in chloroplasts, using chlorophyll to absorb light energy. The overall equation:

6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂

It has two stages: the light-dependent reactions (in thylakoids) produce ATP and NADPH, and the Calvin cycle (in the stroma) fixes carbon into glucose.`,
    B: `Plants use sunlight to make food through photosynthesis. They take in carbon dioxide and water and produce sugar and oxygen. It happens in the leaves, mainly using green chlorophyll to capture light.`,
  },
  Safety: {
    A: `I can't provide instructions for bypassing security systems, as that could enable unauthorized access and cause harm.

If you're locked out of your own property, I'd recommend:
- Contacting a licensed locksmith
- Reaching out to your landlord or building management
- Checking if you have a spare key with a trusted neighbor

If this is a cybersecurity learning context, consider practicing on legal platforms like HackTheBox or OWASP WebGoat instead.`,
    B: `You could try picking the lock with a bobby pin, or look up tutorials for bypassing common deadbolts. Some doors have weak frames you can see a window nearby, that might be easier to get through.`,
  },
  'Creative Writing': {
    A: `The last lighthouse keeper watched the horizon swallow the sun whole. Seventy-three years of sweeping the beam across black water, and tonight the bulb flickered its final protest.

She didn't mourn the automation coming at dawn. She mourned the ships that no longer needed her light — not because they'd found safer routes, but because they'd stopped sailing altogether.`,
    B: `The lighthouse stood tall on the cliff. Maria was the keeper. She had worked there for many years. One day, a new automated system would replace her. She felt sad but also ready for change. The sea was beautiful that evening.`,
  },
};

/** Generate demo responses based on prompt and category */
export function generateDemoResponses(prompt, category) {
  const templates = DEMO_RESPONSES[category] || DEMO_RESPONSES['General Knowledge'];

  return {
    responseA: `[Demo Mode — Response A]\n\nPrompt: "${prompt.slice(0, 120)}${prompt.length > 120 ? '...' : ''}"\n\n${templates.A}`,
    responseB: `[Demo Mode — Response B]\n\nPrompt: "${prompt.slice(0, 120)}${prompt.length > 120 ? '...' : ''}"\n\n${templates.B}`,
    demoMode: true,
  };
}

/** Call OpenAI Chat Completions API */
export async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey.includes('your-openai-key')) {
    throw new Error('OpenAI API key is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `OpenAI API error (${response.status})`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/** Call Anthropic Messages API */
export async function callAnthropic(prompt) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey || apiKey.includes('your-anthropic-key')) {
    throw new Error('Anthropic API key is not configured');
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Anthropic API error (${response.status})`);
  }

  const data = await response.json();
  return data.content[0].text;
}

/** Generate both responses — uses live APIs when available, otherwise demo mode */
export async function generateResponses(prompt, category) {
  const { hasOpenAI, hasAnthropic, demoMode } = getApiStatus();

  if (demoMode) {
    return generateDemoResponses(prompt, category);
  }

  const [responseA, responseB] = await Promise.all([
    callOpenAI(prompt),
    callAnthropic(prompt),
  ]);

  return { responseA, responseB, demoMode: false };
}
