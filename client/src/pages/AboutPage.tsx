export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">About This Project</h2>
        <p className="text-slate-500 mt-1">
          A portfolio demonstration of AI response evaluation workflows
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">What Is This?</h3>
        <p className="text-slate-600 leading-relaxed">
          AI Response Evaluator is a full-stack web application that lets you compare two AI-generated
          responses side-by-side, rate them on a structured rubric, annotate issues, and record a
          preference ranking. It mirrors the core workflows used in AI training, RLHF (Reinforcement
          Learning from Human Feedback), and quality assurance for large language models.
        </p>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Relevance to AI Trainer / RLHF Work</h3>
        <ul className="space-y-3 text-slate-600">
          <li className="flex gap-3">
            <span className="text-brand-600 font-bold shrink-0">→</span>
            <span>
              <strong className="text-slate-800">Preference ranking:</strong> Choosing Response A, B,
              Tie, or Both Bad mirrors the pairwise comparison tasks used to train reward models.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-600 font-bold shrink-0">→</span>
            <span>
              <strong className="text-slate-800">Structured rubrics:</strong> Multi-dimensional scoring
              (accuracy, safety, reasoning) aligns with evaluation frameworks used by AI labs and
              Handshake AI Trainer programs.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-600 font-bold shrink-0">→</span>
            <span>
              <strong className="text-slate-800">Issue annotation:</strong> Tagging hallucinations,
              unsafe advice, and instruction-following failures builds labeled datasets for model
              improvement.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-600 font-bold shrink-0">→</span>
            <span>
              <strong className="text-slate-800">Blind evaluation:</strong> Model names are hidden during
              rating to reduce evaluator bias — a standard practice in human evaluation pipelines.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-brand-600 font-bold shrink-0">→</span>
            <span>
              <strong className="text-slate-800">Prompt engineering:</strong> Category-specific prompts
              test model behavior across coding, safety, reasoning, and creative tasks.
            </span>
          </li>
        </ul>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Tech Stack</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            'React + TypeScript',
            'Vite',
            'Tailwind CSS',
            'Node.js + Express',
            'OpenAI API',
            'Anthropic API',
            'JSON Storage',
          ].map((tech) => (
            <span
              key={tech}
              className="bg-slate-50 text-slate-700 px-3 py-2 rounded-lg text-sm text-center border border-slate-100"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Demo Mode</h3>
        <p className="text-slate-600 leading-relaxed">
          The app includes a fallback demo mode that works without API keys. When{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">OPENAI_API_KEY</code> or{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">ANTHROPIC_API_KEY</code> are
          not configured, realistic sample responses are returned so you can explore the full
          evaluation workflow at no cost.
        </p>
      </section>
    </div>
  );
}
