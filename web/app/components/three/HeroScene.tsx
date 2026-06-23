"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Icosahedron, MeshDistortMaterial, Stars } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Heavy 3D belongs on high-impact, low-friction surfaces (spec §4.1):
 * the marketing hero. A wobbling, glowing core orbited by drifting
 * shards over a starfield. Respects prefers-reduced-motion by pausing
 * rotation (see useReducedMotion check below).
 */

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function Core() {
  const ref = useRef<THREE.Mesh>(null);
  const still = useMemo(prefersReducedMotion, []);

  useFrame((_, delta) => {
    if (still || !ref.current) return;
    ref.current.rotation.y += delta * 0.25;
    ref.current.rotation.x += delta * 0.08;
  });

  return (
    <Icosahedron ref={ref} args={[1.4, 6]}>
      <MeshDistortMaterial
        color="#6d7bff"
        emissive="#18e0c8"
        emissiveIntensity={0.35}
        roughness={0.15}
        metalness={0.7}
        distort={still ? 0 : 0.35}
        speed={1.6}
      />
    </Icosahedron>
  );
}

function Shards() {
  const group = useRef<THREE.Group>(null);
  const still = useMemo(prefersReducedMotion, []);
  const shards = useMemo(
    () =>
      Array.from({ length: 14 }, () => ({
        position: [
          (Math.random() - 0.5) * 7,
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5,
        ] as [number, number, number],
        scale: 0.05 + Math.random() * 0.14,
      })),
    []
  );

  useFrame((_, delta) => {
    if (still || !group.current) return;
    group.current.rotation.y += delta * 0.05;
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <Float key={i} speed={still ? 0 : 2} floatIntensity={still ? 0 : 1.5} rotationIntensity={still ? 0 : 1}>
          <mesh position={s.position} scale={s.scale}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 2 ? "#b06dff" : "#18e0c8"}
              emissive={i % 2 ? "#b06dff" : "#18e0c8"}
              emissiveIntensity={0.6}
              roughness={0.2}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={120} color="#6d7bff" />
        <pointLight position={[-5, -3, 2]} intensity={80} color="#18e0c8" />
        <Stars radius={60} depth={40} count={1800} factor={3} saturation={0} fade speed={0.5} />
        <Core />
        <Shards />
      </Suspense>
    </Canvas>
  );
}
