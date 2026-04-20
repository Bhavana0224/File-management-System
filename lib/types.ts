export interface FileData {
  id: string
  name: string
  owners: string[]
  accessByOwner?: Record<string, string>
  permissions: string
  status: 'safe' | 'insecure'
  type: 'file' | 'folder'
}

export type UserRole = 'admin' | 'user'