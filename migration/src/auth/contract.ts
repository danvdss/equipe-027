export type LoginValues = {
  username: string
  password: string
  email: string
  confirmation: string
}
export type Mode = 'login' | 'recovery' | 'password'
export type LoginProps = {
  mode: Mode
  busy: boolean
  notice: string
  locked: boolean
  offline: boolean
  dark: boolean
  onTheme: () => void
  onSubmit: (values: LoginValues) => void
  onSecondary: () => void
  onDemo?: () => void
}
export interface Gateway {
  projectBytes(): Promise<ArrayBuffer>
  verifyIdentity(): Promise<string>
  login(username: string, password: string): Promise<string>
  recover(email: string): Promise<void>
  accept(access: string, refresh: string): Promise<void>
  update(password: string): Promise<void>
  logout(): Promise<void>
  subscribe(onExpired: () => void): () => void
  dispose(): void
}
