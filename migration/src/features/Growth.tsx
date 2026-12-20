import { useState } from 'react'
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
function Chart({ m, type }: { m: Measurements; type: Indicator }) {
  const [name, unit] = types[type]
  const data = rows(m, type)
  const issue = pointIssue(m, type)
  const age = m.months,
    value = m.values[type]
  const [start, end] = type === 'head' ? [0, 24] : m.range
  if (!data.length || age === null || age > end) return <p>{issue}</p>
  const min = Math.max(0, Math.floor(Math.min(...data.map((r) => r[1])) * 0.9))
  const max = Math.ceil(Math.max(...data.map((r) => r[7])) * 1.05)
  const x = (v: number) => 50 + (430 * (v - start)) / (end - start)
  const y = (v: number) => 20 + (215 * (max - v)) / (max - min)
  const outside = value !== null && (value < min || value > max)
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
  anchors[0] = Math.min(anchors[0], 231)
  for (let i = 1; i < 7; i++) anchors[i] = Math.min(anchors[i], anchors[i - 1] - 19)
  const cx = x(age)
  return (
    <figure>
      <div
        className="growth-scroll"
        role="region"
        tabIndex={0}
        aria-label={'Gráfico de ' + name.toLowerCase()}
      >
        <svg viewBox="-24 -6 567 296" role="img" aria-label={label}>
          {grid.map((i) => {
            const a = start + ((end - start) * i) / 4,
              b = min + ((max - min) * i) / 4
            return (
              <g key={i}>
                <path stroke="#35505e" d={'M50 ' + y(b) + 'H480 M' + x(a) + ' 20V235'} />
                <text x={42} y={y(b) + 4} textAnchor="end">
                  {fmt(b)}
                </text>
                <text x={x(a)} y="255" textAnchor="middle">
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
                <line x1="480" x2="500" y1={tips[i]} y2={anchors[i]} stroke={color} />
                <text x="504" y={anchors[i] + 4} fill={color}>
                  {i > 3 ? '+' : ''}
                  {i - 3}
                </text>
              </g>
            )
          })}
          {!issue && value !== null && (
            <g data-measurement={type}>
              <path d={'M' + cx + ' 20V235'} stroke="#fff" strokeDasharray="3 4" />
              {outside ? (
                <path
                  fill="#fff"
                  d={'M' + cx + ' ' + (value > max ? '20 l-7 12' : '235 l-7 -12') + ' h14 Z'}
                />
              ) : (
                <circle r="6" cx={cx} cy={y(value)} stroke="#081b28" strokeWidth="2" fill="#fff" />
              )}
            </g>
          )}
          <text x="265" y="278" textAnchor="middle">
            Idade cronológica (meses)
          </text>
        </svg>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  )
}
export default function Growth({ values }: { values: Values }) {
  const [type, select] = useState<Indicator>('weight')
  const [zoom, changeZoom] = useState(false)
  const [all, expand] = useState(false)
  const m = model(values)
  return (
    <section
      className={'growth-react qe-stack' + (zoom ? ' zoom' : '')}
      aria-label="Curvas de crescimento"
    >
      <h3>Curvas de crescimento</h3>
      {m.reason ? (
        <p role="status">{m.reason}</p>
      ) : (
        <>
          <p>
            {m.sex === 'f' ? 'Feminino' : 'Masculino'} · {m.days} dias · {fmt(m.months)} meses na
            escala
          </p>
          {!all && (
            <label>
              Indicador
              <select value={type} onChange={(e) => select(e.target.value as Indicator)}>
                {indicators.map((k) => (
                  <option key={k} value={k}>
                    {types[k][0]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="button" aria-pressed={all} onClick={() => expand(!all)}>
            {all ? 'Ver um indicador' : 'Ver os quatro indicadores'}
          </button>
          <button type="button" aria-pressed={zoom} onClick={() => changeZoom(!zoom)}>
            {zoom ? 'Ajustar à tela' : 'Ampliar gráfico'}
          </button>
          {(all ? indicators : [type]).map((k) => (
            <div key={k}>
              <strong>
                {types[k][0]} · {fmt(m.values[k])} {types[k][1]}
              </strong>
              <Chart m={m} type={k} />
            </div>
          ))}
          <p>
            As linhas mostram a referência de −3 a +3 desvios-padrão. A linha contínua marca a
            mediana. O ponto branco representa a medida atual e o triângulo indica valor fora da
            escala.
          </p>
        </>
      )}
      <p>
        Referências da OMS incluídas no projeto. Visualização local sem classificação automática.{' '}
        <a
          href="https://www.who.int/tools/child-growth-standards/standards/"
          target="_blank"
          rel="noreferrer"
        >
          Consultar referências
        </a>
      </p>
    </section>
  )
}
