import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, FlaskConical, LockKeyhole, Moon, Sun } from 'lucide-react'
import logo from '../../../equipe-027.svg'
import type { LoginProps } from './contract'
import { RecordArt } from './RecordArt'
import About from '../components/About'
import './login.css'

const labels = {
  login: [
    'Acesse sua conta',
    'Use sua conta da Equipe 027 para acessar os módulos, incluindo Terapia Ocupacional.',
    'Entrar',
    'Esqueci minha senha',
  ],
  recovery: [
    'Recupere seu acesso',
    'Receba um link no seu e-mail cadastrado.',
    'Enviar link',
    'Voltar ao login',
  ],
  password: [
    'Defina sua senha',
    'Escolha uma senha exclusiva, com pelo menos 12 caracteres.',
    'Salvar senha',
    'Cancelar e sair',
  ],
} as const

type Secret = 'password' | 'confirmation'

function AccessForm({
  mode,
  busy,
  notice,
  locked,
  offline,
  onSubmit,
  onSecondary,
  onDemo,
}: LoginProps) {
  const [revealed, setRevealed] = useState<Secret | null>(null)
  const [mismatch, setMismatch] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const demo = __DEMO__ && Boolean(onDemo)
  const disabled = busy || locked
  const [title, hint, submitLabel, secondaryLabel] = labels[mode]
  const isNew = mode === 'password'

  useEffect(() => {
    if (
      !locked &&
      !demo &&
      (mode !== 'login' || window.matchMedia?.('(min-width: 900px)').matches)
    ) {
      form.current?.querySelector('input')?.focus({ preventScroll: true })
    }
  }, [mode, locked, demo])

  useEffect(() => {
    const mask = () => setRevealed(null)
    window.addEventListener('blur', mask)
    document.addEventListener('visibilitychange', mask)
    return () => {
      window.removeEventListener('blur', mask)
      document.removeEventListener('visibilitychange', mask)
    }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRevealed(null)
    if (disabled || offline || demo) return
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '')
    if (isNew && read('password') !== read('confirmation')) {
      setMismatch(true)
      event.currentTarget.querySelector<HTMLInputElement>('#access-confirmation')?.focus()
      return
    }
    // FormData já capturou os valores. Não conservar senhas no DOM durante o envio.
    event.currentTarget
      .querySelectorAll<HTMLInputElement>('.access-secret input')
      .forEach((field) => {
        field.value = ''
      })
    onSubmit({
      username: read('username'),
      email: read('email'),
      password: read('password'),
      confirmation: read('confirmation'),
    })
  }

  function secret(name: Secret, label: string) {
    const shown = revealed === name && !disabled
    const action =
      (shown ? 'Ocultar ' : 'Mostrar ') + (name === 'password' ? 'senha' : 'confirmação da senha')
    const id = 'access-' + name
    return (
      <div
        className="access-field"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setRevealed(null)
        }}
      >
        <label htmlFor={id}>{label}</label>
        <div className="access-secret">
          <input
            id={id}
            type={shown ? 'text' : 'password'}
            name={name}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            spellCheck={false}
            minLength={isNew ? 12 : undefined}
            required
            disabled={disabled}
            onInput={() => setMismatch(false)}
            aria-invalid={mismatch && name === 'confirmation'}
            aria-describedby={mismatch && name === 'confirmation' ? 'access-error' : undefined}
          />
          <button
            type="button"
            className="icon-button"
            title={action}
            aria-label={action}
            aria-controls={id}
            disabled={disabled}
            onMouseDown={(event) => {
              if (document.activeElement?.id === id) event.preventDefault()
            }}
            onClick={(event) => {
              if (document.activeElement?.id !== id) event.currentTarget.focus()
              setRevealed(shown ? null : name)
            }}
          >
            {shown ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      ref={form}
      className="access-panel"
      aria-labelledby="access-title"
      aria-busy={busy}
      onSubmit={submit}
      onInvalid={() => setRevealed(null)}
    >
      <div className="access-badge">
        {demo ? <FlaskConical /> : <LockKeyhole />}
        {demo ? 'Demonstração local' : 'TCR - pesquisa em desenvolvimento'}
      </div>
      <h1 id="access-title">{demo ? 'Explore o sistema' : title}</h1>
      <p>{demo ? 'Use apenas dados fictícios. Esta prévia não aceita credenciais.' : hint}</p>
      {demo ? (
        <>
          <label className="access-field">
            Usuário
            <input disabled placeholder="Exemplo" autoComplete="off" />
          </label>
          <label className="access-field">
            Senha
            <input disabled placeholder="••••••••••" autoComplete="off" />
          </label>
        </>
      ) : (
        <>
          {mode === 'login' && (
            <label className="access-field">
              Usuário
              <input
                name="username"
                autoCapitalize="none"
                spellCheck={false}
                autoComplete="username"
                placeholder="Seu usuário"
                required
                disabled={disabled}
              />
            </label>
          )}
          {mode === 'recovery' && (
            <label className="access-field">
              E-mail de recuperação
              <input
                name="email"
                autoCapitalize="none"
                spellCheck={false}
                type="email"
                autoComplete="email"
                required
                disabled={disabled}
              />
            </label>
          )}
          {mode !== 'recovery' && secret('password', isNew ? 'Nova senha' : 'Senha')}
          {isNew && secret('confirmation', 'Confirme a senha')}
          {mismatch && (
            <p id="access-error" role="alert">
              As senhas precisam ser iguais.
            </p>
          )}
          {offline && (
            <p className="access-message" role="status">
              Sem conexão. Restabeleça a conexão para continuar.
            </p>
          )}
        </>
      )}
      <p role="status" className="access-message" aria-atomic="true">
        {notice || (busy ? 'Processando solicitação…' : '')}
      </p>
      {demo ? (
        <button type="button" className="access-primary" onClick={onDemo} disabled={disabled}>
          Explorar demonstração <ArrowRight size={19} />
        </button>
      ) : (
        <>
          <button className="access-primary" type="submit" disabled={disabled || offline}>
            {submitLabel}
            <ArrowRight size={19} />
          </button>
          <button
            className="access-secondary"
            type="button"
            disabled={disabled}
            onClick={onSecondary}
          >
            {secondaryLabel}
          </button>
        </>
      )}
      <p className="access-foot">
        Os rascunhos são temporários. Recarregar ou fechar esta página apaga o preenchimento.
      </p>
    </form>
  )
}

export default function Login(props: LoginProps) {
  const theme = props.dark ? 'Usar tema claro' : 'Usar tema escuro'
  return (
    <div className="viva access-shell" data-theme={props.dark ? 'dark' : 'light'}>
      <header className="brand-row">
        <div className="brand">
          <img src={logo} alt="" width="38" height="38" />
          <span>
            Equipe <b>027</b>
          </span>
        </div>
        <About compact />
        <button
          type="button"
          className="icon-button"
          title={theme}
          aria-label={theme}
          onClick={props.onTheme}
        >
          {props.dark ? <Sun size={21} /> : <Moon size={21} />}
        </button>
      </header>
      <main className="access-grid">
        <AccessForm key={props.onDemo ? 'demo' : props.mode} {...props} />
        <section className="access-project" aria-labelledby="project-title">
          <p className="eyebrow">Atenção Primária à Saúde</p>
          <h2 id="project-title">
            Registros clínicos,
            <br />
            <strong>cuidado em equipe.</strong>
          </h2>
          <p>
            Este projeto de Trabalho de Conclusão de Residência (TCR) busca facilitar o registro
            multiprofissional na Atenção Primária à Saúde.
          </p>
          <RecordArt />
        </section>
      </main>
    </div>
  )
}
