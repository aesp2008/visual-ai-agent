interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <input
      className="search-bar"
      type="search"
      placeholder="Search by URL, title, or description…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
