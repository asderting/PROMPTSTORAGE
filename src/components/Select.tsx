import { ChevronDown } from "lucide-react";

type Option = { value: string; label: string };

type Props = {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  className?: string;
  ariaLabel?: string;
};

export function Select({ value, onChange, options, className, ariaLabel }: Props) {
  return (
    <div className={`relative inline-flex ${className ?? ""}`}>
      <select
        aria-label={ariaLabel}
        className="input appearance-none pr-8 cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}
