// Exceção editorial dos casos com doze meses. A idade continua vindo do cliente original.
export const legacyChildText = (text: string) =>
  text.replace('Idade calculada: 12 mês(es) completos.', 'Idade calculada: 12 meses completos.')
