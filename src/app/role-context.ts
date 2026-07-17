import { createContext, useContext } from 'react'
import type { Role, User } from '../types'

export type RoleContextValue = {
  activeUser: User
  activeRole: Role
  selectUser: (userId: string) => void
}

export const RoleContext = createContext<RoleContextValue | null>(null)

export function useRole() {
  const value = useContext(RoleContext)
  if (!value) throw new Error('useRole must be used within RoleProvider.')
  return value
}
