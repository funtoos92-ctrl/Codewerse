import React, { useRef, useMemo, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ─────────────────────────────────────────
   Mouse parallax hook
───────────────────────────────────────── */
function useMouseParallax() {
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);
  return mouse;
}

/* ─────────────────────────────────────────
   Parallax wrapper
───────────────────────────────────────── */
function ParallaxGroup({ mouse, children }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y += (mouse.current.x * 0.06 - ref.current.rotation.y) * 0.04;
    ref.current.rotation.x += (mouse.current.y * 0.04 - ref.current.rotation.x) * 0.04;
  });
  return <group ref={ref}>{children}</group>;
}

/* ─────────────────────────────────────────
   DNA Double Helix
   Two interleaved helices + cross-rungs
───────────────────────────────────────── */
const HELIX_STEPS  = 60;
const HELIX_RADIUS = 1.4;
const HELIX_HEIGHT = 14;
const HELIX_TURNS  = 4;

function HelixStrand({ phase, color }) {
  const ref = useRef();

  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= HELIX_STEPS; i++) {
      const t   = i / HELIX_STEPS;
      const ang = t * Math.PI * 2 * HELIX_TURNS + phase;
      pts.push(
        new THREE.Vector3(
          Math.cos(ang) * HELIX_RADIUS,
          t * HELIX_HEIGHT - HELIX_HEIGHT / 2,
          Math.sin(ang) * HELIX_RADIUS,
        ),
      );
    }
    return pts;
  }, [phase]);

  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.22;
    }
  });

  return (
    <line ref={ref} geometry={geo}>
      <lineBasicMaterial color={color} transparent opacity={0.55} linewidth={2} />
    </line>
  );
}

function HelixRungs() {
  const ref = useRef();

  const geo = useMemo(() => {
    const pts = [];
    const RUNGS = 30;
    for (let i = 0; i < RUNGS; i++) {
      const t   = i / RUNGS;
      const ang = t * Math.PI * 2 * HELIX_TURNS;
      const y   = t * HELIX_HEIGHT - HELIX_HEIGHT / 2;
      pts.push(
        new THREE.Vector3(Math.cos(ang) * HELIX_RADIUS,     y, Math.sin(ang) * HELIX_RADIUS),
        new THREE.Vector3(Math.cos(ang + Math.PI) * HELIX_RADIUS, y, Math.sin(ang + Math.PI) * HELIX_RADIUS),
      );
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.22;
  });

  return (
    <lineSegments ref={ref} geometry={geo}>
      <lineBasicMaterial color="#4f46e5" transparent opacity={0.35} />
    </lineSegments>
  );
}

/* Glowing nucleotide spheres along one strand */
function NucleotideBalls() {
  const groupRef = useRef();
  const BALL_COUNT = 24;
  const palette = ['#4f46e5', '#7c3aed', '#0369a1', '#6d28d9', '#0284c7', '#4338ca'];

  const balls = useMemo(() => {
    return Array.from({ length: BALL_COUNT }, (_, i) => {
      const t   = i / BALL_COUNT;
      const ang = t * Math.PI * 2 * HELIX_TURNS;
      const y   = t * HELIX_HEIGHT - HELIX_HEIGHT / 2;
      return {
        pos: [Math.cos(ang) * HELIX_RADIUS, y, Math.sin(ang) * HELIX_RADIUS],
        color: palette[i % palette.length],
        phase: i * 0.9,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = clock.elapsedTime * 0.22;
  });

  return (
    <group ref={groupRef}>
      {balls.map((b, i) => (
        <NucleotideSphere key={i} {...b} index={i} />
      ))}
    </group>
  );
}

function NucleotideSphere({ pos, color, phase, index }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.material.emissiveIntensity = 0.6 + Math.sin(clock.elapsedTime * 1.8 + phase) * 0.35;
  });
  const size = index % 6 === 0 ? 0.14 : 0.085;
  return (
    <mesh ref={ref} position={pos}>
      <sphereGeometry args={[size, 12, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.7}
        roughness={0.1}
        metalness={0.6}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────
   Floating Code Glyphs (binary / symbols)
   Uses instanced meshes of flat quads
───────────────────────────────────────── */
const GLYPH_COUNT = 180;
const GLYPH_CHARS = '01{}[]()<>/\\#@!;:=+-*&|^~?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function CodeRain() {
  const instanceRef = useRef();
  const count = GLYPH_COUNT;

  /* Each particle: [x, y_initial, z, speed, opacity_phase] */
  const data = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x:      (Math.random() - 0.5) * 36,
      y:      (Math.random() - 0.5) * 24,
      z:      -6 + Math.random() * 4,
      speed:  0.8 + Math.random() * 1.6,
      phase:  Math.random() * Math.PI * 2,
      scale:  0.12 + Math.random() * 0.14,
    }));
  }, []);

  /* Flat instanced planes */
  const geo   = useMemo(() => new THREE.PlaneGeometry(0.22, 0.28), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const palette = useMemo(
    () => [
      new THREE.Color('#4f46e5'),
      new THREE.Color('#7c3aed'),
      new THREE.Color('#0369a1'),
      new THREE.Color('#6d28d9'),
      new THREE.Color('#0284c7'),
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!instanceRef.current) return;
    const t = clock.elapsedTime;
    data.forEach((p, i) => {
      // fall downward, wrap
      const yy = ((p.y - t * p.speed * 0.4 + 12) % 24) - 12;
      dummy.position.set(p.x, yy, p.z);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      instanceRef.current.setMatrixAt(i, dummy.matrix);

      // colour flicker
      const c = palette[i % palette.length];
      instanceRef.current.setColorAt(i, c);
    });
    instanceRef.current.instanceMatrix.needsUpdate = true;
    if (instanceRef.current.instanceColor)
      instanceRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instanceRef} args={[geo, null, count]}>
      <meshBasicMaterial transparent opacity={0.55} depthWrite={false} vertexColors />
    </instancedMesh>
  );
}

/* ─────────────────────────────────────────
   Morphing Topology Mesh (icosahedron scaffold)
───────────────────────────────────────── */
function TopologyMesh() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.x = clock.elapsedTime * 0.05;
    ref.current.rotation.y = clock.elapsedTime * 0.08;
  });
  return (
    <group ref={ref} position={[5.5, 0, -8]}>
      <mesh>
        <icosahedronGeometry args={[4, 1]} />
        <meshBasicMaterial color="#4f46e5" wireframe transparent opacity={0.18} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[2.6, 0]} />
        <meshBasicMaterial color="#7c3aed" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

/* Mirror on left */
function TopologyMeshLeft() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.x = -clock.elapsedTime * 0.04;
    ref.current.rotation.y =  clock.elapsedTime * 0.07;
  });
  return (
    <group ref={ref} position={[-5.5, 0.5, -9]}>
      <mesh>
        <icosahedronGeometry args={[3.5, 1]} />
        <meshBasicMaterial color="#0369a1" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────
   Pulsing circuit-board grid lines
───────────────────────────────────────── */
function CircuitGrid() {
  const ref = useRef();

  const geo = useMemo(() => {
    const pts = [];
    const COLS = 10, ROWS = 7;
    const W = 28, H = 16;
    // horizontal
    for (let r = 0; r <= ROWS; r++) {
      const y = (r / ROWS) * H - H / 2;
      pts.push(new THREE.Vector3(-W / 2, y, 0), new THREE.Vector3(W / 2, y, 0));
    }
    // vertical
    for (let c = 0; c <= COLS; c++) {
      const x = (c / COLS) * W - W / 2;
      pts.push(new THREE.Vector3(x, -H / 2, 0), new THREE.Vector3(x, H / 2, 0));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.material.opacity = 0.025 + Math.sin(clock.elapsedTime * 0.4) * 0.015;
  });

  return (
    <lineSegments ref={ref} geometry={geo} position={[0, 0, -12]}>
      <lineBasicMaterial color="#4f46e5" transparent opacity={0.1} depthWrite={false} />
    </lineSegments>
  );
}

/* ─────────────────────────────────────────
   Orbiting energy rings around helix
───────────────────────────────────────── */
function EnergyRing({ radius, speed, tilt, color }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.elapsedTime * speed;
  });
  return (
    <mesh ref={ref} rotation={[tilt, 0, 0]} position={[0, 0, 0]}>
      <torusGeometry args={[radius, 0.015, 6, 90]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.1}
        transparent
        opacity={0.28}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────
   Nebula-style colour fog blobs (big transparent spheres)
───────────────────────────────────────── */
function NebulaBlob({ position, color, radius }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.025} depthWrite={false} side={THREE.BackSide} />
    </mesh>
  );
}

/* ─────────────────────────────────────────
   Main Scene
───────────────────────────────────────── */
function Scene({ mouse }) {
  return (
    <>
      <ambientLight intensity={0.9} color="#dde6ff" />
      <directionalLight position={[5, 8, 5]} color="#ffffff" intensity={1.2} />
      <pointLight position={[4,  6,  4]}  color="#4f46e5" intensity={3}   distance={28} />
      <pointLight position={[-4, -5, -3]} color="#7c3aed" intensity={2.5} distance={22} />
      <pointLight position={[0,  8, -2]}  color="#0369a1" intensity={2}   distance={20} />

      {/* Backdrop nebula blobs */}
      <NebulaBlob position={[ 7,  3, -18]} color="#c7d2fe" radius={9} />
      <NebulaBlob position={[-8, -4, -20]} color="#ddd6fe" radius={8} />
      <NebulaBlob position={[ 0,  6, -16]} color="#bae6fd" radius={6} />
      <NebulaBlob position={[-4,  8, -14]} color="#e9d5ff" radius={5} />

      {/* Circuit grid backdrop */}
      <CircuitGrid />

      {/* Wireframe topology shapes */}
      <TopologyMesh />
      <TopologyMeshLeft />

      {/* Energy rings */}
      <EnergyRing radius={2.8} speed={ 0.18} tilt={Math.PI / 2} color="#4f46e5" />
      <EnergyRing radius={2.2} speed={-0.24} tilt={Math.PI / 3} color="#0369a1" />
      <EnergyRing radius={3.4} speed={ 0.12} tilt={Math.PI / 5} color="#7c3aed" />

      {/* Code rain — falling glyphs */}
      <CodeRain />

      {/* Parallax group: DNA helix */}
      <ParallaxGroup mouse={mouse}>
        <HelixStrand phase={0}        color="#4f46e5" />
        <HelixStrand phase={Math.PI}  color="#0369a1" />
        <HelixRungs />
        <NucleotideBalls />
      </ParallaxGroup>
    </>
  );
}

/* ─────────────────────────────────────────
   Export
───────────────────────────────────────── */
export default function HeroCanvas() {
  const mouse = useMouseParallax();
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 14], fov: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.3,
        }}
      >
        <Suspense fallback={null}>
          <Scene mouse={mouse} />
        </Suspense>
      </Canvas>
    </div>
  );
}
