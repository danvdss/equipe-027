import { FormTitle } from './FormTitle'
import { useState } from 'react'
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
    <section className="qe qe-stack docs">
      <header>
        <FormTitle kind="catalog" title="Catálogo de controlados" />
        <p>
          Base local de {data.publicacao} · {data.norma}
        </p>
        <p>
          Consulta de demonstração. Confira a apresentação, os adendos e a versão vigente na{' '}
          <a href={data.paginaAnvisa} target="_blank" rel="noreferrer">
            Anvisa
          </a>
          .
        </p>
      </header>
      <div className="qe-card">
        <label>
          Substância ou sinônimo
          <input
            type="search"
            autoComplete="off"
            value={filter.query}
            onChange={(e) => change({ query: e.target.value })}
          />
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
          <button onClick={() => change({ query: '', type: '', list: '' })}>Limpar filtros</button>
          <Link to="/receituario">Ir ao receituário</Link>
        </div>
      </div>
      <p role="status">
        {results.length ? results.length + ' resultado(s)' : 'Nenhum resultado. Revise os filtros.'}
      </p>
      <div className="qe-pair">
        {results.slice(0, limit).map(({ entry: r, type }) => {
          const note = exceptionFor(r)
          return (
            <article className="qe-card" key={r.l + '-' + r.i}>
              <div>
                Lista {r.l} · Nº {r.i}
                <h3>{r.n}</h3>
              </div>
              <div>
                <strong>{TYPE[type].title}</strong>
                <p>
                  {RECIPE_OVERRIDES[r.l + '|' + normalize(r.n)]
                    ? 'Modalidade definida por adendo específico'
                    : TYPE[type].subtitle}
                </p>
              </div>
              {note && <p className="qe-warning">{note}</p>}
              <details>
                <summary>Sinônimos e adendos de {r.n}</summary>
                {r.s && <p>{r.s}</p>}
                <p style={{ whiteSpace: 'pre-line' }}>{data.adendos[r.l]}</p>
                <a href={data.fonte} target="_blank" rel="noreferrer">
                  Consultar texto da edição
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
