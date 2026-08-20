import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Color } from 'three'

export default function Sneaker({ color = '#4f63ff', autoRotate = false }) {
  const base = new Color(color)
  const darker = base.clone().multiplyScalar(0.82)
  const hex = (c) => `#${c.getHexString()}`
  const group = useRef()

  useFrame((state, delta) => {
    if (!group.current) return
    if (autoRotate) {
      group.current.rotation.y += delta * 0.4
    }
    group.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.05
  })

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* Outsole */}
      <RoundedBox args={[3.6, 0.35, 1.4]} radius={0.16} smoothness={3} position={[0, -0.45, 0]}>
        <meshStandardMaterial color="#1c1f2b" roughness={0.8} />
      </RoundedBox>

      {/* Midsole */}
      <RoundedBox args={[3.5, 0.3, 1.3]} radius={0.14} smoothness={3} position={[0, -0.18, 0]}>
        <meshStandardMaterial color="#f4f4f4" roughness={0.5} />
      </RoundedBox>

      {/* Main upper */}
      <RoundedBox args={[2.7, 0.8, 1.15]} radius={0.22} smoothness={3} position={[-0.25, 0.35, 0]}>
        <meshStandardMaterial color={hex(base)} roughness={0.45} metalness={0.05} />
      </RoundedBox>

      {/* Toe box */}
      <RoundedBox args={[1.0, 0.55, 1.1]} radius={0.26} smoothness={3} position={[1.25, 0.05, 0]} rotation={[0, 0, -0.12]}>
        <meshStandardMaterial color={hex(darker)} roughness={0.45} metalness={0.05} />
      </RoundedBox>

      {/* Heel section */}
      <RoundedBox args={[0.7, 1.0, 1.1]} radius={0.26} smoothness={3} position={[-1.35, 0.45, 0]}>
        <meshStandardMaterial color={hex(darker)} roughness={0.45} metalness={0.05} />
      </RoundedBox>

      {/* Tongue */}
      <RoundedBox args={[0.9, 0.55, 0.95]} radius={0.12} smoothness={3} position={[-0.45, 0.85, 0]} rotation={[0, 0, -0.18]}>
        <meshStandardMaterial color="#eef1ff" roughness={0.6} />
      </RoundedBox>

      {/* Collar / ankle opening */}
      <mesh position={[-1.15, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.12, 10, 20]} />
        <meshStandardMaterial color="#2a2f45" roughness={0.7} />
      </mesh>

      {/* Laces */}
      {[-0.55, -0.15, 0.25].map((x, i) => (
        <mesh key={i} position={[x, 0.78 - Math.abs(x) * 0.05, 0]} rotation={[0, 0, 0.08]}>
          <cylinderGeometry args={[0.05, 0.05, 1.0, 8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      ))}

      {/* Side logo / detail stripe */}
      <RoundedBox args={[1.4, 0.22, 0.08]} radius={0.1} smoothness={3} position={[0.1, 0.35, 0.6]} rotation={[0, 0, -0.08]}>
        <meshStandardMaterial color="#ff5a7a" roughness={0.4} metalness={0.1} />
      </RoundedBox>
      <RoundedBox args={[1.4, 0.22, 0.08]} radius={0.1} smoothness={3} position={[0.1, 0.35, -0.6]} rotation={[0, 0, -0.08]}>
        <meshStandardMaterial color="#ff5a7a" roughness={0.4} metalness={0.1} />
      </RoundedBox>
    </group>
  )
}
