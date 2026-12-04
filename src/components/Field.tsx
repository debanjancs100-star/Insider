const cls =
  'w-full bg-[#242821]/85 border border-white/12 rounded-[12px] px-4 py-3 text-sm font-light text-white placeholder:text-white/35 focus:border-[#b7cca8]/60 focus:bg-[#242821] focus:outline-none transition-colors';

export function Field({ label, value, onChange, type = 'text', required, multiline, placeholder, minLength }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean;
  multiline?: boolean; placeholder?: string; minLength?: number;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.16em] text-white/60 mb-2 font-medium">{label}</span>
      {multiline
        ? <textarea value={value} rows={4} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} />
        : <input type={type} value={value} required={required} minLength={minLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} />}
    </label>
  );
}
