import { FileData } from './types'

export const mockFiles: FileData[] = [
  {
    id: '1',
    name: 'document.txt',
    owners: ['alice'],
    permissions: 'rw-r--r--',
    status: 'safe',
    type: 'file',
  },
  {
    id: '2',
    name: 'script.sh',
    owners: ['bob'],
    permissions: 'rw-rw-rw-',
    status: 'insecure',
    type: 'file',
  },
  {
    id: '3',
    name: 'config.json',
    owners: ['charlie'],
    permissions: 'rw-------',
    status: 'safe',
    type: 'file',
  },
  {
    id: '4',
    name: 'logs',
    owners: ['diana'],
    permissions: 'rwxrwxrwx',
    status: 'insecure',
    type: 'folder',
  },
  {
    id: '5',
    name: 'backup.tar.gz',
    owners: ['eve'],
    permissions: 'rw-r-----',
    status: 'safe',
    type: 'file',
  },
  {
    id: '6',
    name: 'temp',
    owners: ['frank'],
    permissions: 'rw-rw-rw-',
    status: 'insecure',
    type: 'folder',
  },
  {
    id: '7',
    name: 'shared-contracts.pdf',
    owners: ['alice', 'bob'],
    accessByOwner: {
      alice: 'Full Access',
      bob: 'Read/Write',
    },
    permissions: 'rwxrwx---',
    status: 'insecure',
    type: 'file',
  },
]

export const isInsecurePermission = (permissions: string): boolean => {
  // Accept strings like rw-r--r-- or drwxr-xr-x and inspect group/others write bits.
  const cleaned = permissions.replace(/[^rwx-]/g, '')
  const normalized = cleaned.length === 10 ? cleaned.slice(1) : cleaned

  if (normalized.length !== 9) return false

  const group = normalized.slice(3, 6)
  const others = normalized.slice(6, 9)
  return group[1] === 'w' || others[1] === 'w'
}