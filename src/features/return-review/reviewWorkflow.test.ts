import { describe, expect, it } from 'vitest'
import { jordanDocumentRegions, jordanReturnFields, jordanSourceDocuments, jordanTraceabilityLinks } from '../../data'
import { restoreAIField, transitionAIField } from './aiSimulation'
import { getTraceabilityForField, parseSelectedFieldId } from './reviewModel'

const interestField = jordanReturnFields.find((field) => field.id === 'field-interest')
if (!interestField) throw new Error('Interest field fixture is required')

describe('return review model', () => {
  it('looks up the source document and exact region for a selected field', () => {
    const result = getTraceabilityForField(interestField, jordanTraceabilityLinks, jordanDocumentRegions, jordanSourceDocuments)
    expect(result.document?.id).toBe('doc-1099int-first-community')
    expect(result.region?.id).toBe('region-interest-box1')
    expect(result.region?.label).toContain('Box 1')
  })

  it('parses valid deep-linked fields and falls back for unknown fields', () => {
    expect(parseSelectedFieldId('?field=field-interest', jordanReturnFields, 'field-wages')).toBe('field-interest')
    expect(parseSelectedFieldId('?field=unknown', jordanReturnFields, 'field-wages')).toBe('field-wages')
  })
})

describe('AI workflow state', () => {
  it('accepts a recommendation and verifies the field', () => {
    const result = transitionAIField(interestField, 'pending', { action: 'accept', insightId: 'insight-interest-conflict', fieldId: interestField.id })
    expect(result.field.affordance).toBe('verified')
    expect(result.insightStatus).toBe('accepted')
  })

  it('corrects a value and requires reviewer approval', () => {
    const result = transitionAIField(interestField, 'pending', { action: 'correct', insightId: 'insight-interest-conflict', fieldId: interestField.id, replacementValue: 128_400, reason: 'Corrected statement' })
    expect(result.field.value).toBe(128_400)
    expect(result.field.affordance).toBe('approvalRequired')
    expect(result.insightStatus).toBe('edited')
  })

  it('dismisses a recommendation without changing the tax value', () => {
    const result = transitionAIField(interestField, 'pending', { action: 'dismiss', insightId: 'insight-interest-conflict', fieldId: interestField.id })
    expect(result.field.value).toBe(interestField.value)
    expect(result.field.affordance).toBe(interestField.affordance)
    expect(result.insightStatus).toBe('rejected')
  })

  it('undoes the current-session AI change', () => {
    const changed = transitionAIField(interestField, 'pending', { action: 'correct', insightId: 'insight-interest-conflict', fieldId: interestField.id, replacementValue: 128_400 })
    const restored = restoreAIField(changed.field, changed.undo)
    expect(restored.value).toBe(interestField.value)
    expect(restored.affordance).toBe(interestField.affordance)
    expect(changed.undo.insightStatus).toBe('pending')
  })
})
