import { useId, useRef, useState } from 'react'
import { BookOpen, ChevronRight, Download, X } from 'lucide-react'
import history from '../../CHANGELOG.md?raw'
import PracticeGuide from './PracticeGuide'
import './about.css'

const [intro, ...sections] = history.trim().split(/^## /m)
const version = sections[0].split(' · ')[0]
function Changes() {
  return (
    <div className="about-changes">
      <p>{intro.replace(/^# .*/, '').trim()}</p>
      <a
        href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(history)}
        download={'Equipe027-O-que-mudou-' + version + '.md'}
      >
        <Download size={18} aria-hidden="true" />
        Baixar O que mudou
      </a>
      {sections.map((section) => {
        const [title, ...lines] = section.trim().split(/\r?\n/)
        return (
          <section key={title}>
            <h3>{title}</h3>
            <ul>
              {lines
                .filter((line) => line.startsWith('- '))
                .map((line) => (
                  <li key={line}>{line.slice(2).replace(/ \([a-f0-9, ]+\)$/, '')}</li>
                ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export default function About({ compact = false }: { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [section, setSection] = useState('Como usar')
  const options =
    __DEMO__ && !compact ? ['Como usar', 'O que mudou', 'Roteiro'] : ['Como usar', 'O que mudou']
  return (
    <>
      <button
        type="button"
        className={compact ? 'about-link' : 'about-card'}
        aria-haspopup="dialog"
        onClick={() => {
          setSection('Como usar')
          dialog.current?.showModal()
          dialog.current?.scrollTo(0, 0)
        }}
      >
        <BookOpen aria-hidden="true" size={compact ? 18 : 24} />
        <span>Sobre {!compact && <small>Guia de uso e novidades · {version}</small>}</span>
        {!compact && <ChevronRight aria-hidden="true" size={19} />}
      </button>
      <dialog className="about-guide" aria-labelledby={title} ref={dialog}>
        <div className="about-top">
          <header>
            <h2 id={title}>Sobre o Equipe 027</h2>
            <button type="button" aria-label="Fechar" onClick={() => dialog.current?.close()}>
              <X aria-hidden="true" size={21} />
            </button>
          </header>
          <div className="about-options" role="group" aria-label="Conteúdo do Sobre">
            {options.map((label) => (
              <button
                type="button"
                key={label}
                aria-pressed={section === label}
                onClick={() => {
                  setSection(label)
                  dialog.current?.scrollTo(0, 0)
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {__DEMO__ && section === 'Roteiro' ? (
          <PracticeGuide />
        ) : section === 'O que mudou' ? (
          <Changes />
        ) : (
          <div className="about-body">
            <p className="about-version">{version} · Em desenvolvimento</p>
            <p>
              O Equipe 027 é um Trabalho de Conclusão de Residência (TCR) em desenvolvimento para a
              Atenção Primária à Saúde. Reúne 14 módulos para organizar consultas, revisar exames e
              preparar documentos. A equipe confere o conteúdo e registra a versão final no
              prontuário oficial.
            </p>
            <h3>Do primeiro acesso ao fim da consulta</h3>
            <ol>
              <li>
                <strong>Escolha um módulo</strong>
                {__DEMO__ && 'Na demonstração, use apenas dados fictícios. '}
                No painel, pressione Ctrl + K ou use “Buscar módulo”. Para começar uma nota livre,
                escolha “Evolução geral”. Nos resultados, use Home e End para ir ao início ou ao fim
                da lista. Ctrl + K seleciona o termo para uma nova busca.
              </li>
              <li>
                <strong>Registre e confira</strong>
                Preencha apenas o que foi informado ou realizado. Compare o texto gerado com a ficha
                e corrija as pendências. Para retomar na mesma aba, abra “Rascunhos” no painel.
              </li>
              <li>
                <strong>Transfira o texto revisado</strong>
                “Copiar revisão” coloca o texto na área de transferência. Confira o paciente no
                prontuário, cole o texto e confirme a gravação. Não há envio automático.
              </li>
              <li>
                <strong>Encerre o atendimento</strong>Use “Novo atendimento” antes de trocar de
                paciente. Essa ação limpa as fichas e o histórico da aba. Arquivos, impressões e a
                área de transferência ficam fora dessa limpeza.
              </li>
            </ol>
            <details>
              <summary>Receituário e impressão</summary>
              <p>
                Em “Calibrar impressão”, imprima a folha de teste em A4 paisagem a 100%. Confira os
                quadrados de 100 mm com uma régua. Use Ctrl + Enter para alternar entre edição e
                conferência das duas vias. A emissão e a assinatura cabem ao profissional
                responsável.
              </p>
            </details>
            <details>
              <summary>Renovação de medicamentos</summary>
              <p>
                Separe os pedidos dos medicamentos em uso contínuo (MUC). Registre a avaliação e a
                decisão de cada item. Use “Revisar medicamentos” para voltar ao campo que precisa de
                conferência.
              </p>
            </details>
            <p className="about-note">
              Os rascunhos são temporários. Recarregar ou fechar a página apaga o preenchimento. O
              histórico da sessão também é temporário.
            </p>
          </div>
        )}
      </dialog>
    </>
  )
}
