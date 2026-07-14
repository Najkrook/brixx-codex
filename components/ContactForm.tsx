'use client'

import { useState } from 'react'
import { ArrowIcon } from './ArrowIcon'

export function ContactForm() {
  const [prepared, setPrepared] = useState(false)
  return (
    <form className="project-form" onSubmit={(event) => { event.preventDefault(); setPrepared(true) }}>
      <div className="project-form__row"><label>Företag<input name="company" autoComplete="organization" required /></label><label>Namn<input name="name" autoComplete="name" required /></label></div>
      <div className="project-form__row"><label>E-post<input type="email" name="email" autoComplete="email" required /></label><label>Telefon<input type="tel" name="phone" autoComplete="tel" /></label></div>
      <label>Berätta kort om platsen och era behov<textarea name="message" rows={6} required /></label>
      <button className="button button--gold" type="submit">Förbered förfrågan<ArrowIcon /></button>
      {prepared ? <p className="form-status" role="status">Tack! Kontakta oss på <a href="mailto:info@brixx.se">info@brixx.se</a> så tar vi projektet vidare. Formuläret är förberett för anslutning till ert valda formulärsystem.</p> : null}
    </form>
  )
}
