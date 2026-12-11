import { cn } from '@/lib/cn'

const VARIANTS = {
  primary:
    'bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary',
  secondary: 'bg-primary-container text-on-primary hover:bg-nav-active',
  tertiary:
    'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low',
}

// `as` lets you render a router <Link> with button styling: <Button as={Link} to="/x" />
export default function Button({ as, variant = 'tertiary', className, type, ...props }) {
  const Comp = as ?? 'button'
  return (
    <Comp
      type={Comp === 'button' ? (type ?? 'button') : undefined}
      className={cn(
        'inline-flex h-8 items-center justify-center gap-space-xs rounded-sm px-space-md text-body-md font-semibold transition-colors',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}
