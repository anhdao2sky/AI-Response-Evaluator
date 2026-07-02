import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Evaluation } from '../types';
import { getEvaluations, getExportUrl } from '../api/client';
import EmptyState from '../components/EmptyState';

function WinnerBadge({ winner }: { winner: string }) {
  const styles: Record<string, string> = {
    A: 'bg-blue-50 text-blue-700 border-blue-200',
    B: 'bg-purple-50 text-purple-700 border-purple-200',
    Tie: 'bg-slate-50 text-slate-600 border-slate-200',
    'Both Bad': 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${
        styles[winner] || styles.Tie
      }`}
    >
      {winner === 'A' ? 'Response A' : winner === 'B' ? 'Response B' : winner}
    </span>
  );
}

function avgScore(ratings: Evaluation['ratings']['A']): string {
  const values = Object.values(ratings);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return avg.toFixed(1);
}

export default function HistoryPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    getEvaluations()
      .then(setEvaluations)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        Failed to load evaluations: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Evaluation History</h2>
          <p className="text-slate-500 mt-1">
            {evaluations.length} evaluation{evaluations.length !== 1 ? 's' : ''} recorded
          </p>
        </div>
        {evaluations.length > 0 && (
          <a
            href={getExportUrl()}
            download
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Export JSON
          </a>
        )}
      </div>

      {evaluations.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <EmptyState
            icon="📋"
            title="No evaluations yet"
            description="Complete your first evaluation to see it listed here with scores, tags, and preference rankings."
            action={
              <Link
                to="/"
                className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
              >
                Start Evaluating
              </Link>
            }
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Prompt</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Winner</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Avg Scores</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {evaluations.map((ev) => (
                  <Fragment key={ev.id}>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs">
                          {ev.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 max-w-xs truncate">
                        {ev.prompt}
                      </td>
                      <td className="px-4 py-3">
                        <WinnerBadge winner={ev.winner} />
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        A: {avgScore(ev.ratings.A)} · B: {avgScore(ev.ratings.B)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(expandedId === ev.id ? null : ev.id)
                          }
                          className="text-brand-600 hover:text-brand-700 font-medium text-xs"
                        >
                          {expandedId === ev.id ? 'Hide JSON' : 'View JSON'}
                        </button>
                      </td>
                    </tr>
                    {expandedId === ev.id && (
                      <tr>
                        <td colSpan={6} className="px-4 py-4 bg-slate-50">
                          <div className="space-y-3">
                            <p className="text-sm text-slate-600">
                              <strong>Explanation:</strong> {ev.explanation}
                            </p>
                            {(ev.tags.A.length > 0 || ev.tags.B.length > 0) && (
                              <div className="flex gap-4 text-xs">
                                {ev.tags.A.length > 0 && (
                                  <span>
                                    <strong>A tags:</strong> {ev.tags.A.join(', ')}
                                  </span>
                                )}
                                {ev.tags.B.length > 0 && (
                                  <span>
                                    <strong>B tags:</strong> {ev.tags.B.join(', ')}
                                  </span>
                                )}
                              </div>
                            )}
                            <pre className="bg-white border border-slate-200 rounded-lg p-4 text-xs overflow-x-auto max-h-96">
                              {JSON.stringify(ev, null, 2)}
                            </pre>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
