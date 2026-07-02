interface ResponsePanelProps {
  label: string;
  content: string;
  loading?: boolean;
}

export default function ResponsePanel({ label, content, loading }: ResponsePanelProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">{label}</h3>
        <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
          Model hidden
        </span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto response-scroll min-h-[200px] max-h-[400px]">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-full" />
            <div className="h-3 bg-slate-200 rounded w-5/6" />
            <div className="h-3 bg-slate-200 rounded w-4/6" />
            <div className="h-3 bg-slate-200 rounded w-full" />
            <div className="h-3 bg-slate-200 rounded w-3/4" />
          </div>
        ) : content ? (
          <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans leading-relaxed">
            {content}
          </pre>
        ) : (
          <p className="text-sm text-slate-400 italic">
            Response will appear here after generation.
          </p>
        )}
      </div>
    </div>
  );
}
