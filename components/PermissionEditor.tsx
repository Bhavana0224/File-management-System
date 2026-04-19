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
  const { updateFilePermissions } = useAppStore()
  const [permissions, setPermissions] = useState(file.permissions)

  const handleSave = () => {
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
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-800 p-6 rounded-lg w-96 max-w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Edit Permissions</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-300">
            File: <span className="font-medium">{file.name}</span>
          </p>
          <p className="text-sm text-gray-300">
            Owner: <span className="font-medium">{file.owner}</span>
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Permissions</label>
          <div className="flex space-x-2">
            {['Owner', 'Group', 'Others'].map((label, groupIndex) => (
              <div key={label} className="flex-1">
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <div className="flex space-x-1">
                  {['r', 'w', 'x'].map((perm, permIndex) => {
                    const index = groupIndex * 3 + permIndex + (groupIndex > 0 ? 1 : 0)
                    const currentPerm = permissions[index] || '-'
                    return (
                      <button
                        key={perm}
                        onClick={() => updatePermission(index, currentPerm === perm ? '-' : perm)}
                        className={`w-8 h-8 rounded border ${
                          currentPerm === perm
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-gray-600 hover:border-gray-500'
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
          <p className="text-sm font-mono mt-2 p-2 bg-gray-700 rounded">
            {permissions}
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Save size={16} />
            <span>Save</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}