'use client'

import { motion } from 'framer-motion'
import { X, Save } from 'lucide-react'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { FileData } from '@/lib/types'

interface PermissionEditorProps {
  file: FileData
  onClose: () => void
}

export default function PermissionEditor({ file, onClose }: PermissionEditorProps) {
  const { updateFilePermissions, updateFileOwners } = useAppStore()
  const [permissions, setPermissions] = useState(file.permissions)
  const [ownersInput, setOwnersInput] = useState(file.owners.join(', '))
  const [ownersError, setOwnersError] = useState('')

  const parseOwners = (value: string): string[] => {
    return Array.from(
      new Set(value.split(',').map((owner) => owner.trim()).filter(Boolean))
    )
  }

  const handleSave = () => {
    const nextOwners = parseOwners(ownersInput)

    if (nextOwners.length === 0) {
      setOwnersError('Please add at least one owner.')
      return
    }

    updateFileOwners(file.id, nextOwners)
    updateFilePermissions(file.id, permissions)
    onClose()
  }

  const updatePermission = (index: number, value: string) => {
    const parts = permissions.split('')
    parts[index] = value
    setPermissions(parts.join(''))
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white text-black p-6 rounded-2xl w-96 max-w-full mx-4 border border-black/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Edit Permissions</h2>
          <button onClick={onClose} className="text-black/50 hover:text-black transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-black/75">
            File: <span className="font-medium">{file.name}</span>
          </p>
          <p className="text-sm text-black/75">
            Current Owners: <span className="font-medium">{file.owners.join(', ')}</span>
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Edit Owners</label>
          <input
            type="text"
            value={ownersInput}
            onChange={(e) => {
              setOwnersInput(e.target.value)
              if (ownersError) {
                setOwnersError('')
              }
            }}
            placeholder="alice, bob"
            className="w-full px-3 py-2 rounded-xl border border-black/20 bg-white text-black focus:outline-none focus:ring-2 focus:ring-black/20"
          />
          <p className="text-xs text-black/60 mt-1">
            Separate multiple owners with commas.
          </p>
          {ownersError && (
            <p className="text-xs text-red-600 mt-1">{ownersError}</p>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Permissions</label>
          <div className="flex space-x-2">
            {['Owner', 'Group', 'Others'].map((label, groupIndex) => (
              <div key={label} className="flex-1">
                <p className="text-xs text-black/60 mb-1">{label}</p>
                <div className="flex space-x-1">
                  {['r', 'w', 'x'].map((perm, permIndex) => {
                    const index = groupIndex * 3 + permIndex + (groupIndex > 0 ? 1 : 0)
                    const currentPerm = permissions[index] || '-'
                    return (
                      <button
                        key={perm}
                        onClick={() => updatePermission(index, currentPerm === perm ? '-' : perm)}
                        className={`w-8 h-8 rounded-md border transition-colors ${
                          currentPerm === perm
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-black border-black/25 hover:border-black/60'
                        }`}
                      >
                        {perm}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm font-mono mt-2 p-2 bg-black/5 border border-black/10 rounded-md">
            {permissions}
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-black/70 hover:text-black transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-black hover:bg-black/85 text-white rounded-full flex items-center space-x-2 transition-colors"
          >
            <Save size={16} />
            <span>Save</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}