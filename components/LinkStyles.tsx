import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowIcon } from './ArrowIcon'

export function ArrowLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <Link className={`arrow-link ${className}`} href={href}><span>{children}</span><ArrowIcon /></Link>
}

export function PrimaryButton({ href, children, variant = 'gold' }: { href: string; children: ReactNode; variant?: 'gold' | 'outline' }) {
  return <Link className={`button button--${variant}`} href={href}>{children}<ArrowIcon /></Link>
}
