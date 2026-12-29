import { Activity } from 'react'
import type { ActiveModule } from './modules'
import type { PrescriptionEdit } from '../features/prescriptionEdit'
import { deferredForm } from './deferredForm'

const RenewalForm = deferredForm(() => import('../features/RenewalForm'))
const SpecialtyForm = deferredForm(() => import('../features/SpecialtyForm'))
const ClinicalForm = deferredForm(() => import('../features/ClinicalForm'))
const Occupational = deferredForm(() => import('../features/Occupational'))
const Prescription = deferredForm(() => import('../features/Prescription'))
const ControlledCatalog = deferredForm(() => import('../features/ControlledCatalog'))
const QuickExam = deferredForm(() => import('../features/QuickExam'))

type Props = {
  active: boolean
  module: ActiveModule
  onDraft: (path: string, dirty: boolean) => void
  onEdit: (position: PrescriptionEdit | null) => void
}

export default function ModuleSlot({ active, module: m, onDraft, onEdit }: Props) {
  const slot = { active, name: m.name }
  if (m.kind === 'ot') return <Occupational {...slot} fields={{ active, path: m.path, onDraft }} />
  return (
    <Activity mode={active ? 'visible' : 'hidden'}>
      {m.kind === 'rx' ? (
        <Prescription {...slot} fields={{ onDraft, onEdit }} />
      ) : m.kind === 'catalog' ? (
        <ControlledCatalog {...slot} fields={{}} />
      ) : m.kind === 'lab' ? (
        <QuickExam {...slot} fields={{ onDraft }} />
      ) : m.kind === 'renewal' ? (
        <RenewalForm {...slot} fields={{ path: m.path, onDraft }} />
      ) : 'specialty' in m ? (
        <SpecialtyForm {...slot} fields={{ module: m, onDraft }} />
      ) : (
        <ClinicalForm {...slot} fields={{ module: m, onDraft }} />
      )}
    </Activity>
  )
}
