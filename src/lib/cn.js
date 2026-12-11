import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Tell tailwind-merge that our custom `text-*` names are font sizes, not colours.
// Without this, `text-body-md text-primary` would be treated as a conflict and one would be dropped.
const FONT_SIZES = [
  'headline-xl',
  'headline-lg',
  'headline-lg-mobile',
  'headline-md',
  'body-lg',
  'body-md',
  'body-sm',
  'label-mono-lg',
  'label-mono-md',
  'label-mono-sm',
  'label-ui',
]

const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: FONT_SIZES }] } },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
