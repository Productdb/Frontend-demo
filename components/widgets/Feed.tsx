import Link from 'next/link'

export function Feed({
  title,
  items,
  href,
}: {
  title: string
  items: Array<{ id: string; text: string; time: string }>
  href: string
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-200">
          Open
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {items.map(it => (
          <div key={it.id} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-3 dark:border-slate-800/70 dark:bg-slate-900/30">
            <p className="text-sm font-medium">{it.text}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{it.time}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
