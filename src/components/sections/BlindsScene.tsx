"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
const SLATS = 24, H = 7.2;
function Blinds({ open }: { open: number }) {
  const slats = useRef<(THREE.Mesh | null)[]>([]);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const beam = useRef<THREE.MeshBasicMaterial>(null);
  const cur = useRef(0);
  useFrame((s, d) => {
    cur.current = THREE.MathUtils.damp(cur.current, open, 2.4, d);
    const t = s.clock.elapsedTime, o = cur.current;
    slats.current.forEach((m, i) => { if (m) m.rotation.x = o * 1.38 + Math.sin(t * 0.7 + i * 0.35) * 0.012 * o; });
    if (glow.current) glow.current.opacity = 0.08 + o * 0.92;
    if (beam.current) beam.current.opacity = o * 0.22;
    s.camera.position.x = Math.sin(t * 0.15) * 0.25; s.camera.lookAt(0, 0, 0);
  });
  return (<>
    <mesh position={[0, 0, -0.6]}><planeGeometry args={[14, 9]} /><meshBasicMaterial ref={glow} color="#FFE9C2" transparent /></mesh>
    <mesh position={[0, -3.6, 1.6]} rotation={[-1.25, 0, 0.12]}><planeGeometry args={[7, 6]} />
      <meshBasicMaterial ref={beam} color="#FFD79A" transparent blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
    {Array.from({ length: SLATS }, (_, i) => (
      <mesh key={i} ref={(el) => { slats.current[i] = el; }} position={[0, H / 2 - (i + 0.5) * (H / SLATS), 0]}>
        <boxGeometry args={[7.4, (H / SLATS) * 1.12, 0.03]} /><meshStandardMaterial color="#C8B99F" roughness={0.7} /></mesh>))}
    <ambientLight intensity={0.9} />
  </>);
}
export default function BlindsScene({ open }: { open: number }) {
  return (<Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 40 }} aria-hidden="true"><Blinds open={open} /></Canvas>);
}
