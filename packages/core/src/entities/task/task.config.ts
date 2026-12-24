import { defineEntity } from '../../base/entity-config'
import { $t } from '../../i18n'
import { taskOwnFieldsSchema } from './task.schema'

export const taskConfig = defineEntity({
  entity: 'task',
  translateLabel: $t`Task`,
  translatePlural: $t`Tasks`,
  icon: 'check-circle',
  validation: taskOwnFieldsSchema,
  searchKeys: ['title', 'notes'],
  softDelete: true,
  alwaysOn: true,
  defaultPermissions: {
    recordStateLock: {
      stateField: 'status',
      lockedStates: ['done'],
      exemptFields: ['notes'],
    },
    assignmentRule: { assigneeField: 'assigneeId' },
    rowVisibilityRule: { kind: 'team', teamField: 'teamId' },
  },
})
