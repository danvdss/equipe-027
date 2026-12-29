import { useRef, useState } from 'react'
import {
  fonts,
  weights,
  alignments,
  sizes,
  readLayout,
  writeLayout,
  type Calibration,
} from '../domain/calibration'
import { fields } from '../domain/sheet'
export default function CalibrationPanel({
  cal,
  change,
}: {
  cal: Calibration
  change: (c: Calibration) => void
}) {
  const [key, choose] = useState('nome')
  const [message, say] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const { style } = cal
  function save() {
    const url = URL.createObjectURL(new Blob([writeLayout(cal)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'equipe027-calibracao.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function select(label: string, id: 'font' | 'align' | 'weight', options: Record<string, string>) {
    return (
      <label>
        {label}
        <select
          value={style[id]}
          onChange={(e) => change({ ...cal, style: { ...style, [id]: e.target.value } })}
        >
          {Object.entries(options).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <details className="rx-layout">
      <summary>Posições, estilo e arquivo de calibração</summary>
      <div className="qe-stack">
        <label>
          Campo a ajustar
          <select value={key} onChange={(e) => choose(e.target.value)}>
            {Object.entries(fields).map(([k, f]) => (
              <option key={k} value={k}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        {(['left', 'right'] as const).map((side) => (
          <div className="qe-pair" key={side}>
            {(['x', 'y'] as const).map((axis) => {
              const label =
                (side === 'left' ? 'Via esquerda' : 'Via direita') +
                (axis === 'x' ? ' · X' : ' · Y')
              const point = cal.fields[key][side]
              return (
                <label key={axis}>
                  {label} · {point[axis]}%
                  <input
                    type="range"
                    aria-label={label}
                    aria-valuetext={
                      point[axis].toLocaleString('pt-BR') +
                      '% ' +
                      (axis === 'x' ? 'da largura' : 'da altura')
                    }
                    min={0}
                    max={100}
                    step={0.1}
                    value={point[axis]}
                    onChange={(e) =>
                      change({
                        ...cal,
                        fields: {
                          ...cal.fields,
                          [key]: {
                            ...cal.fields[key],
                            [side]: { ...point, [axis]: Number(e.target.value) },
                          },
                        },
                      })
                    }
                  />
                </label>
              )
            })}
          </div>
        ))}
        {select('Fonte', 'font', fonts)}
        <div className="qe-pair">
          {select('Peso', 'weight', weights)}
          {select('Alinhamento', 'align', alignments)}
        </div>
        {(Object.keys(sizes) as Array<keyof typeof sizes>).map((id) => {
          const [title, min, max, step] = sizes[id]
          return (
            <label key={id}>
              {title} · {style[id]}%
              <input
                type="range"
                aria-label={title}
                aria-valuetext={style[id].toLocaleString('pt-BR') + '% da altura da folha'}
                value={style[id]}
                min={min}
                max={max}
                step={step}
                onChange={(e) =>
                  change({ ...cal, style: { ...style, [id]: Number(e.target.value) } })
                }
              />
            </label>
          )
        })}
        <label className="rx-check">
          <input
            type="checkbox"
            checked={style.wrap}
            onChange={(e) => change({ ...cal, style: { ...style, wrap: e.target.checked } })}
          />
          Permitir quebra de linha
        </label>
        <p className="qe-caption">
          O arquivo contém apenas posições e estilo. Use o formato JSON da Equipe 027.
        </p>
        <div className="qe-actions">
          <button type="button" onClick={save}>
            Exportar calibração
          </button>
        </div>
        <label>
          Importar calibração
          <input
            type="file"
            ref={file}
            accept=".json,application/json"
            onChange={async (e) => {
              const selected = e.currentTarget.files?.[0]
              if (!selected) return
              try {
                if (selected.size > 50000) throw Error('Arquivo acima de 50.000 bytes.')
                const next = readLayout(JSON.parse(await selected.text()))
                if (file.current?.files?.[0] !== selected) return
                change(next)
                say('Calibração importada. Confira novamente as duas vias.')
              } catch (err) {
                say(
                  err instanceof SyntaxError
                    ? 'JSON inválido. Calibração mantida.'
                    : err instanceof Error
                      ? err.message
                      : 'Não foi possível importar.',
                )
              } finally {
                if (file.current?.files?.[0] === selected) file.current.value = ''
              }
            }}
          />
        </label>
        <p role="status">{message}</p>
      </div>
    </details>
  )
}
