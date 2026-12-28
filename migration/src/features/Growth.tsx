import { useId, useRef, useState } from 'react'
import { ChartSpline, ChevronDown, Expand, X } from 'lucide-react'
import {
  fmt,
  model,
  pointIssue,
  rows,
  types,
  type Indicator,
  type Measurements,
} from '../domain/growth'
import type { Values } from '../domain/specialty'
import './growth.css'
const indicators = Object.keys(types) as Indicator[]
const colors = ['#e5baff', '#ff989e', '#ffda79', '#57e5c1', '#ffda79', '#ff989e', '#e5baff']
const grid = [0, 1, 2, 3, 4]
function scale(data: number[][], value: number | null) {
  const min = Math.max(0, Math.floor(Math.min(...data.map((r) => r[1])) * 0.9))
  const max = Math.ceil(Math.max(...data.map((r) => r[7])) * 1.05)
  return { min, max, outside: value !== null && (value < min || value > max) }
}
function Chart({ m, type, zoom }: { m: Measurements; type: Indicator; zoom: boolean }) {
  const [name, unit] = types[type]
  const data = rows(m, type)
  const issue = pointIssue(m, type)
  const age = m.months,
    value = m.values[type]
  const [start, end] = type === 'head' ? [0, 24] : m.range
  if (!data.length || age === null || age > end) return <p>{issue}</p>
  const { min, max, outside } = scale(data, value)
  const x = (v: number) => 58 + (272 * (v - start)) / (end - start)
  const y = (v: number) => 16 + (166 * (max - v)) / (max - min)
  const label =
    issue ||
    name +
      ' de ' +
      fmt(value) +
      ' ' +
      unit +
      ' aos ' +
      fmt(age) +
      ' meses.' +
      (outside ? ' Fora da escala. Confira a medida e a unidade.' : '')
  // Keep curve labels legible where adjacent lines converge.
  const tips = data[data.length - 1].slice(1).map(y)
  const anchors = [...tips]
  for (let i = 5; i >= 0; i--) anchors[i] = Math.max(anchors[i], anchors[i + 1] + 19)
  anchors[0] = Math.min(anchors[0], 182)
  for (let i = 1; i < 7; i++) anchors[i] = Math.min(anchors[i], anchors[i - 1] - 19)
  const cx = x(age)
  return (
    <figure>
      <div
        className="growth-plot"
        role={zoom ? 'region' : undefined}
        tabIndex={zoom ? 0 : undefined}
        aria-label={zoom ? 'Gráfico de ' + name.toLowerCase() : undefined}
      >
        <svg viewBox="0 0 382 239" role="img" aria-label={name + ' por idade. ' + label}>
          {grid.map((i) => {
            const a = start + ((end - start) * i) / 4,
              b = min + ((max - min) * i) / 4
            return (
              <g key={i}>
                <path stroke="#395766" d={'M58 ' + y(b) + 'H330 M' + x(a) + ' 16V182'} />
                <text x={51} y={y(b) + 5} textAnchor="end">
                  {fmt(b)}
                </text>
                <text x={x(a)} y="204" textAnchor="middle">
                  {fmt(a)}
                </text>
              </g>
            )
          })}
          {colors.map((color, i) => {
            const path = data
              .map((r, j) => (j ? 'L' : 'M') + x(r[0]).toFixed(2) + ',' + y(r[i + 1]).toFixed(2))
              .join(' ')
            return (
              <g key={i}>
                <path
                  d={path}
                  fill="none"
                  stroke={color}
                  strokeWidth={i === 3 ? 2.6 : 1.6}
                  strokeDasharray={i === 3 ? undefined : '5 3'}
                />
                <line x1="330" x2="346" y1={tips[i]} y2={anchors[i]} stroke={color} />
                <text x="350" y={anchors[i] + 5} fill={color}>
                  {i > 3 ? '+' : ''}
                  {i - 3}
                </text>
              </g>
            )
          })}
          {!issue && value !== null && (
            <g data-measurement={type}>
              <path d={'M' + cx + ' 16V182'} stroke="#fff" strokeDasharray="3 4" />
              {outside ? (
                <path
                  fill="#fff"
                  d={'M' + cx + ' ' + (value > max ? '16 l-7 12' : '182 l-7 -12') + ' h14 Z'}
                />
              ) : (
                <circle r="6" cx={cx} cy={y(value)} stroke="#081b28" strokeWidth="2" fill="#fff" />
              )}
            </g>
          )}
          <text x="194" y="228" textAnchor="middle">
            Idade cronológica (meses)
          </text>
        </svg>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  )
}
function measure(m: Measurements, key: Indicator) {
  const value = m.values[key]
  return value == null ? '—' : fmt(value) + ' ' + types[key][1]
}

function measureStatus(m: Measurements, key: Indicator) {
  const issue = pointIssue(m, key)
  if (issue) return issue
  return scale(rows(m, key), m.values[key]).outside
    ? 'Fora da escala. Confira a medida e a unidade.'
    : 'Aferição atual'
}
function Measures({ m }: { m: Measurements }) {
  return (
    <table className="growth-table">
      <caption className="sr-only">Medidas e posição nas curvas do atendimento atual</caption>
      <thead>
        <tr>
          <th scope="col">Indicador</th>
          <th scope="col">Medida e visualização</th>
        </tr>
      </thead>
      <tbody>
        {indicators.map((key) => (
          <tr key={key}>
            <th scope="row">{types[key][0]}</th>
            <td>
              <strong>{measure(m, key)}</strong>
              {!m.reason && <span>{measureStatus(m, key)}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
function Plots({
  m,
  selected,
  zoom = false,
}: {
  m: Measurements
  selected: Indicator[]
  zoom?: boolean
}) {
  return (
    <>
      <div className="growth-plots" data-zoom={zoom}>
        {selected.map((key) => (
          <div key={key} className="growth-indicator">
            <div className="growth-name">
              <strong>{types[key][0]}</strong>
              <b>{measure(m, key)}</b>
            </div>
            <Chart m={m} type={key} zoom={zoom} />
          </div>
        ))}
      </div>
      <p className="growth-key">
        A linha contínua indica a mediana. As linhas tracejadas vão de −3 a +3 desvios-padrão. O
        ponto branco marca a medida atual. Um triângulo indica valor fora da escala.
      </p>
    </>
  )
}
export default function Growth({ values }: { values: Values }) {
  const [type, select] = useState<Indicator>('weight')
  const [all, expand] = useState(false)
  const [collapsed, collapse] = useState(false)
  const [enlarged, enlarge] = useState(false)
  const [zoom, setZoom] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const id = useId()
  const m = model(values)
  const context =
    m.reason ||
    [m.sex === 'f' ? 'Feminino' : 'Masculino', m.days + ' dias', fmt(m.months) + ' meses'].join(
      ' · ',
    )
  return (
    <section className="growth-react" aria-label="Curvas de crescimento">
      <div className="growth-heading">
        <h3>
          <ChartSpline size={20} aria-hidden="true" />
          Curvas de crescimento
        </h3>
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-controls={id}
          aria-label={collapsed ? 'Mostrar curvas' : 'Recolher curvas'}
          onClick={() => collapse(!collapsed)}
        >
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </div>
      <p className="growth-context" role="status">
        {context}
      </p>
      <div id={id} hidden={collapsed}>
        {!collapsed && (
          <>
            {!m.reason && (
              <>
                <div className="growth-select" role="group" aria-label="Escolher indicador">
                  {indicators.map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={!all && type === key}
                      onClick={() => {
                        select(key)
                        expand(false)
                      }}
                    >
                      <span>{types[key][0]}</span>
                      <b>{measure(m, key)}</b>
                    </button>
                  ))}
                </div>
                <Plots m={m} selected={all ? indicators : [type]} />
              </>
            )}
            <div className="growth-actions">
              <button
                type="button"
                ref={opener}
                disabled={!!m.reason}
                aria-haspopup="dialog"
                onClick={() => {
                  if (!m.reason && dialog.current) {
                    enlarge(true)
                    dialog.current.showModal()
                    dialog.current.scrollTop = 0
                  }
                }}
              >
                <Expand size={17} aria-hidden="true" />
                Ampliar gráfico
              </button>
              {!m.reason && (
                <button type="button" aria-pressed={all} onClick={() => expand(!all)}>
                  {all ? 'Ver um indicador' : 'Ver os quatro indicadores'}
                </button>
              )}
            </div>
            <details className="growth-data">
              <summary>Medidas deste atendimento</summary>
              <Measures m={m} />
            </details>
            <p className="growth-key">
              Referências da OMS, sem classificação automática.{' '}
              <a
                href={
                  m.range[0] === 60
                    ? 'https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators'
                    : 'https://www.who.int/tools/child-growth-standards/standards'
                }
                target="_blank"
                rel="noreferrer"
              >
                Consultar referências
              </a>
            </p>
          </>
        )}
      </div>
      <dialog
        className="growth-dialog"
        ref={dialog}
        aria-labelledby={id + '-title'}
        onClose={() => {
          enlarge(false)
          setZoom(false)
          opener.current?.focus({ preventScroll: true })
        }}
      >
        <div className="growth-heading">
          <h2 id={id + '-title'}>Curvas de crescimento</h2>
          <button type="button" aria-label="Fechar" onClick={() => dialog.current?.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        {enlarged && !m.reason && (
          <div className="growth-body">
            <p className="growth-context">{context}</p>
            <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
              {zoom ? 'Ajustar à tela' : 'Aumentar escala'}
            </button>
            {zoom && (
              <p className="growth-key">
                Deslize o gráfico na horizontal ou use as setas para percorrer a escala ampliada.
              </p>
            )}
            <Plots m={m} selected={indicators} zoom={zoom} />
            <Measures m={m} />
            <p className="growth-key">
              Referências da OMS. A visualização usa somente as medidas deste atendimento, sem
              classificação automática.
            </p>
          </div>
        )}
      </dialog>
    </section>
  )
}
