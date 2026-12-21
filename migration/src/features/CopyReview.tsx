import ReviewDocument from './ReviewDocument'
import { SaveReview } from '../components/SessionHistory'
import { useContext, useState } from 'react'
import { Copy } from 'lucide-react'

type Props = { value: string; pending: boolean; select: () => void }

export default function CopyReview({ value, pending, select }: Props) {
  const save = useContext(SaveReview)
  const [status, setStatus] = useState<{ source: string; message: string } | null>(null)
  async function copy() {
    if (pending || !value.trim()) return
    if (__DEMO__) save?.(value)
    try {
      await navigator.clipboard.writeText(value)
      setStatus({
        source: value,
        message: __DEMO__
          ? 'Texto da revisão copiado.'
          : 'Texto copiado. Confira o paciente, cole e salve no prontuário oficial. O rascunho continua aberto.',
      })
    } catch {
      select()
      setStatus({
        source: value,
        message: 'O navegador não permitiu a cópia. Copie o texto selecionado manualmente.',
      })
    }
  }
  return (
    <div className="qe-actions">
      <button
        data-copy-review
        type="button"
        aria-keyshortcuts="Control+Enter Meta+Enter"
        title="Ctrl + Enter no editor da evolução"
        disabled={pending || !value.trim()}
        onClick={copy}
      >
        <Copy size={17} aria-hidden="true" />
        Copiar revisão
      </button>
      {save && (
        <button
          type="button"
          disabled={pending || !value.trim()}
          onClick={() => {
            save(value)
            setStatus({ source: value, message: 'Texto guardado no histórico desta sessão.' })
          }}
        >
          Salvar no histórico
        </button>
      )}
      <ReviewDocument disabled={pending || !value.trim()} value={value} />
      <span className="qe-caption" role="status">
        {!pending && status?.source === value ? status.message : ''}
      </span>
    </div>
  )
}
