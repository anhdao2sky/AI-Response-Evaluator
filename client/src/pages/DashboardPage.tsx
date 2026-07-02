import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Evaluation } from '../types';
import { getEvaluations } from '../api/client';
import EmptyState from '../components/EmptyState';

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEvaluations()
      .then(setEvaluations)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const winnerCounts = { A: 0, B: 0, Tie: 0, 'Both Bad': 0 };
    const categoryScores: Record<string, { total: number; count: number }> = {};
    const tagCounts: Record<string, number> = {};

    for (const ev of evaluations) {
      winnerCounts[ev.winner]++;

      if (!categoryScores[ev.category]) {
        categoryScores[ev.category] = { total: 0, count: 0 };
      }
      const avgA = Object.values(ev.ratings.A).reduce((a, b) => a + b, 0) / 6;
      const avgB = Object.values(ev.ratings.B).reduce((a, b) => a + b, 0) / 6;
      categoryScores[ev.category].total += (avgA + avgB) / 2;
      categoryScores[ev.category].count++;

      for (const tag of [...ev.tags.A, ...ev.tags.B]) {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      }
    }

    const avgByCategory = Object.entries(categoryScores).map(([cat, { total, count }]) => ({
      category: cat,
      avg: total / count,
    }));

    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { winnerCounts, avgByCategory, topTags };
  }, [evaluations]);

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
        Failed to load dashboard: {error}
      </div>
    );
  }

  if (evaluations.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-slate-500 mt-1">Aggregate statistics from your evaluations</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <EmptyState
            icon="📊"
            title="No data to display"
            description="Complete a few evaluations to see winner counts, average scores by category, and common issue tags."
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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-500 mt-1">Aggregate statistics from your evaluations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Evaluations" value={evaluations.length} />
        <StatCard
          label="Response A Wins"
          value={stats.winnerCounts.A}
          sub={`${((stats.winnerCounts.A / evaluations.length) * 100).toFixed(0)}% of total`}
        />
        <StatCard
          label="Response B Wins"
          value={stats.winnerCounts.B}
          sub={`${((stats.winnerCounts.B / evaluations.length) * 100).toFixed(0)}% of total`}
        />
        <StatCard
          label="Ties / Both Bad"
          value={stats.winnerCounts.Tie + stats.winnerCounts['Both Bad']}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Average Score by Category</h3>
          {stats.avgByCategory.length === 0 ? (
            <p className="text-sm text-slate-400">No category data yet</p>
          ) : (
            <div className="space-y-3">
              {stats.avgByCategory.map(({ category, avg }) => (
                <div key={category} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-36 shrink-0">{category}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2.5">
                    <div
                      className="bg-brand-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${(avg / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-700 w-10 text-right">
                    {avg.toFixed(1)}/5
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Most Common Issue Tags</h3>
          {stats.topTags.length === 0 ? (
            <p className="text-sm text-slate-400">No issue tags recorded yet</p>
          ) : (
            <div className="space-y-3">
              {stats.topTags.map(([tag, count]) => (
                <div key={tag} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{tag}</span>
                  <span className="text-sm font-medium text-slate-500">
                    {count} occurrence{count !== 1 ? 's' : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-semibold text-slate-800 mb-4">Winner Distribution</h3>
        <div className="flex h-8 rounded-lg overflow-hidden">
          {(['A', 'B', 'Tie', 'Both Bad'] as const).map((key) => {
            const pct = (stats.winnerCounts[key] / evaluations.length) * 100;
            if (pct === 0) return null;
            const colors = {
              A: 'bg-blue-500',
              B: 'bg-purple-500',
              Tie: 'bg-slate-400',
              'Both Bad': 'bg-red-400',
            };
            return (
              <div
                key={key}
                className={`${colors[key]} flex items-center justify-center text-xs text-white font-medium`}
                style={{ width: `${pct}%` }}
                title={`${key}: ${stats.winnerCounts[key]}`}
              >
                {pct > 10 ? key : ''}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-sm" /> Response A ({stats.winnerCounts.A})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-purple-500 rounded-sm" /> Response B ({stats.winnerCounts.B})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-slate-400 rounded-sm" /> Tie ({stats.winnerCounts.Tie})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-red-400 rounded-sm" /> Both Bad ({stats.winnerCounts['Both Bad']})
          </span>
        </div>
      </div>
    </div>
  );
}
