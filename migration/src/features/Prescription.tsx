import CalibrationPanel from './CalibrationPanel'
import { FormTitle } from './FormTitle'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { background, fields } from '../domain/sheet'
import {
  defaults,
  drawSheet,
  height,
  width,
  medications,
  type Draft,
  type SheetIssue,
} from '../domain/prescription'
import './quickexam.css'
import './documents.css'

export default function Prescription({
  onDraft,
  onEdit,
}: {
  onDraft: (path: string, active: boolean) => void
  onEdit: (field: HTMLInputElement | null) => void
}) {
  const [form, set] = useState<Draft>({})
  const [undo, save] = useState<Draft | null>(null)
  const [cal, calibrate] = useState(defaults)
  const [guides, showGuides] = useState(false)
  const start = useRef<HTMLDivElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const [checked, confirmSheet] = useState(false)
  const [image, load] = useState<HTMLImageElement | null>(null)
  const issueId = useId()
  const [errors, warn] = useState<SheetIssue[]>([{ message: 'Preparando a folha…' }])
  const canvas = useRef<HTMLCanvasElement>(null)
  const dirty = Object.values(form).some((v) => v.trim())
  useEffect(() => onDraft('/receituario', dirty || !!undo), [dirty, undo, onDraft])
  useEffect(() => {
    const img = new Image()
    img.onload = () => load(img)
    img.onerror = () => warn([{ message: 'Falha ao abrir o modelo. Recarregue a prévia.' }])
    img.src = background
    return () => {
      img.onload = img.onerror = null
    }
  }, [])
  useLayoutEffect(() => {
    if (!image) return
    const context = canvas.current?.getContext('2d')
    warn(
      context
        ? drawSheet(context, image, form, cal, guides)
        : [{ message: 'Prévia indisponível neste navegador.' }],
    )
  }, [image, form, cal, guides])
  function update(next: Draft) {
    confirmSheet(false)
    set(next)
  }
  function input(key: string, label: string) {
    const describedBy = errors
      .flatMap(({ field }, i) => (field === key ? [issueId + i] : []))
      .join(' ')
    return (
      <label>
        {label}
        <input
          name={key}
          aria-invalid={dirty && !!describedBy}
          aria-describedby={(dirty && describedBy) || undefined}
          autoComplete="off"
          value={form[key] ?? ''}
          onFocus={(e) => onEdit(e.currentTarget)}
          onSelect={(e) => onEdit(e.currentTarget)}
          onBlur={(e) => onEdit(e.currentTarget)}
          onChange={(e) => {
            onEdit(e.currentTarget)
            update({ ...form, [key]: e.target.value })
          }}
        />
      </label>
    )
  }
  const allowed = !!image && checked && !errors.length
  function output(print: boolean) {
    if (!allowed || !canvas.current) return
    if (!image) return
    const sheet = document.createElement('canvas')
    sheet.width = width * 2
    sheet.height = height * 2
    const ctx = sheet.getContext('2d')
    if (!ctx) {
      window.alert('Não foi possível montar a folha.')
      return
    }
    ctx.scale(2, 2)
    const issues = drawSheet(ctx, image, form, cal)
    if (issues.length) {
      warn(issues)
      confirmSheet(false)
      return
    }
    const url = sheet.toDataURL('image/png')
    if (print) {
      const target = window.open('', '_blank')
      if (!target) {
        window.alert('Permita abrir a janela de impressão.')
        return
      }
      target.opener = null
      const doc = target.document
      doc.title = __DEMO__ ? 'Simulação • Equipe 027' : 'Receituário • Minuta'
      const style = doc.createElement('style')
      style.textContent =
        '@page{size:A4 landscape;margin:0}body{margin:0}img{display:block;width:297mm;height:210mm}'
      doc.head.append(style)
      const img = doc.createElement('img')
      img.onload = () => {
        target.onafterprint = () => target.close()
        target.print()
      }
      img.src = url
      doc.body.append(img)
    } else {
      const a = document.createElement('a')
      a.download = __DEMO__ ? 'receituario-simulacao.png' : 'receituario-minuta.png'
      a.href = url
      a.click()
    }
  }
  return (
    <section className="qe docs">
      <header>
        <FormTitle kind="rx" title="Receituário" searchable />
        <p>
          {__DEMO__
            ? 'Simulação com dados fictícios. A ferramenta não valida a prescrição.'
            : 'Minuta para conferência. A emissão e a assinatura cabem ao profissional responsável.'}
        </p>
      </header>
      <nav className="qe-actions rx-switch" aria-label="Visualização do receituário">
        <button onClick={() => start.current?.querySelector('input')?.focus()}>Preencher</button>
        <button
          onClick={() => {
            preview.current?.focus({ preventScroll: true })
            preview.current?.scrollIntoView({ block: 'start' })
          }}
        >
          Pré-visualizar
        </button>
      </nav>
      <div className="qe-grid">
        <div className="qe-stack" ref={start}>
          <div className="qe-card">
            <h2>Identificação</h2>
            {input('nome', __DEMO__ ? 'Nome fictício' : 'Nome do paciente')}
            {input('endereco', __DEMO__ ? 'Endereço fictício' : 'Endereço do paciente')}
            <div className="qe-actions">
              <button
                disabled={!dirty}
                onClick={() => {
                  if (window.confirm('Limpar o receituário atual?')) {
                    save(form)
                    onEdit(null)
                    update({})
                  }
                }}
              >
                Limpar ficha
              </button>
              {undo && (
                <button
                  onClick={() => {
                    if (!dirty || window.confirm('Substituir o conteúdo atual?')) {
                      update(undo)
                      save(null)
                    }
                  }}
                >
                  Desfazer limpeza
                </button>
              )}
            </div>
          </div>
          <div className="qe-card" data-field-group="Medicamentos">
            <div className="rx-tools">
              <h2>Medicamentos</h2>
              <Link className="document-link" to="/controlados">
                <BookOpen size={18} aria-hidden="true" /> Consultar controlados
              </Link>
            </div>
            {medications.map((key, i) => (
              <div className="qe-stack rx-item" key={key}>
                {input(key, fields[key].label)}
                {input(key + 'Pos', 'Posologia ' + (i + 1))}
              </div>
            ))}
          </div>
        </div>
        <div className="qe-card rx-review" ref={preview} tabIndex={-1}>
          <h2>Conferência das duas vias</h2>
          <div className="qe-actions">
            <p>A4 paisagem · 297 × 210 mm · PNG 3368 × 2380</p>
            <button aria-pressed={guides} onClick={() => showGuides(!guides)}>
              {guides ? 'Ocultar guias' : 'Mostrar guias'}
            </button>
            <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
              {zoom ? 'Ver folha inteira' : 'Ampliar vias'}
            </button>
          </div>
          <details>
            <summary>Calibrar impressão</summary>
            <p>
              Desloque o texto de cada via em até 3 mm. Valores positivos movem para a direita ou
              para baixo.
            </p>
            <div className="qe-pair">
              {(['leftX', 'leftY', 'rightX', 'rightY', 'scale'] as const).map((k) => {
                const scale = k === 'scale'
                const title = scale
                  ? 'Tamanho do texto'
                  : (k.startsWith('left') ? 'Esquerda' : 'Direita') +
                    (k.endsWith('X') ? ' horizontal' : ' vertical')
                return (
                  <label key={k}>
                    {title} · {cal[k]} {scale ? '%' : 'mm'}
                    <input
                      type="range"
                      name={k}
                      data-field-label={title}
                      aria-label={title}
                      min={scale ? 90 : -3}
                      max={scale ? 105 : 3}
                      step={scale ? 1 : 0.1}
                      value={cal[k]}
                      onChange={(e) => {
                        confirmSheet(false)
                        calibrate({ ...cal, [k]: Number(e.target.value) })
                      }}
                    />
                  </label>
                )
              })}
            </div>
            <CalibrationPanel
              cal={cal}
              change={(next) => {
                calibrate(next)
                confirmSheet(false)
              }}
            />
            <button
              onClick={() => {
                calibrate(defaults)
                confirmSheet(false)
              }}
            >
              Restaurar calibração
            </button>
          </details>
          <div
            className={zoom ? 'rx-scroll rx-zoom' : 'rx-scroll'}
            tabIndex={0}
            role="region"
            aria-label="Visualização das vias"
          >
            <canvas
              ref={canvas}
              width={width}
              height={height}
              aria-label={
                __DEMO__
                  ? 'Duas vias idênticas do preenchimento, sem validade'
                  : 'Duas vias da minuta para conferência'
              }
            />
          </div>
          <details>
            <summary>Conferir conteúdo em texto</summary>
            {Object.keys(fields).map(
              (key) =>
                (form[key]?.trim() || form[key + 'Pos']?.trim()) && (
                  <p key={key}>
                    <strong>{fields[key].label}</strong> {form[key]}
                    {form[key + 'Pos']?.trim() && <> · Posologia {form[key + 'Pos']}</>}
                  </p>
                ),
            )}
          </details>
          <div role="status" className="rx-issues">
            {errors.map(({ message, field }, i) =>
              dirty && field ? (
                <button
                  key={message}
                  id={issueId + i}
                  type="button"
                  onClick={() => {
                    const target = start.current?.querySelector<HTMLInputElement>(
                      'input[name="' + field + '"]',
                    )
                    target?.focus({ preventScroll: true })
                    target?.scrollIntoView({ block: 'center' })
                  }}
                >
                  {message}
                </button>
              ) : (
                <p key={message}>{message}</p>
              ),
            )}
          </div>
          <label className="rx-check">
            <input
              type="checkbox"
              disabled={!!errors.length}
              checked={checked}
              onChange={(e) => confirmSheet(e.target.checked)}
            />
            Conferi o preenchimento e a legibilidade nas duas vias.
          </label>
          <div className="qe-actions">
            <button className="qe-primary" disabled={!allowed} onClick={() => output(true)}>
              Imprimir
            </button>
            <button disabled={!allowed} onClick={() => output(false)}>
              Exportar PNG
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
