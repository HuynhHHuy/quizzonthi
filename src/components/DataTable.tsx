interface DataTableProps {
  rows: string[][];
}

export function DataTable({ rows }: DataTableProps) {
  if (!rows || rows.length === 0) return null;
  const [header, ...body] = rows;

  return (
    <div className="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr className="bg-blue-50/80 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
            {header.map((cell, idx) => (
              <th
                key={idx}
                className={`border-b border-r border-slate-200 px-3 py-2.5 font-semibold last:border-r-0 dark:border-slate-700 ${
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
              className="border-b border-slate-200 bg-white last:border-b-0 odd:bg-slate-50/40 dark:border-slate-700 dark:bg-slate-900 dark:odd:bg-slate-900/60"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`border-r border-slate-200 px-3 py-2 last:border-r-0 dark:border-slate-700 ${
                    cIdx === 0
                      ? 'font-medium text-slate-800 dark:text-slate-200'
                      : 'text-center tabular-nums text-slate-700 dark:text-slate-300'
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
