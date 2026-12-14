import { Link } from 'react-router-dom'
import { LEGAL_DOCS } from '../data/legal'

// Halaman publik Privacy Policy (/privacy) dan Terms of Service (/terms).
// Isinya sama dengan pop-up di footer; alamat ini dipakai di pengaturan login Google.
export default function LegalPage({ docKey }) {
  const doc = LEGAL_DOCS[docKey]
  if (!doc) return null

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-14">
      <p className="text-sm font-medium text-spring-green">
        <Link to="/" className="hover:underline">Home</Link> / {doc.title}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold italic text-raspberry sm:text-4xl">
        {doc.title}
      </h1>
      <p className="mt-1 text-sm font-medium text-spring-green">Last updated: {doc.updated}</p>

      <div className="mt-8 space-y-6">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-bold text-brand-green">{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text.slice(0, 30)} className="mt-2 font-medium text-neutral-800">
                {text}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
