export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
}) {
  return (
    <section className="flex flex-col gap-2">
      {eyebrow && <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">{eyebrow}</p>}
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      {subtitle && <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>}
    </section>
  )
}
