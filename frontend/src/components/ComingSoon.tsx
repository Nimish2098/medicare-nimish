import { Clock3 } from 'lucide-react'

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="coming-soon">
      <span className="coming-soon-icon"><Clock3 size={20} /></span>
      <div>
        <span className="eyebrow">COMING SOON</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </section>
  )
}
