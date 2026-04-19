'use client'

import { motion } from 'framer-motion'
import { FileText, Box, Settings, User } from 'lucide-react'
import { useAppStore } from '@/lib/store'

interface SidebarProps {
  activeView: 'table' | '3d'
  setActiveView: (view: 'table' | '3d') => void
}

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const { userRole, setUserRole, autoFixInsecureFiles, loadFiles } = useAppStore()

  return (
    <motion.aside
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-gray-800 p-6 border-r border-gray-700"
    >
      <h2 className="text-xl font-semibold mb-8">Navigation</h2>

      <nav className="space-y-4">
        <button
          onClick={() => setActiveView('table')}
          className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
            activeView === 'table' ? 'bg-blue-600' : 'hover:bg-gray-700'
          }`}
        >
          <FileText size={20} />
          <span>File Table</span>
        </button>

        <button
          onClick={() => setActiveView('3d')}
          className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
            activeView === '3d' ? 'bg-blue-600' : 'hover:bg-gray-700'
          }`}
        >
          <Box size={20} />
          <span>3D View</span>
        </button>
      </nav>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Actions</h3>
        <button
          onClick={loadFiles}
          className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-700 transition-colors mb-2"
        >
          <Settings size={20} />
          <span>Scan Files</span>
        </button>

        {userRole === 'admin' && (
          <button
            onClick={autoFixInsecureFiles}
            className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Settings size={20} />
            <span>Auto Fix</span>
          </button>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Role</h3>
        <select
          value={userRole}
          onChange={(e) => setUserRole(e.target.value as 'admin' | 'user')}
          className="w-full p-2 bg-gray-700 rounded-lg border border-gray-600"
        >
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>
    </motion.aside>
  )
}