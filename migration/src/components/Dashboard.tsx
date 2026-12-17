import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { laboratory, legacyModules } from './modules'

// Geometria dos tubos e da estante adaptada da gravura "lab" do Viva.
function LabArt() {
  return (
    <svg
      className="lab-art"
      aria-hidden="true"
      viewBox="0 0 208 168"
      stroke="#142b39"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse fill="#083e49" opacity=".15" stroke="none" cx="105" cy="143" rx="80" ry="8" />
      {['#77c4f5', '#61d9bc', '#ff897f'].map((color, index) => (
        <g
          key={color}
          transform={`translate(${48 + index * 43} ${index === 1 ? 22 : 34}) rotate(${(index - 1) * 12} 14 92)`}
        >
          <rect width="28" height="95" rx="14" fill="#eef8f6" />
          <path d="M5 47Q10 41 23 46V81a9 9 0 0 1-18 0Z" fill={color} />
          <rect x="-4" y="-6" width="36" height="19" rx="5" fill={color} />
          <path d="M6 22h9m-9 8h5m-5 8h9" />
        </g>
      ))}
      <rect x="34" y="87" width="12" height="48" rx="3" fill="#345268" />
      <rect x="162" y="87" width="12" height="48" rx="3" fill="#345268" />
      <rect x="26" y="82" width="156" height="15" rx="5" fill="#bbd4da" />
      <rect x="26" y="132" width="156" height="12" rx="5" fill="#77c4f5" />
    </svg>
  )
}

export default function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Painel de módulos</h1>
      <Link to={laboratory.path} className="lab-entry">
        <div>
          <span className="eyebrow">QuickExam</span>
          <h2>{laboratory.name}</h2>
          <p>Busque um exame, registre o resultado e revise o texto.</p>
          <span className="lab-cta">
            Abrir módulo <ArrowRight size={18} />
          </span>
        </div>
        <LabArt />
      </Link>
      <h2 className="legacy-title">Disponíveis apenas na versão atual</h2>
      <ul className="legacy-list">
        {legacyModules.map(({ name, icon: Icon }) => (
          <li key={name}>
            <Icon size={21} aria-hidden />
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
