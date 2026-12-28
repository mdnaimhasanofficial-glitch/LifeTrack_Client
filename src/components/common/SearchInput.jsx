import { Search } from 'lucide-react';

/**
 * Search field with a leading icon, shared by management pages.
 */
export default function SearchInput({
  id,
  value,
  onChange,
  placeholder = 'Search...',
  label = 'Search',
  className = '',
}) {
  return (
    <label className={`flex flex-col gap-1 ${className}`} htmlFor={id}>
      <span className="sr-only">{label}</span>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-muted"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="input-base pl-10"
        />
      </div>
    </label>
  );
}
