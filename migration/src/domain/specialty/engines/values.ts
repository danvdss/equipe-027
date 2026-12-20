import type { Values } from '../index'
export function scalar(data: Values, key: string) {
  const field = data[key]
  return typeof field === 'string' ? field : ''
}
export function selections(data: Values, group: string) {
  const field = data['c:' + group]
  return Array.isArray(field) ? field : []
}
