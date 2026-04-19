import { create } from 'zustand'
import { FileData, UserRole } from './types'
import { mockFiles, isInsecurePermission } from './mockData'

interface AppState {
  files: FileData[]
  userRole: UserRole
  loadFiles: () => void
  updateFilePermissions: (id: string, permissions: string) => void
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