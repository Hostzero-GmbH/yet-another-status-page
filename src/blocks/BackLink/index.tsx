import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { CopyLinkButton } from '@/components/status/CopyLinkButton'
import type { BlockProps } from '../types'

export function BackLinkBlock({ block }: BlockProps<'backLink'>) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        {block.label}
      </Link>
      {block.showCopyLink && <CopyLinkButton />}
    </div>
  )
}
