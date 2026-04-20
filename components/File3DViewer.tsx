'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text, Line } from '@react-three/drei'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { FileData } from '@/lib/types'
import { Component, ReactNode, Suspense, useMemo } from 'react'
import * as THREE from 'three'

interface File3DViewerProps {
  onFileClick: (file: FileData) => void
}

interface ViewerErrorBoundaryState {
  hasError: boolean
}

class ViewerErrorBoundary extends Component<{ children: ReactNode }, ViewerErrorBoundaryState> {
  state: ViewerErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-full text-black/70">
          3D renderer crashed. Please reload this view.
        </div>
      )
    }

    return this.props.children
  }
}

function getOwnerPermission(permissions: string): string {
  const cleaned = permissions.replace(/[^rwx-]/g, '')

  if (cleaned.length >= 10) {
    return cleaned.slice(1, 4)
  }

  if (cleaned.length >= 3) {
    return cleaned.slice(0, 3)
  }

  return '---'
}

function permissionToAccessLabel(permission: string): string {
  const access: string[] = []
  if (permission[0] === 'r') access.push('Read')
  if (permission[1] === 'w') access.push('Write')
  if (permission[2] === 'x') access.push('Execute')
  return access.length > 0 ? access.join('/') : 'No Access'
}

function getOwners(file: FileData): string[] {
  return file.owners.length > 0 ? file.owners : ['Unknown']
}

function getAccessLabel(file: FileData, owner: string): string {
  const configuredAccess = file.accessByOwner?.[owner]
  if (configuredAccess) {
    return configuredAccess
  }

  return permissionToAccessLabel(getOwnerPermission(file.permissions))
}

function compactAccessLabel(label: string): string {
  if (label === 'No Access') {
    return 'None'
  }

  return label
    .split('/')
    .map((part) => part[0])
    .join('')
}

function PersonNode({ name, position }: { name: string; position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.7, 16]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      <Text position={[0, -0.45, 0]} fontSize={0.2} color="#1f2937" anchorX="center" anchorY="middle">
        {name}
      </Text>
    </group>
  )
}

function FileNode({ file, position, onClick }: { file: FileData; position: [number, number, number]; onClick: () => void }) {
  return (
    <group position={position}>
      <mesh onClick={onClick} onPointerOver={() => document.body.style.cursor = 'pointer'} onPointerOut={() => document.body.style.cursor = 'auto'}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={file.status === 'safe' ? '#22c55e' : '#ef4444'} />
      </mesh>
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.14}
        color="#0f172a"
        anchorX="center"
        anchorY="middle"
        maxWidth={2.4}
      >
        {file.name}
      </Text>
    </group>
  )
}

function AccessArrow({
  start,
  end,
  label,
  laneOffset = 0,
  showLabel = true,
}: {
  start: [number, number, number]
  end: [number, number, number]
  label: string
  laneOffset?: number
  showLabel?: boolean
}) {
  const { lineStart, lineEnd, arrowTip, labelPosition, conePosition, coneQuaternion } = useMemo(() => {
    const from = new THREE.Vector3(...start).add(new THREE.Vector3(0, laneOffset * 0.05, laneOffset * 0.05))
    const to = new THREE.Vector3(...end).add(new THREE.Vector3(0, laneOffset * 0.28, laneOffset * 0.35))
    const directionVector = to.clone().sub(from).normalize()

    const startOffset = from.clone().add(directionVector.clone().multiplyScalar(0.5))
    const tip = to.clone().sub(directionVector.clone().multiplyScalar(0.7))
    const endOffset = tip.clone().sub(directionVector.clone().multiplyScalar(0.2))
    const mid = startOffset
      .clone()
      .lerp(endOffset, 0.35)
      .add(new THREE.Vector3(0, 0.2 + Math.abs(laneOffset) * 0.04, 0))

    const conePos = endOffset.clone().add(directionVector.clone().multiplyScalar(0.12))
    const up = new THREE.Vector3(0, 1, 0)
    const quat = new THREE.Quaternion().setFromUnitVectors(up, directionVector)

    return {
      lineStart: startOffset,
      lineEnd: endOffset,
      arrowTip: tip,
      labelPosition: mid,
      conePosition: conePos,
      coneQuaternion: quat,
    }
  }, [start, end, laneOffset])

  return (
    <group>
      <Line
        points={[
          [lineStart.x, lineStart.y, lineStart.z],
          [lineEnd.x, lineEnd.y, lineEnd.z],
        ]}
        color="#64748b"
      />
      <mesh
        position={[conePosition.x, conePosition.y, conePosition.z]}
        quaternion={coneQuaternion}
      >
        <coneGeometry args={[0.06, 0.2, 12]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
      {showLabel && (
        <Text
          position={[labelPosition.x, labelPosition.y, labelPosition.z]}
          fontSize={0.12}
          color="#334155"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}
      <mesh position={[arrowTip.x, arrowTip.y, arrowTip.z]} visible={false} />
    </group>
  )
}

function Scene({ onFileClick }: { onFileClick: (file: FileData) => void }) {
  const { files } = useAppStore()

  const owners = useMemo(() => {
    const allOwners = files.flatMap((file) => getOwners(file))
    return Array.from(new Set(allOwners))
  }, [files])

  const ownerPositions = useMemo<Record<string, [number, number, number]>>(() => {
    const positions: Record<string, [number, number, number]> = {}
    owners.forEach((owner, index) => {
      positions[owner] = [-3.5, 0, (index - (owners.length - 1) / 2) * 1.8]
    })
    return positions
  }, [owners])

  const ownerIndexMap = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {}
    owners.forEach((owner, index) => {
      map[owner] = index
    })
    return map
  }, [owners])

  const orderedFiles = useMemo(() => {
    return [...files]
      .map((file) => {
        const fileOwners = getOwners(file)
        const avgOwnerIndex = fileOwners.reduce((sum, owner) => {
          return sum + (ownerIndexMap[owner] ?? owners.length / 2)
        }, 0) / fileOwners.length

        return { file, avgOwnerIndex }
      })
      .sort((a, b) => {
        if (a.avgOwnerIndex !== b.avgOwnerIndex) {
          return a.avgOwnerIndex - b.avgOwnerIndex
        }

        return a.file.name.localeCompare(b.file.name)
      })
      .map(({ file }) => file)
  }, [files, ownerIndexMap, owners.length])

  const filePositions = useMemo<Record<string, [number, number, number]>>(() => {
    const positions: Record<string, [number, number, number]> = {}
    orderedFiles.forEach((file, index) => {
      const row = index - (orderedFiles.length - 1) / 2
      positions[file.id] = [3.5, 0, row * 1.8]
    })
    return positions
  }, [orderedFiles])

  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} intensity={0.9} />
      <pointLight position={[-10, 10, -10]} intensity={0.5} />
      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />

      {files.length === 0 && (
        <Text position={[0, 0, 0]} fontSize={0.32} color="#475569" anchorX="center" anchorY="middle">
          No files loaded. Click Scan Files.
        </Text>
      )}

      <Text position={[-3.5, 2.2, 0]} fontSize={0.28} color="#1d4ed8" anchorX="center" anchorY="middle">
        Owners
      </Text>
      <Text position={[3.5, 2.2, 0]} fontSize={0.28} color="#15803d" anchorX="center" anchorY="middle">
        Files
      </Text>

      {owners.map((owner) => (
        <PersonNode key={owner} name={owner} position={ownerPositions[owner]} />
      ))}

      {orderedFiles.map((file) => {
        return (
          <FileNode
            key={file.id}
            file={file}
            position={filePositions[file.id]}
            onClick={() => onFileClick(file)}
          />
        )
      })}

      {orderedFiles.flatMap((file) => {
        const filePosition = filePositions[file.id]
        const fileOwners = getOwners(file)
        const isSharedFile = fileOwners.length > 1

        return fileOwners
          .filter((owner) => ownerPositions[owner])
          .map((owner, ownerIndex) => {
            const laneOffset = ownerIndex - (fileOwners.length - 1) / 2

            return (
            <AccessArrow
              key={`${file.id}-${owner}-link`}
              start={ownerPositions[owner]}
              end={filePosition}
              laneOffset={laneOffset}
              label={compactAccessLabel(getAccessLabel(file, owner))}
              showLabel={!isSharedFile}
            />
            )
          })
      })}

      {orderedFiles
        .filter((file) => getOwners(file).length > 1)
        .map((file) => {
          const filePosition = filePositions[file.id]
          const ownerSummary = getOwners(file)
            .map((owner) => `${owner}: ${compactAccessLabel(getAccessLabel(file, owner))}`)
            .join('\n')

          return (
            <Text
              key={`${file.id}-owners-summary`}
              position={[filePosition[0] + 0.9, filePosition[1] + 1.05, filePosition[2]]}
              fontSize={0.11}
              color="#1e293b"
              anchorX="left"
              anchorY="middle"
            >
              {ownerSummary}
            </Text>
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
      className="w-full h-full bg-white border border-black/10 rounded-2xl overflow-hidden"
    >
      <ViewerErrorBoundary>
        <Suspense fallback={<div className="flex items-center justify-center h-full text-black/70">Loading 3D View...</div>}>
          <Canvas
            camera={{ position: [0, 6.5, 9], fov: 60 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.setClearColor('#f8fafc')
            }}
          >
            <Scene onFileClick={onFileClick} />
          </Canvas>
        </Suspense>
      </ViewerErrorBoundary>
    </motion.div>
  )
}