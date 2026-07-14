'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { navigation } from '@/lib/site-data'
import { ArrowIcon } from './ArrowIcon'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const overlay = pathname === '/'
  const light = pathname === '/referenser' || pathname.startsWith('/referenser/')

  return (
    <header className={`site-header ${overlay ? 'site-header--overlay' : light ? 'site-header--light' : 'site-header--solid'}`}>
      <div className="site-header__inner shell">
        <Link className="site-logo" href="/" aria-label="BRIXX startsida" onClick={() => setOpen(false)}>
          <img src="/images/brixx-logo-white.png" alt="BRIXX Europe AB" width="260" height="82" />
        </Link>
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? 'Stäng meny' : 'Öppna meny'} onClick={() => setOpen((value) => !value)}>
          <span /><span />
        </button>
        <nav id="primary-navigation" className={`primary-nav ${open ? 'primary-nav--open' : ''}`} aria-label="Huvudmeny">
          <div className="primary-nav__links">
            {navigation.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={pathname === item.href || pathname.startsWith(`${item.href}/`) ? 'is-active' : undefined}>{item.label}</Link>)}
          </div>
          <Link className="button button--gold button--header" href="/kontakt" onClick={() => setOpen(false)}>Starta ert projekt<ArrowIcon /></Link>
        </nav>
      </div>
    </header>
  )
}
