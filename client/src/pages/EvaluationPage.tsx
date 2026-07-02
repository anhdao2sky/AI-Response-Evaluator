import { useState } from 'react';
import type {
  Category,
  IssueTag,
  ResponseRatings,
  RatingKey,
  Winner,
} from '../types';
import {
  CATEGORIES,
  DEFAULT_RATINGS,
  RATING_CRITERIA,
  SAMPLE_PROMPTS,
  WINNER_OPTIONS,
} from '../types';
import { generateResponses, saveEvaluation } from '../api/client';
import ResponsePanel from '../components/ResponsePanel';
import RatingControl from '../components/RatingControl';
import TagSelector from '../components/TagSelector';

type Step = 'prompt' | 'evaluate' | 'done';

export default function EvaluationPage() {
  const [step, setStep] = useState<Step>('prompt');
  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<Category>('General Knowledge');
  const [responseA, setResponseA] = useState('');
  const [responseB, setResponseB] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ratingsA, setRatingsA] = useState<ResponseRatings>(DEFAULT_RATINGS());
  const [ratingsB, setRatingsB] = useState<ResponseRatings>(DEFAULT_RATINGS());
  const [tagsA, setTagsA] = useState<IssueTag[]>([]);
  const [tagsB, setTagsB] = useState<IssueTag[]>([]);
  const [winner, setWinner] = useState<Winner | null>(null);
  const [explanation, setExplanation] = useState('');

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat);
    if (!prompt.trim()) {
      setPrompt(SAMPLE_PROMPTS[cat]);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError(null);
    setResponseA('');
    setResponseB('');

    try {
      const result = await generateResponses(prompt, category);
      setResponseA(result.responseA);
      setResponseB(result.responseB);
      setDemoMode(result.demoMode);
      setStep('evaluate');
      // Reset evaluation form
      setRatingsA(DEFAULT_RATINGS());
      setRatingsB(DEFAULT_RATINGS());
      setTagsA([]);
      setTagsB([]);
      setWinner(null);
      setExplanation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate responses');
    } finally {
      setLoading(false);
    }
  };

  const updateRating = (
    side: 'A' | 'B',
    key: RatingKey,
    value: number
  ) => {
    if (side === 'A') {
      setRatingsA((prev) => ({ ...prev, [key]: value }));
    } else {
      setRatingsB((prev) => ({ ...prev, [key]: value }));
    }
  };

  const handleSave = async () => {
    if (!winner) {
      setError('Please select a winner');
      return;
    }
    if (!explanation.trim()) {
      setError('Please provide an explanation for your choice');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await saveEvaluation({
        prompt,
        category,
        responseA,
        responseB,
        ratings: { A: ratingsA, B: ratingsB },
        winner,
        explanation,
        tags: { A: tagsA, B: tagsB },
        demoMode,
      });
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save evaluation');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setStep('prompt');
    setPrompt('');
    setCategory('General Knowledge');
    setResponseA('');
    setResponseB('');
    setError(null);
  };

  const fillSample = () => {
    setPrompt(SAMPLE_PROMPTS[category]);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Evaluate AI Responses</h2>
        <p className="text-slate-500 mt-1">
          Enter a prompt, generate two responses, rate them, and choose the better one.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 text-sm">
        {(['prompt', 'evaluate', 'done'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            {i > 0 && <div className="w-8 h-px bg-slate-300" />}
            <span
              className={`px-3 py-1 rounded-full font-medium ${
                step === s
                  ? 'bg-brand-600 text-white'
                  : ['prompt', 'evaluate', 'done'].indexOf(step) > i
                    ? 'bg-brand-100 text-brand-700'
                    : 'bg-slate-100 text-slate-400'
              }`}
            >
              {i + 1}. {s === 'prompt' ? 'Prompt' : s === 'evaluate' ? 'Evaluate' : 'Done'}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Step 1: Prompt input */}
      {step === 'prompt' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    category === cat
                      ? 'bg-brand-50 text-brand-700 border-brand-200'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-700">
                Prompt
              </label>
              <button
                type="button"
                onClick={fillSample}
                className="text-xs text-brand-600 hover:text-brand-700 font-medium"
              >
                Use sample prompt
              </button>
            </div>
            <textarea
              id="prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your question or task here..."
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full sm:w-auto px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating Responses...' : 'Generate Responses'}
          </button>
        </div>
      )}

      {/* Step 2: Evaluation */}
      {step === 'evaluate' && (
        <div className="space-y-6">
          {/* Prompt recap */}
          <div className="bg-slate-100 rounded-lg px-4 py-3">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              {category}
            </span>
            <p className="text-sm text-slate-700 mt-1">{prompt}</p>
            {demoMode && (
              <span className="inline-block mt-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                Demo Mode
              </span>
            )}
          </div>

          {/* Response panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ResponsePanel label="Response A" content={responseA} loading={loading} />
            <ResponsePanel label="Response B" content={responseB} loading={loading} />
          </div>

          {/* Rating rubric */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(['A', 'B'] as const).map((side) => {
              const ratings = side === 'A' ? ratingsA : ratingsB;
              return (
                <div
                  key={side}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4"
                >
                  <h3 className="font-semibold text-slate-800">
                    Rate Response {side}
                  </h3>
                  {RATING_CRITERIA.map((criterion) => (
                    <RatingControl
                      key={criterion.key}
                      label={criterion.label}
                      description={criterion.description}
                      value={ratings[criterion.key]}
                      onChange={(v) => updateRating(side, criterion.key, v)}
                    />
                  ))}

                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-2">Issue Tags</p>
                    <TagSelector
                      selected={side === 'A' ? tagsA : tagsB}
                      onChange={side === 'A' ? setTagsA : setTagsB}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Preference selection */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="font-semibold text-slate-800">Choose the Better Response</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {WINNER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWinner(opt.value)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    winner === opt.value
                      ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-800">{opt.label}</span>
                  <span className="block text-xs text-slate-500 mt-0.5">{opt.description}</span>
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="explanation" className="block text-sm font-medium text-slate-700 mb-2">
                Explanation
              </label>
              <textarea
                id="explanation"
                rows={3}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Briefly explain why you chose this response..."
                className="w-full px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Evaluation'}
              </button>
              <button
                type="button"
                onClick={() => setStep('prompt')}
                className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Done */}
      {step === 'done' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
          <div className="text-5xl">✅</div>
          <h3 className="text-xl font-semibold text-slate-800">Evaluation Saved</h3>
          <p className="text-slate-500">
            Your preference ranking and annotations have been recorded. View them in History or
            check aggregate stats on the Dashboard.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors"
            >
              New Evaluation
            </button>
            <a
              href="/history"
              className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              View History
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
