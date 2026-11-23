import { Canvas } from "@react-three/fiber";
export default function Shape3D() {
  return (
    <Canvas style={{ width: "100%", height: 300 }} camera={{ position: [0, 0, 5] }}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <mesh rotation={[0.5, 0.6, 0]}>
        <torusKnotGeometry args={[1, 0.32, 120, 20]} />
        <meshStandardMaterial color="#eef2f8" roughness={0.45} metalness={0.08} />
      </mesh>
    </Canvas>
  );
}
