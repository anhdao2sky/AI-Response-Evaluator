import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/api.js';
import { getApiStatus } from './services/aiService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api', apiRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ...getApiStatus() });
});

// Serve built frontend in production
const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  const status = getApiStatus();
  console.log(`\n🚀 AI Response Evaluator server running on http://localhost:${PORT}`);
  if (status.demoMode) {
    console.log('⚠️  Demo mode active — add API keys to .env for live generation');
    if (!status.hasOpenAI) console.log('   Missing: OPENAI_API_KEY');
    if (!status.hasAnthropic) console.log('   Missing: ANTHROPIC_API_KEY');
  } else {
    console.log('✅ Live API mode — OpenAI + Anthropic configured');
  }
  console.log('');
});
