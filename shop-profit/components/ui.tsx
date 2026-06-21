export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function BigButton({
  children,
  type = "button",
  onClick,
  disabled,
  variant = "primary",
}: {
  children: React.ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
}) {
  const styles = {
    primary: "bg-brand-600 text-white active:bg-brand-700",
    secondary: "bg-gray-100 text-gray-800 active:bg-gray-200",
    danger: "bg-red-600 text-white active:bg-red-700",
  }[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-2xl py-4 text-lg font-semibold transition disabled:opacity-50 ${styles}`}
    >
      {children}
    </button>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  placeholder,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  prefix?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-600">{label}</span>
      <div className="flex items-center rounded-2xl border border-gray-200 bg-white px-4 focus-within:border-brand-500">
        {prefix && <span className="mr-2 text-gray-400">{prefix}</span>}
        <input
          inputMode="decimal"
          type="number"
          value={value}
          placeholder={placeholder ?? "0"}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent py-4 text-2xl font-semibold outline-none"
        />
      </div>
    </label>
  );
}

export function KpiCard({ label, value, sub, tone = "default" }: { label: string; value: string; sub?: string; tone?: "default" | "good" | "bad" }) {
  const toneClass = tone === "good" ? "text-brand-600" : tone === "bad" ? "text-red-600" : "text-gray-900";
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${toneClass}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
    </Card>
  );
}
