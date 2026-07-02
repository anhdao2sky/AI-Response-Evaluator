interface RatingControlProps {
  label: string;
  description?: string;
  value: number;
  onChange: (value: number) => void;
}

export default function RatingControl({ label, description, value, onChange }: RatingControlProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
          {value}/5
        </span>
      </div>
      {description && <p className="text-xs text-slate-500">{description}</p>}
      <div className="flex gap-1.5 mt-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 h-8 rounded-md text-sm font-medium transition-all ${
              n <= value
                ? 'bg-brand-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
            }`}
            aria-label={`Rate ${n} out of 5 for ${label}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
