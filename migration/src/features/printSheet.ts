import type { offsets } from '../domain/calibration'

export function displacement(amount: number, horizontal: boolean) {
  if (!amount) return '0 mm · sem deslocamento'
  const direction = horizontal
    ? amount > 0
      ? 'para a direita'
      : 'para a esquerda'
    : amount > 0
      ? 'para baixo'
      : 'para cima'
  return Math.abs(amount).toLocaleString('pt-BR') + ' mm ' + direction
}

export function printWindow(title: string) {
  const target = window.open('', '_blank')
  if (!target) {
    window.alert('Permita abrir a janela de impressão.')
    return
  }
  target.opener = null
  const doc = target.document
  doc.documentElement.lang = 'pt-BR'
  doc.title = title
  const style = doc.createElement('style')
  style.textContent =
    '@page{size:A4 landscape;margin:0}body{margin:0}img{display:block;width:297mm;height:210mm}'
  doc.head.append(style)
  target.onafterprint = () => target.close()
  return target
}

// A prova recebe somente as quatro medidas. As referências ficam fixas no papel.
export function printProof({ leftX, leftY, rightX, rightY }: Omit<typeof offsets, 'scale'>) {
  const target = printWindow('Equipe 027 · Teste de impressão')
  if (!target) return
  const doc = target.document
  const style = doc.createElement('style')
  style.textContent = `
 body{font:11pt/1.4 Arial,sans-serif;text-align:center;display:flex;width:297mm;color:#17272b}
 section{width:148.5mm;padding-top:14mm}
 h1{font-size:16pt;margin:0}
 p{margin:2mm auto;max-width:116mm}
 figure{position:relative;width:100mm;height:100mm;margin:8mm auto;outline:0.2mm solid}
 figure:before,figure:after{content:"";position:absolute;inset:50% 0 auto;border-top:0.2mm dashed}
 figure:after{transform:rotate(90deg)}
 i{position:absolute;border:0.6mm solid;width:4mm;height:4mm;transform:translate(-50%,-50%);border-radius:50%}
 footer{margin:5mm auto;font-size:10pt}`
  doc.head.append(style)
  function add(parent: HTMLElement, tag: string, text = '') {
    const node = doc.createElement(tag)
    node.textContent = text
    parent.append(node)
    return node
  }
  function side(name: string, x: number, y: number) {
    const panel = add(doc.body, 'section')
    add(panel, 'h1', 'Teste de impressão · via ' + name)
    add(panel, 'p', 'Equipe 027 · A4 paisagem · Tamanho real (100%)')
    add(panel, 'p', 'Meça os lados do quadrado. Cada lado deve ter 100 mm.')
    const square = add(panel, 'figure')
    square.setAttribute('role', 'img')
    square.setAttribute('aria-label', 'Referência de 100 mm por 100 mm · via ' + name)
    const mark = add(square, 'i')
    mark.style.left = 50 + x + 'mm'
    mark.style.top = 50 + y + 'mm'
    add(panel, 'p', 'O círculo mostra o deslocamento do texto em relação ao centro.')
    add(panel, 'p', 'Horizontal · ' + displacement(x, true))
    add(panel, 'p', 'Vertical · ' + displacement(y, false))
    add(panel, 'footer', 'Medida impressa ______ × ______ mm   ·   Impressora __________________')
  }
  side('esquerda', leftX, leftY)
  side('direita', rightX, rightY)
  target.print()
}
