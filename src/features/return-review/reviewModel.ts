import type { ReturnField, SourceDocument, SourceDocumentRegion, TraceabilityLink } from '../../types'

export function parseSelectedFieldId(search: string | URLSearchParams, fields: ReturnField[], fallbackId = '') {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search
  const requestedId = params.get('field')
  return fields.some((field) => field.id === requestedId) ? requestedId ?? fallbackId : fallbackId
}

export function getTraceabilityForField(
  field: ReturnField,
  links: TraceabilityLink[],
  regions: SourceDocumentRegion[],
  documents: SourceDocument[],
) {
  const fieldLinks = links.filter((link) => field.traceabilityLinkIds.includes(link.id))
  const primaryLink = fieldLinks[0]
  const region = regions.find((item) => item.id === primaryLink?.sourceRegionId)
  const document = documents.find((item) => item.id === primaryLink?.sourceDocumentId)
  return { field, fieldLinks, primaryLink, region, document }
}
