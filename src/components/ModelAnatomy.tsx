// The throughline strip (PROJECT.md §2 / §10.6 item "tier system + throughline
// in-page"): every track index states this model's form / loss / optimiser so
// the unifying pattern from the Start-here track stays visible across methods.
// Server component — purely presentational.

export function ModelAnatomy({
  accent = "var(--c-regression)",
  form,
  loss,
  optimiser,
}: {
  accent?: string;
  form: React.ReactNode;
  loss: React.ReactNode;
  optimiser: React.ReactNode;
}) {
  const cells: [string, React.ReactNode][] = [
    ["Form", form],
    ["Loss", loss],
    ["Optimiser", optimiser],
  ];
  return (
    <div className="anatomy" style={{ ["--ask" as string]: accent }}>
      {cells.map(([label, value]) => (
        <div key={label}>
          <div className="anatomy-label">{label}</div>
          <div className="anatomy-value">{value}</div>
        </div>
      ))}
    </div>
  );
}
