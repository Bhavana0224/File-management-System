export interface FileData {
  id: string
  name: string
  owner: string
  permissions: string
  status: 'safe' | 'insecure'
  type: 'file' | 'folder'
}

export type UserRole = 'admin' | 'user'