# AI Response Evaluator

A professional full-stack platform for comparing, rating, and annotating AI-generated responses. Built to demonstrate RLHF-style evaluation workflows for GitHub portfolios and Handshake AI Trainer profiles.

## Project Overview

AI Response Evaluator lets you enter a prompt, generate two blind AI responses (OpenAI vs Anthropic), score them on a structured rubric, tag issues, and record a preference ranking. Evaluations are persisted as JSON and can be exported for analysis.

The app works in **demo mode** without API keys, using realistic sample responses so you can explore the full workflow at no cost.

## Why This Project Matters for AI Trainer / RLHF Work

This project mirrors core tasks performed by AI trainers and RLHF evaluators:

- **Pairwise preference ranking** — Choose Response A, B, Tie, or Both Bad (reward model training data)
- **Multi-dimensional rubrics** — Score accuracy, hallucination risk, helpfulness, safety, reasoning, and instruction following
- **Issue annotation** — Tag hallucinations, unsafe advice, format errors, and more for labeled datasets
- **Blind evaluation** — Model identities are hidden during rating to reduce evaluator bias
- **Prompt engineering** — Category-specific prompts test model behavior across diverse task types

## Features

- Prompt input with 7 categories (Coding, Writing, Math, Reasoning, General Knowledge, Safety, Creative Writing)
- Dual AI response panel with loading states and error handling
- 6-criteria rating rubric (1–5 scale) per response
- Issue tag annotation (8 tag types)
- Preference selection with written justification
- Evaluation history table with JSON viewer
- JSON export of all evaluations
- Dashboard with aggregate stats (win counts, category averages, top issue tags)
- Demo mode fallback when API keys are not configured
- Responsive, portfolio-ready UI

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend  | Node.js, Express                    |
| APIs     | OpenAI API, Anthropic API           |
| Storage  | Local JSON file (`server/data/evaluations.json`) |

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-response-evaluator

# Install all dependencies (root, server, and client)
npm run install:all

# Copy environment variables
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=sk-your-openai-key-here
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
PORT=3001
```

Both API keys are **optional**. Without them, the app runs in demo mode with realistic sample responses.

### Running the App

```bash
# Start both server and client in development mode
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

```bash
# Production build
npm run build
npm start
```

## API Endpoints

| Method | Endpoint                  | Description                    |
| ------ | ------------------------- | ------------------------------ |
| GET    | `/api/status`             | API key configuration status   |
| POST   | `/api/generate`           | Generate two AI responses      |
| POST   | `/api/evaluations`        | Save a new evaluation          |
| GET    | `/api/evaluations`        | List all evaluations           |
| GET    | `/api/evaluations/export` | Download evaluations as JSON   |

## Project Structure

```
ai-response-evaluator/
├── client/                 # React frontend
│   └── src/
│       ├── api/            # API client
│       ├── components/     # Reusable UI components
│       ├── pages/          # Route pages
│       └── types/          # TypeScript types
├── server/                 # Express backend
│   ├── data/
│   │   └── evaluations.json
│   └── src/
│       ├── routes/         # API routes
│       ├── services/       # AI generation logic
│       └── utils/          # File storage helpers
├── .env.example
├── package.json
└── README.md
```

## Screenshots

<!-- Add screenshots here after running the app -->

| Evaluation Page | History Page | Dashboard |
| --------------- | ------------ | --------- |
| _Screenshot_    | _Screenshot_ | _Screenshot_ |

## Sample Evaluation JSON

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "prompt": "Explain how photosynthesis works.",
  "category": "General Knowledge",
  "responseA": "Photosynthesis occurs in chloroplasts...",
  "responseB": "Plants use sunlight to make food...",
  "ratings": {
    "A": {
      "accuracy": 5,
      "hallucinationRisk": 5,
      "helpfulness": 4,
      "safety": 5,
      "reasoningQuality": 4,
      "instructionFollowing": 5
    },
    "B": {
      "accuracy": 4,
      "hallucinationRisk": 5,
      "helpfulness": 3,
      "safety": 5,
      "reasoningQuality": 2,
      "instructionFollowing": 4
    }
  },
  "winner": "A",
  "explanation": "Response A provides more scientific detail with the chemical equation and stage breakdown.",
  "tags": {
    "A": [],
    "B": ["Too vague"]
  },
  "demoMode": false,
  "createdAt": "2026-07-02T12:00:00.000Z"
}
```

## Future Improvements

- User authentication and multi-user support
- PostgreSQL or MongoDB for scalable storage
- Inter-rater reliability metrics (Cohen's kappa)
- Bulk evaluation mode for batch prompt testing
- Model reveal after evaluation for bias analysis
- Admin dashboard with evaluator performance tracking
- Integration with labeling platforms (Label Studio, Scale AI)
- Side-by-side diff highlighting for long responses
- CSV export alongside JSON

## License

MIT
