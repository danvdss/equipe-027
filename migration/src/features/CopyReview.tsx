import { useState } from 'react'
import { Copy } from 'lucide-react'

type Props = { value: string; pending: boolean; select: () => void }

export default function CopyReview({ value, pending, select }: Props) {
  const [status, setStatus] = useState<{ source: string; message: string } | null>(null)
  async function copy() {
    if (pending || !value.trim()) return
    try {
      await navigator.clipboard.writeText(value)
      setStatus({ source: value, message: 'Texto da revisão copiado.' })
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
      <button type="button" disabled={pending || !value.trim()} onClick={copy}>
        <Copy size={17} aria-hidden="true" />
        Copiar revisão
      </button>
      <span className="qe-caption" role="status">
        {!pending && status?.source === value ? status.message : ''}
      </span>
    </div>
  )
}
