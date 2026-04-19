'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { FileData } from '@/lib/types'
import { Suspense } from 'react'

interface File3DViewerProps {
  onFileClick: (file: FileData) => void
}

function FileCube({ file, position, onClick }: { file: FileData; position: [number, number, number]; onClick: () => void }) {
  return (
    <group position={position}>
      <mesh onClick={onClick} onPointerOver={() => document.body.style.cursor = 'pointer'} onPointerOut={() => document.body.style.cursor = 'auto'}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={file.status === 'safe' ? '#10b981' : '#ef4444'} />
      </mesh>
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {file.name}
      </Text>
    </group>
  )
}

function Scene({ onFileClick }: { onFileClick: (file: FileData) => void }) {
  const { files } = useAppStore()

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      {files.map((file, index) => {
        const x = (index % 3) * 2 - 2
        const z = Math.floor(index / 3) * 2 - 2
        return (
          <FileCube
            key={file.id}
            file={file}
            position={[x, 0, z]}
            onClick={() => onFileClick(file)}
          />
        )
      })}
    </>
  )
}

export default function File3DViewer({ onFileClick }: File3DViewerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-96 bg-gray-800 rounded-lg overflow-hidden"
    >
      <Suspense fallback={<div className="flex items-center justify-center h-full">Loading 3D View...</div>}>
        <Canvas camera={{ position: [0, 5, 5], fov: 75 }}>
          <Scene onFileClick={onFileClick} />
        </Canvas>
      </Suspense>
    </motion.div>
  )
}