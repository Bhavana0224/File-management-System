'use client'

import { motion } from 'framer-motion'
import { Edit, Folder, File } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { FileData } from '@/lib/types'
import StatusBadge from './StatusBadge'

interface FileTableProps {
  onEditFile: (file: FileData) => void
}

export default function FileTable({ onEditFile }: FileTableProps) {
  const { files, userRole } = useAppStore()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-2xl overflow-hidden border border-black/10 shadow-sm"
    >
      <table className="w-full">
        <thead className="bg-black">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
              Owners
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
              Permissions
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-white/80 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {files.map((file, index) => (
            <motion.tr
              key={file.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="hover:bg-black/5"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {file.type === 'folder' ? (
                    <Folder className="h-5 w-5 text-black mr-2" />
                  ) : (
                    <File className="h-5 w-5 text-black/60 mr-2" />
                  )}
                  <span className="text-sm font-medium text-black">
                    {file.name}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-black/75">
                {file.owners.join(', ')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-black/75 font-mono">
                {file.permissions}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={file.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {userRole === 'admin' && (
                  <button
                    onClick={() => onEditFile(file)}
                    className="text-black/70 hover:text-black transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                )}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  )
}