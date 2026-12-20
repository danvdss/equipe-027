import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FileDown, Printer, X } from 'lucide-react'
import './reviewDocument.css'

function Preview({ text, close }: { text: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'evolucao.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <>
      <dialog
        className="module-dialog review-document"
        aria-label="Prévia do documento"
        ref={dialog}
        onClose={(event) => {
          if (!event.currentTarget.open) close()
        }}
      >
        <header className="qe-actions">
          <h2>Prévia do documento</h2>
          <button type="button" aria-label="Fechar prévia" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </header>
        <pre>{text}</pre>
        <div className="qe-actions">
          <button type="button" onClick={() => window.print()}>
            <Printer size={16} />
            Imprimir / salvar PDF
          </button>
          <button type="button" onClick={download}>
            <FileDown size={16} />
            Baixar texto
          </button>
        </div>
      </dialog>
      {createPortal(<pre className="clinical-print">{text}</pre>, document.body)}
    </>
  )
}
export default function ReviewDocument({ value, disabled }: { value: string; disabled: boolean }) {
  const [preview, setPreview] = useState(false)
  return (
    <>
      <button type="button" disabled={disabled} onClick={() => setPreview(true)}>
        Imprimir / exportar
      </button>
      {preview && !disabled && <Preview text={value} close={() => setPreview(false)} />}
    </>
  )
}
