import { cn } from '../../utils/format.js'

export function Card({ className, children, ...props }) {
  return <div className={cn('card', className)} {...props}>{children}</div>
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4', className)}>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-[22px] font-semibold tracking-tight text-navy-800">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

const variants = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  danger: 'bg-rose-50 text-rose-700 border-rose-200/70',
  info: 'bg-blue-50 text-blue-700 border-blue-200/70',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/70',
  purple: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
}

export function Badge({ variant = 'neutral', className, children, dot = false }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium', variants[variant], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', variant === 'success' ? 'bg-emerald-500' : variant === 'danger' ? 'bg-rose-500' : variant === 'warning' ? 'bg-amber-500' : variant === 'purple' ? 'bg-indigo-500' : 'bg-blue-500')} />}
      {children}
    </span>
  )
}

export function Button({ variant = 'secondary', size = 'md', className, children, ...props }) {
  const sizes = { sm: 'px-2.5 py-1.5 text-xs', md: '', lg: 'px-4 py-2.5 text-sm' }
  return (
    <button className={cn(`btn-${variant}`, sizes[size], className)} {...props}>
      {children}
    </button>
  )
}

export function StatCard({ label, value, sublabel, icon: Icon, tone = 'blue', trend }) {
  const tones = {
    blue: 'bg-blue-50 text-brand-600',
    navy: 'bg-navy-50 text-navy-700',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-navy-800">{value}</p>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            {trend && <span className={cn('font-medium', trend.positive ? 'text-emerald-600' : trend.negative ? 'text-rose-600' : 'text-slate-500')}>{trend.value}</span>}
            {sublabel && <span className="truncate">{sublabel}</span>}
          </div>
        </div>
        {Icon && <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', tones[tone])}><Icon size={18} /></div>}
      </div>
    </Card>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><Icon size={20} /></div>}
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
