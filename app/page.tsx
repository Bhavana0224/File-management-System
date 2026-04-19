'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '@/components/Sidebar'
import FileTable from '@/components/FileTable'
import File3DViewer from '@/components/File3DViewer'
import PermissionEditor from '@/components/PermissionEditor'
import { FileData } from '@/lib/types'

export default function Home() {
  const [activeView, setActiveView] = useState<'table' | '3d'>('table')
  const [selectedFile, setSelectedFile] = useState<FileData | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold mb-6">File Permission Manager</h1>
          {activeView === 'table' ? (
            <FileTable
              onEditFile={(file) => {
                setSelectedFile(file)
                setIsEditorOpen(true)
              }}
            />
          ) : (
            <File3DViewer
              onFileClick={(file) => {
                setSelectedFile(file)
                setIsEditorOpen(true)
              }}
            />
          )}
        </motion.div>
      </main>
      {isEditorOpen && selectedFile && (
        <PermissionEditor
          file={selectedFile}
          onClose={() => setIsEditorOpen(false)}
        />
      )}
    </div>
  )
}