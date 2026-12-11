import { cn } from '@/lib/cn'

// Shared look for text inputs, textareas and selects (see DESIGN.md: orange focus ring).
export function controlClass(hasError, extra) {
  return cn(
    'w-full rounded-sm bg-surface-container-low text-on-surface shadow-sm transition-colors focus:bg-surface-container-lowest focus:ring-1 focus:outline-none',
    hasError ? 'ring-1 ring-error focus:ring-error' : 'focus:ring-secondary-container',
    extra,
  )
}