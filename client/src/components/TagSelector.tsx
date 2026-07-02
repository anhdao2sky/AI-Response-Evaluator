import type { IssueTag } from '../types';
import { ISSUE_TAGS } from '../types';

interface TagSelectorProps {
  selected: IssueTag[];
  onChange: (tags: IssueTag[]) => void;
}

export default function TagSelector({ selected, onChange }: TagSelectorProps) {
  const toggle = (tag: IssueTag) => {
    onChange(
      selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag]
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {ISSUE_TAGS.map((tag) => {
        const active = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              active
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {active ? '✕ ' : '+ '}
            {tag}
          </button>
        );
      })}
    </div>
  );
}
