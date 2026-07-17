import type { ReturnTimelineStage } from '../../types'

export function getReturnNextAction(stages: ReturnTimelineStage[]) {
  const stage = stages.find((item) => item.state === 'blocked' || item.state === 'current')
    ?? stages.find((item) => item.state === 'upcoming')
  if (!stage) return null
  return {
    stageId: stage.id,
    label: stage.label,
    next: stage.next,
    ownerId: stage.nextActionOwnerId,
    blocked: stage.blocked,
    resolution: stage.resolution,
  }
}
