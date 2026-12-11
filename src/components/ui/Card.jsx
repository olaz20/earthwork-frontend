import { cn } from '@/lib/cn'

export default function Card({ as: Tag = 'div', className, ...props }) {
  return <Tag className={cn('rounded-lg bg-surface-container-lowest shadow-sm', className)} {...props} />
}
