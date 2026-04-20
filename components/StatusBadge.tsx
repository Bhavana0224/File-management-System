'use client'

import { motion } from 'framer-motion'
import { CheckCircle, XCircle } from 'lucide-react'

interface StatusBadgeProps {
  status: 'safe' | 'insecure'
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium border ${
        status === 'safe'
          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
          : 'bg-red-100 text-red-800 border-red-300'
      }`}
    >
      {status === 'safe' ? (
        <CheckCircle size={16} />
      ) : (
        <XCircle size={16} />
      )}
      <span>{status === 'safe' ? 'Safe' : 'Insecure'}</span>
    </motion.div>
  )
}