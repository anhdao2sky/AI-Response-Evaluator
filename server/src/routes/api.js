import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { generateResponses, getApiStatus } from '../services/aiService.js';
import { readEvaluations, saveEvaluation } from '../utils/storage.js';

const router = Router();

const CATEGORIES = [
  'Coding',
  'Writing',
  'Math',
  'Reasoning',
  'General Knowledge',
  'Safety',
  'Creative Writing',
];

const WINNERS = ['A', 'B', 'Tie', 'Both Bad'];

const ISSUE_TAGS = [
  'Hallucination',
  'Missing context',
  'Unsafe advice',
  'Wrong format',
  'Poor reasoning',
  'Did not follow instructions',
  'Too verbose',
  'Too vague',
];

const RATING_KEYS = [
  'accuracy',
  'hallucinationRisk',
  'helpfulness',
  'safety',
  'reasoningQuality',
  'instructionFollowing',
];

/** GET /api/status — API key configuration status */
router.get('/status', (_req, res) => {
  res.json(getApiStatus());
});

/** POST /api/generate — Generate two AI responses for a prompt */
router.post('/generate', async (req, res) => {
  try {
    const { prompt, category } = req.body;

    if (!prompt?.trim()) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const result = await generateResponses(prompt.trim(), category);
    res.json(result);
  } catch (error) {
    console.error('Generate error:', error.message);
    res.status(500).json({
      error: 'Failed to generate responses',
      message: error.message,
    });
  }
});

/** POST /api/evaluations — Save a new evaluation */
router.post('/evaluations', async (req, res) => {
  try {
    const {
      prompt,
      category,
      responseA,
      responseB,
      ratings,
      winner,
      explanation,
      tags,
      demoMode,
    } = req.body;

    if (!prompt?.trim()) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (!WINNERS.includes(winner)) {
      return res.status(400).json({ error: 'Invalid winner value' });
    }

    if (!explanation?.trim()) {
      return res.status(400).json({ error: 'Explanation is required' });
    }

    // Validate ratings structure
    for (const key of ['A', 'B']) {
      if (!ratings?.[key]) {
        return res.status(400).json({ error: `Ratings for Response ${key} are required` });
      }
      for (const ratingKey of RATING_KEYS) {
        const value = ratings[key][ratingKey];
        if (typeof value !== 'number' || value < 1 || value > 5) {
          return res.status(400).json({
            error: `Rating ${ratingKey} for Response ${key} must be between 1 and 5`,
          });
        }
      }
    }

    const evaluation = {
      id: uuidv4(),
      prompt: prompt.trim(),
      category,
      responseA,
      responseB,
      ratings,
      winner,
      explanation: explanation.trim(),
      tags: {
        A: (tags?.A || []).filter((t) => ISSUE_TAGS.includes(t)),
        B: (tags?.B || []).filter((t) => ISSUE_TAGS.includes(t)),
      },
      demoMode: Boolean(demoMode),
      createdAt: new Date().toISOString(),
    };

    await saveEvaluation(evaluation);
    res.status(201).json(evaluation);
  } catch (error) {
    console.error('Save evaluation error:', error.message);
    res.status(500).json({ error: 'Failed to save evaluation' });
  }
});

/** GET /api/evaluations — List all evaluations */
router.get('/evaluations', async (_req, res) => {
  try {
    const evaluations = await readEvaluations();
    res.json(evaluations);
  } catch (error) {
    console.error('Read evaluations error:', error.message);
    res.status(500).json({ error: 'Failed to read evaluations' });
  }
});

/** GET /api/evaluations/export — Export all evaluations as JSON download */
router.get('/evaluations/export', async (_req, res) => {
  try {
    const evaluations = await readEvaluations();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="evaluations-${Date.now()}.json"`
    );
    res.json(evaluations);
  } catch (error) {
    console.error('Export error:', error.message);
    res.status(500).json({ error: 'Failed to export evaluations' });
  }
});

export default router;
