export function SimpleFeed({
  title,
  items,
}: {
  title: string
  items: Array<{ id: string; text: string; time: string }>
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">Laatste updates</span>
      </div>

      <div className="mt-3 space-y-3">
        {items.map(i => (
          <div key={i.id} className="flex items-start justify-between gap-3">
            <p className="text-sm text-slate-700 dark:text-slate-200">{i.text}</p>
            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{i.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
