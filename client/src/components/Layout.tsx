import { NavLink, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getApiStatus } from '../api/client';

const navItems = [
  { to: '/', label: 'Evaluate', icon: '⚖️' },
  { to: '/history', label: 'History', icon: '📋' },
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/about', label: 'About', icon: 'ℹ️' },
];

export default function Layout() {
  const [demoMode, setDemoMode] = useState<boolean | null>(null);

  useEffect(() => {
    getApiStatus()
      .then((s) => setDemoMode(s.demoMode))
      .catch(() => setDemoMode(true));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top navigation bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                AI
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900 leading-tight">
                  AI Response Evaluator
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Compare · Rate · Annotate
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.icon}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Demo mode banner */}
        {demoMode === true && (
          <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 text-center text-sm text-amber-800">
            <strong>Demo Mode</strong> — Add <code className="bg-amber-100 px-1 rounded">OPENAI_API_KEY</code> and{' '}
            <code className="bg-amber-100 px-1 rounded">ANTHROPIC_API_KEY</code> to{' '}
            <code className="bg-amber-100 px-1 rounded">.env</code> for live AI generation
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        AI Response Evaluator — Portfolio project demonstrating RLHF-style evaluation workflows
      </footer>
    </div>
  );
}
