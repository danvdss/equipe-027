// Elementos individuais de app.js e enhancements.js. A ordem narrativa é independente da ordem de busca.
export interface Exam {
  readonly key: string
  readonly title: string
  readonly group: string
  readonly unit: string
}

function group(group: string, rows: readonly (readonly [string, string?, string?])[]): Exam[] {
  return rows.map(([key, title = key, unit = '']) => ({ group, key, title, unit }))
}

export const catalog: readonly Exam[] = [
  ...group('Hemograma', [
    ['Hb', 'Hemoglobina', 'g/dL'],
    ['Ht', 'Hematócrito', '%'],
    ['Leuco', 'Leucócitos', '/mm3'],
    ['Neutro', 'Neutrófilos', '%'],
    ['Linf', 'Linfócitos', '%'],
    ['Mono', 'Monócitos', '%'],
    ['Eos', 'Eosinófilos', '%'],
    ['Baso', 'Basófilos', '%'],
    ['Plaq', 'Plaquetas', '/mm3'],
    ['VCM', 'Volume corpuscular médio'],
    ['HCM', 'Hemoglobina corpuscular média'],
    ['CHCM', 'Concentração de hemoglobina corpuscular média'],
    ['RDW', 'RDW', '%'],
  ]),
  ...group('Glicemia', [
    ['Glic', 'Glicemia de jejum', 'mg/dL'],
    ['HbA1c', 'Hemoglobina glicada', '%'],
  ]),
  ...group('Função renal', [
    ['Cr', 'Creatinina', 'mg/dL'],
    ['Ur', 'Ureia'],
    ['TFG/eTFG', 'Taxa de filtração glomerular estimada', 'mL/min/1,73m2'],
  ]),
  ...group('Função hepática', [
    ['TGO', 'Aspartato aminotransferase (AST)'],
    ['TGP', 'Alanina aminotransferase (ALT)'],
    ['GGT'],
    ['FA', 'Fosfatase alcalina'],
    ['BT', 'Bilirrubina total'],
    ['BD', 'Bilirrubina direta'],
    ['BI', 'Bilirrubina indireta'],
    ['Albumina'],
  ]),
  ...group('Perfil lipídico', [
    ['CT', 'Colesterol total', 'mg/dL'],
    ['HDL', 'Colesterol HDL', 'mg/dL'],
    ['LDL', 'Colesterol LDL', 'mg/dL'],
    ['TG', 'Triglicerídeos', 'mg/dL'],
    ['VLDL'],
  ]),
  ...group('Eletrólitos', [
    ['Na', 'Sódio', 'mmol/L'],
    ['K', 'Potássio', 'mmol/L'],
    ['Ca', 'Cálcio'],
    ['Mg', 'Magnésio'],
    ['Cl', 'Cloreto'],
  ]),
  ...group('Tireoide', [['TSH', 'Hormônio tireoestimulante'], ['T4L', 'Tiroxina livre'], ['T3']]),
  ...group('Metabolismo do ferro', [
    ['Ferritina'],
    ['Transferrina'],
    ['Ferro sérico'],
    ['Capacidade total de ligação do ferro (TIBC)'],
    ['Capacidade latente de ligação do ferro (UIBC)'],
    ['Saturação da transferrina', 'Saturação da transferrina', '%'],
  ]),
  ...group('Vitaminas e nutrição', [
    ['Vitamina B12'],
    ['Vitamina D (25-OH)'],
    ['Folato'],
    ['Vitamina B1'],
    ['Vitamina B6'],
    ['Zinco'],
  ]),
  ...group('Curva glicêmica (TOTG)', [
    ['TOTG 0 min'],
    ['TOTG 30 min'],
    ['TOTG 60 min'],
    ['TOTG 90 min'],
    ['TOTG 120 min'],
    ['TOTG 180 min'],
  ]),
  ...group('Metabolismo glicídico', [
    ['Insulina basal'],
    ['Insulina 120 min'],
    ['Peptídeo C'],
    ['Frutosamina'],
  ]),
  ...group('Inflamação e coagulação', [
    ['PCR', 'Proteína C reativa'],
    ['PCR ultrassensível'],
    ['VHS'],
    ['TP/INR'],
    ['TTPa'],
    ['Fibrinogênio'],
    ['D-dímero'],
  ]),
  ...group('Outros hormônios', [
    ['T4 total'],
    ['T3 livre'],
    ['Anti-TPO'],
    ['Anti-Tg'],
    ['PTH'],
    ['Cortisol'],
    ['Prolactina'],
    ['FSH'],
    ['LH'],
    ['Estradiol'],
    ['Progesterona'],
    ['Testosterona total'],
    ['Testosterona livre'],
  ]),
  ...group('Outros exames bioquímicos', [
    ['Ácido úrico'],
    ['Fósforo'],
    ['Proteínas totais'],
    ['Globulinas'],
    ['Amilase'],
    ['Lipase'],
    ['CK/CPK'],
    ['LDH'],
    ['Microalbuminúria'],
    ['Relação albumina/creatinina urinária'],
  ]),
]
