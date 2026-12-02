import type { ReactNode } from 'react'

interface PanelProps {
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

export default function Panel({ title, action, className = '', children }: PanelProps) {
  return (
    <section className={`panel ${className}`} aria-label={title}>
      <h2 className="panel-title">
        {title}
        {action}
      </h2>
      {children}
    </section>
  )
}
