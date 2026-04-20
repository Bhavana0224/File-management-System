'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '@/components/Sidebar'
import FileTable from '@/components/FileTable'
import File3DViewer from '@/components/File3DViewer'
import PermissionEditor from '@/components/PermissionEditor'
import { FileData } from '@/lib/types'
import { useAppStore } from '@/lib/store'

export default function Home() {
  const [activeView, setActiveView] = useState<'table' | '3d'>('table')
  const [selectedFile, setSelectedFile] = useState<FileData | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const is3DView = activeView === '3d'
  const { files, loadFiles } = useAppStore()

  useEffect(() => {
    if (files.length === 0) {
      loadFiles()
    }
  }, [files.length, loadFiles])

  return (
    <div className="flex h-screen bg-white text-black">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className={is3DView ? 'flex-1 h-full p-0' : 'flex-1 p-6'}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={is3DView ? 'h-full' : ''}
        >
          {!is3DView && <h1 className="text-3xl font-semibold mb-6 tracking-tight">File Permission Manager</h1>}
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