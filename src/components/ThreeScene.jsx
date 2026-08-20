import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Sneaker from '../Sneaker.jsx'

function detectMobile() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return (
    window.matchMedia('(max-width: 768px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  )
}

const isMobile = detectMobile()

export default function ThreeScene({ color, autoRotate }) {
  return (
    <Canvas
      camera={{ position: [4, 3, 6], fov: 45 }}
      dpr={[1, isMobile ? 1.5 : 2]}
      gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
      performance={{ min: 0.5 }}
    >
      <color attach="background" args={['#0f1020']} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} />
      <directionalLight position={[-5, 3, -4]} intensity={0.4} />

      <Sneaker color={color} autoRotate={autoRotate} />

      <OrbitControls enablePan={false} minDistance={4} maxDistance={12} />
    </Canvas>
  )
}
