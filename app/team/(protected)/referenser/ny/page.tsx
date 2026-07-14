import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ReferenceUploadForm } from '@/components/team/ReferenceUploadForm'

export const metadata = { title: 'Ny referens' }

export default function NewReferencePage() {
  return <main className="team-page team-page--upload"><div className="team-page-heading"><div><Link href="/team"><ArrowLeft size={18} />Till referensbanken</Link><p className="team-eyebrow">Ny referens</p><h1>Publicera från fältet.</h1><p>Lägg till bilder och det viktigaste nu. Allt går att justera senare.</p></div></div><ReferenceUploadForm /></main>
}
