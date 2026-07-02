import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../../data/evaluations.json');

/** Read all evaluations from the JSON file */
export async function readEvaluations() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

/** Write evaluations array to the JSON file */
export async function writeEvaluations(evaluations) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(evaluations, null, 2), 'utf-8');
}

/** Append a single evaluation and return it */
export async function saveEvaluation(evaluation) {
  const evaluations = await readEvaluations();
  evaluations.unshift(evaluation);
  await writeEvaluations(evaluations);
  return evaluation;
}
