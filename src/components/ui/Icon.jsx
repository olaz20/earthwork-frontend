import { cn } from '@/lib/cn'

// Material Symbols Outlined (loaded from Google Fonts in index.html)
export default function Icon({ name, size = 20, className, ...rest }) {
  return (
    <span
      aria-hidden="true"
      className={cn('material-symbols-outlined select-none', className)}
      style={{ fontSize: size }}
      {...rest}
    >
      {name}
    </span>
  )
}
