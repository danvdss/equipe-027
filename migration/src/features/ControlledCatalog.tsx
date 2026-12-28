import { FormTitle } from './FormTitle'
import { useRef, useState } from 'react'
import { ArrowLeft, ExternalLink, ListFilter, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  data,
  TYPE,
  recipeFor,
  exceptionFor,
  normalize,
  RECIPE_OVERRIDES,
} from '../domain/controlled'
import './quickexam.css'
import './documents.css'

const index = data.registros.map((entry) => ({
  entry,
  type: recipeFor(entry),
  words: normalize(entry.n + ' ' + (entry.s ?? '')),
}))
export default function ControlledCatalog() {
  const search = useRef<HTMLInputElement>(null)
  const [filter, set] = useState({ query: '', list: '', type: '' })
  const [limit, show] = useState(24)
  function change(part: Partial<typeof filter>) {
    set({ ...filter, ...part })
    show(24)
  }
  const terms = normalize(filter.query).split(' ')
  const results = index.filter(
    ({ entry, type, words }) =>
      (!filter.list || entry.l === filter.list) &&
      (!filter.type || type === filter.type) &&
      terms.every((t) => words.includes(t)),
  )
  return (
    <section className="qe qe-stack docs catalog">
      <header>
        <FormTitle kind="catalog" title="Catálogo de controlados" />
        <p className="qe-caption">
          Base local de {data.publicacao} · {data.norma}
        </p>
        <p className="qe-caption">
          Consulta de demonstração. Confira a apresentação, os adendos e a versão vigente na{' '}
          <a href={data.paginaAnvisa} target="_blank" rel="noreferrer">
            Anvisa
          </a>
          .
        </p>
      </header>
      <nav className="catalog-tools" aria-label="Atalhos do catálogo">
        <Link className="document-link" to="/receituario">
          <ArrowLeft size={18} aria-hidden="true" /> Ir ao receituário
        </Link>
        <button
          type="button"
          onClick={() => {
            search.current?.focus({ preventScroll: true })
            search.current?.scrollIntoView({ block: 'center' })
          }}
        >
          <ListFilter size={17} aria-hidden="true" /> Filtros
        </button>
      </nav>
      <div className="qe-card catalog-filters">
        <label>
          Substância ou sinônimo
          <span className="qe-field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              enterKeyHint="search"
              placeholder="Digite para pesquisar"
              autoComplete="off"
              value={filter.query}
              onChange={(e) => change({ query: e.target.value })}
            />
          </span>
        </label>
        <div className="qe-pair">
          <label>
            Lista
            <select value={filter.list} onChange={(e) => change({ list: e.target.value })}>
              <option value="">Todas as listas</option>
              {Object.entries(data.contagens).map(([l, n]) => (
                <option key={l} value={l}>
                  {l} · {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Modalidade
            <select value={filter.type} onChange={(e) => change({ type: e.target.value })}>
              <option value="">Todas as modalidades</option>
              {Object.entries(TYPE).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="qe-actions">
          <p role="status" aria-atomic="true">
            {results.length === 0
              ? 'Nenhum resultado. Revise os filtros.'
              : results.length === 1
                ? '1 resultado'
                : results.length + ' resultados'}
          </p>
          <button
            type="button"
            onClick={() => {
              change({ query: '', type: '', list: '' })
              search.current?.focus()
            }}
          >
            Limpar filtros
          </button>
        </div>
      </div>
      <div className="qe-pair">
        {results.slice(0, limit).map(({ entry: r, type }) => {
          const note = exceptionFor(r)
          return (
            <article className="qe-card" key={r.l + '-' + r.i}>
              <div>
                <p className="catalog-meta">
                  <span>Lista {r.l}</span> Nº {r.i}
                </p>
                <h2>{r.n}</h2>
              </div>
              <div>
                <strong>{TYPE[type].title}</strong>
                <p className="qe-caption">
                  {RECIPE_OVERRIDES[r.l + '|' + normalize(r.n)]
                    ? 'Modalidade definida por adendo específico'
                    : TYPE[type].subtitle}
                </p>
              </div>
              {note && <p className="qe-warning">{note}</p>}
              <details>
                <summary>
                  Sinônimos e adendos<span className="sr-only"> de {r.n}</span>
                </summary>
                {r.s && <p>{r.s}</p>}
                <p style={{ whiteSpace: 'pre-line' }}>{data.adendos[r.l]}</p>
                <a href={data.fonte} target="_blank" rel="noreferrer">
                  Consultar texto da edição <ExternalLink size={16} aria-hidden="true" />
                </a>
              </details>
            </article>
          )
        })}
      </div>
      {limit < results.length && (
        <button onClick={() => show(limit + 24)}>Mostrar mais resultados</button>
      )}
    </section>
  )
}
