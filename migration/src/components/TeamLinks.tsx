import { ArrowUpRight, LayoutGrid } from 'lucide-react'
import './teamLinks.css'
const entries = [
  [
    'SISPEC',
    'Portal de serviços',
    'https://lagarto.mms.inf.br/sispec/login',
    'M4 21V5h16v16 M8 5V3h8v2 M9 10h6 M12 7v6 M9 21v-5h6v5',
  ],
  [
    'Drive da equipe',
    'Abrir o Google Drive',
    'https://drive.google.com/drive/u/0/mobile/my-drive?hl=pt-br&pli=1',
    'M3 7h7l2 2h9v11H3z M3 7V4h7l2 3',
  ],
  [
    'Risco cardiovascular',
    'Calculadora da SBC',
    'https://departamentos.cardiol.br/sbc-da/2015/calculadoraer2017/etapa1.html',
    'M20 5c-3-3-7 0-8 2-1-2-5-5-8-2-5 5 8 16 8 16S25 10 20 5 M5 12h4l2-4 3 8 2-4h3',
  ],
  [
    'CKD-EPI',
    'CKD-EPI 2021 · SBN',
    'https://sbn.org.br/medicos/utilidades/calculadoras-nefrologicas/ckd-epi-2021/',
    'M6 3h12v18H6z M9 7h6 M9 11h1 M14 11h1 M9 15h1 M14 15h1',
  ],
]
export default function TeamLinks({ home = false }: { home?: boolean }) {
  const cards = (
    <div className="team-grid">
      {entries.map(([name, description, url, path]) => (
        <a key={name} href={url} rel="noopener noreferrer" target="_blank">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={path} />
          </svg>
          <span>
            <strong>{name}</strong>
            <small>{description}</small>
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
          <span className="sr-only">Abre em nova aba</span>
        </a>
      ))}
    </div>
  )
  if (home)
    return (
      <section className="team-tools" aria-label="Atalhos da equipe">
        <h2>Atalhos da equipe</h2>
        {cards}
      </section>
    )
  return (
    <details className="team-tools">
      <summary>
        <LayoutGrid size={16} aria-hidden="true" />
        Atalhos da equipe
      </summary>
      {cards}
    </details>
  )
}
