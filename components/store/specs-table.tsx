export function SpecsTable({ specs }: { specs: Record<string, unknown> }) {
  const rows = Object.entries(specs ?? {});
  if (!rows.length) return null;
  return (
    <div className="overflow-hidden rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] backdrop-blur-xl">
      <dl className="divide-y divide-[var(--c-glass-border)]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[140px_1fr] gap-4 px-5 py-3.5 text-sm sm:grid-cols-[180px_1fr]">
            <dt className="capitalize text-on-surface-variant/70">{k.replace(/[-_]/g, " ")}</dt>
            <dd className="text-on-surface">{String(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
