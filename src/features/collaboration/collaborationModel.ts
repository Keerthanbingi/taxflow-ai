import type { Message } from '../../types'

export function getVisibleMessages(messages: Message[], isClient: boolean) {
  return isClient ? messages.filter((message) => message.visibility === 'clientVisible') : messages
}
