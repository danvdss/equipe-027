import { useId, useRef } from 'react'
import { BookOpen, ChevronRight, X } from 'lucide-react'
import './about.css'

export default function About({ compact = false }: { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  return (
    <>
      <button
        type="button"
        className={compact ? 'about-link' : 'about-card'}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal()
          dialog.current?.scrollTo(0, 0)
        }}
      >
        <BookOpen aria-hidden="true" size={compact ? 18 : 24} />
        <span>
          Sobre
          {!compact && <small>Conheça o projeto e veja como usar</small>}
        </span>
        {!compact && <ChevronRight aria-hidden="true" size={19} />}
      </button>
      <dialog className="about-guide" aria-labelledby={title} ref={dialog}>
        <header>
          <h2 id={title}>Sobre o Equipe 027</h2>
          <button type="button" aria-label="Fechar" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" size={21} />
          </button>
        </header>
        <div>
          <p>
            O Equipe 027 ajuda profissionais da Atenção Primária à Saúde a organizar evoluções,
            exames e receitas. É um Trabalho de Conclusão de Residência (TCR) em desenvolvimento.
          </p>
          <h3>Como usar</h3>
          <ol>
            <li>
              <strong>Escolha um módulo</strong>
              {__DEMO__ && 'Na demonstração, use apenas dados fictícios. '}
              No painel, use a busca ou toque em um cartão, como “Evolução geral”.
            </li>
            <li>
              <strong>Preencha a ficha</strong>
              Registre os dados do atendimento. Para continuar depois, volte ao painel e selecione
              “Rascunhos”.
            </li>
            <li>
              <strong>Revise antes de usar</strong>
              Confira o texto antes de copiar ou imprimir. O Equipe 027 não substitui o prontuário
              oficial.
            </li>
          </ol>
          <p className="about-note">
            Os rascunhos são temporários. Recarregar ou fechar a página apaga o preenchimento. Antes
            de trocar de paciente, use “Novo atendimento” para limpar as fichas e o histórico.
          </p>
        </div>
      </dialog>
    </>
  )
}
