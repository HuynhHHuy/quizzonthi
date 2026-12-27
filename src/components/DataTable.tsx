interface DataTableProps {
  rows: string[][];
}

export function DataTable({ rows }: DataTableProps) {
  if (!rows || rows.length === 0) return null;
  const [header, ...body] = rows;

  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-[var(--line)]">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr className="bg-[var(--sheet-subtle)] text-[var(--ink)]">
            {header.map((cell, idx) => (
              <th
                key={idx}
                className={`border-b border-r border-[var(--line)] px-3 py-2.5 font-semibold last:border-r-0 ${
                  idx === 0 ? 'text-left' : 'text-center'
                }`}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="border-b border-[var(--line)] bg-[var(--sheet)] last:border-b-0"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`border-r border-[var(--line)] px-3 py-2 last:border-r-0 ${
                    cIdx === 0
                      ? 'font-medium text-[var(--ink)]'
                      : 'text-center tabular-nums text-[var(--ink-muted)]'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
