import { FileData } from './types'

export const mockFiles: FileData[] = [
  {
    id: '1',
    name: 'document.txt',
    owner: 'alice',
    permissions: 'rw-r--r--',
    status: 'safe',
    type: 'file',
  },
  {
    id: '2',
    name: 'script.sh',
    owner: 'bob',
    permissions: 'rw-rw-rw-',
    status: 'insecure',
    type: 'file',
  },
  {
    id: '3',
    name: 'config.json',
    owner: 'charlie',
    permissions: 'rw-------',
    status: 'safe',
    type: 'file',
  },
  {
    id: '4',
    name: 'logs',
    owner: 'diana',
    permissions: 'rwxrwxrwx',
    status: 'insecure',
    type: 'folder',
  },
  {
    id: '5',
    name: 'backup.tar.gz',
    owner: 'eve',
    permissions: 'rw-r-----',
    status: 'safe',
    type: 'file',
  },
  {
    id: '6',
    name: 'temp',
    owner: 'frank',
    permissions: 'rw-rw-rw-',
    status: 'insecure',
    type: 'folder',
  },
]

export const isInsecurePermission = (permissions: string): boolean => {
  // Simple check: if permissions contain 'w' for group or others, consider insecure
  const parts = permissions.split('-')
  if (parts.length !== 3) return false
  const [owner, group, others] = parts
  return group.includes('w') || others.includes('w')
}