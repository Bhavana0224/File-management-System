import { create } from 'zustand'
import { FileData, UserRole } from './types'
import { mockFiles, isInsecurePermission } from './mockData'

interface AppState {
  files: FileData[]
  userRole: UserRole
  loadFiles: () => void
  updateFilePermissions: (id: string, permissions: string) => void
  updateFileOwners: (id: string, owners: string[]) => void
  autoFixInsecureFiles: () => void
  setUserRole: (role: UserRole) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  files: [],
  userRole: 'admin', // Default to admin for demo

  loadFiles: () => {
    // Simulate loading
    set({ files: mockFiles.map(file => ({
      ...file,
      status: isInsecurePermission(file.permissions) ? 'insecure' : 'safe'
    })) })
  },

  updateFilePermissions: (id: string, permissions: string) => {
    set(state => ({
      files: state.files.map(file =>
        file.id === id
          ? {
              ...file,
              permissions,
              status: isInsecurePermission(permissions) ? 'insecure' : 'safe'
            }
          : file
      )
    }))
  },

  updateFileOwners: (id: string, owners: string[]) => {
    const sanitizedOwners = Array.from(
      new Set(owners.map((owner) => owner.trim()).filter(Boolean))
    )

    if (sanitizedOwners.length === 0) {
      return
    }

    set(state => ({
      files: state.files.map(file => {
        if (file.id !== id) {
          return file
        }

        if (!file.accessByOwner) {
          return {
            ...file,
            owners: sanitizedOwners,
          }
        }

        const ownerSet = new Set(sanitizedOwners)
        const nextAccessEntries = Object.entries(file.accessByOwner).filter(([owner]) =>
          ownerSet.has(owner)
        )

        return {
          ...file,
          owners: sanitizedOwners,
          accessByOwner: nextAccessEntries.length > 0
            ? Object.fromEntries(nextAccessEntries)
            : undefined,
        }
      })
    }))
  },

  autoFixInsecureFiles: () => {
    set(state => ({
      files: state.files.map(file =>
        file.status === 'insecure'
          ? {
              ...file,
              permissions: 'rw-r--r--', // Safe permissions
              status: 'safe'
            }
          : file
      )
    }))
  },

  setUserRole: (role: UserRole) => {
    set({ userRole: role })
  },
}))