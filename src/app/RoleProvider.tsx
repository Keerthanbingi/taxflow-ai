import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { roles, userList, users } from '../data'
import type { User } from '../types'
import { RoleContext } from './role-context'

const STORAGE_KEY = 'taxflow.active-user-id'

function readStoredUser(): User {
  try {
    const storedId = window.localStorage.getItem(STORAGE_KEY)
    return userList.find((user) => user.id === storedId) ?? users.maya
  } catch {
    return users.maya
  }
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [activeUser, setActiveUser] = useState<User>(readStoredUser)
  const navigate = useNavigate()
  const activeRole = Object.values(roles).find((role) => role.id === activeUser.activeRoleId) ?? roles.preparer

  function selectUser(userId: string) {
    const nextUser = userList.find((user) => user.id === userId)
    if (!nextUser) return
    setActiveUser(nextUser)
    try {
      window.localStorage.setItem(STORAGE_KEY, nextUser.id)
    } catch {
      // The role still switches for this session when storage is unavailable.
    }
    navigate(nextUser.id === users.jordan.id ? '/client/home' : '/cpa/dashboard')
  }

  return <RoleContext.Provider value={{ activeUser, activeRole, selectUser }}>{children}</RoleContext.Provider>
}
