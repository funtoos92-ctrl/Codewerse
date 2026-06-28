import React, { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Lock } from 'lucide-react';
import * as THREE from 'three';

const CONFIGS = [
  { shape: 'cyl',  color: '#fbbf24', emissive: '#92400e', glow: '#fde68a', label: 'First Blood',   sub: '1st Challenge',    earned: true  },
  { shape: 'sph',  color: '#f43f5e', emissive: '#881337', glow: '#fda4af', label: '7-Day Streak',  sub: '7 days in a row',  earned: true  },
  { shape: 'oct',  color: '#818cf8', emissive: '#312e81', glow: '#c7d2fe', label: 'JS Ninja',      sub: '10 JS Challenges', earned: false },
  { shape: 'box',  color: '#10b981', emissive: '#064e3b', glow: '#6ee7b7', label: 'Code Warrior',  sub: '100 Submissions',  earned: false },
  { shape: 'cone', color: '#38bdf8', emissive: '#0c4a6e', glow: '#7dd3fc', label: 'Speed Demon',   sub: 'Sub-1s solutions', earned: false },
  { shape: 'tor',  color: '#c084fc', emissive: '#581c87', glow: '#e9d5ff', label: 'Top 1%',        sub: 'Global Ranking',   earned: false },
];

const POSITIONS = [[-3.5, 0.2, 0], [-1.4, 0.5, 0.8], [0.7, -0.1, 0.3], [2.8, 0.4, 0.6], [-2.4, -1.6, 0.2], [1.8, -1.7, 0.5]];

function SceneBackground() {
  const { scene } = useThree();
  React.useMemo(() => {
    scene.background = new THREE.Color('#1a0a2e');
    scene.fog = new THREE.FogExp2('#1a0a2e', 0.055);
  }, [scene]);
  return null;
}

// Velvet platform each trophy sits on
function Platform({ position, color, earned }) {
  return (
    <group position={[position[0], -1.35, position[2]]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.12, 24]} />
        <meshStandardMaterial
          color={earned ? color : '#1e1b2e'}
          emissive={earned ? color : '#000'}
          emissiveIntensity={earned ? 0.3 : 0}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </group>
  );
}

function Badge3D({ cfg, pos, sel, onClick, idx }) {
  const grp = useRef();
  const rng = useRef();
  const bodyRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (grp.current) {
      grp.current.position.y = pos[1] + Math.sin(t * 0.7 + idx * 1.1) * 0.14;
      if (!sel) grp.current.rotation.y = t * 0.45 + idx * 1.05;
    }
    if (rng.current) {
      rng.current.rotation.z = t * 1.3;
      rng.current.rotation.x = Math.sin(t * 0.6) * 0.35;
      rng.current.visible = sel || (cfg.earned && Math.sin(t * 2 + idx) > 0.7);
    }
    if (bodyRef.current) {
      bodyRef.current.material.emissiveIntensity = cfg.earned
        ? (sel ? 0.8 + Math.sin(t * 4) * 0.3 : 0.3 + Math.sin(t * 1.5 + idx) * 0.1)
        : 0.05;
    }
  });

  const op = cfg.earned ? 1 : 0.38;

  return (
    <group
      ref={grp}
      position={pos}
      onClick={e => { e.stopPropagation(); onClick(idx); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {cfg.earned && <pointLight color={cfg.glow} intensity={sel ? 3 : 1.2} distance={3} />}

      {/* Orbit ring */}
      <mesh ref={rng}>
        <torusGeometry args={[0.7, 0.028, 8, 52]} />
        <meshStandardMaterial color={cfg.color} emissive={cfg.color} emissiveIntensity={2} transparent opacity={0.75} />
      </mesh>

      {/* Main shape */}
      <mesh ref={bodyRef} castShadow>
        {cfg.shape === 'cyl'  && <cylinderGeometry args={[0.38, 0.22, 0.72, 6]} />}
        {cfg.shape === 'sph'  && <sphereGeometry args={[0.44, 20, 20]} />}
        {cfg.shape === 'oct'  && <octahedronGeometry args={[0.47]} />}
        {cfg.shape === 'box'  && <boxGeometry args={[0.62, 0.72, 0.18]} />}
        {cfg.shape === 'cone' && <coneGeometry args={[0.36, 0.82, 7]} />}
        {cfg.shape === 'tor'  && <torusGeometry args={[0.36, 0.15, 10, 8]} />}
        <meshStandardMaterial
          color={cfg.earned ? cfg.color : '#2a1f3d'}
          emissive={cfg.earned ? cfg.emissive : '#000'}
          emissiveIntensity={0.3}
          roughness={0.12}
          metalness={0.88}
          transparent
          opacity={op}
        />
      </mesh>

      {/* Inner glow core */}
      <mesh>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial
          color={cfg.earned ? cfg.glow : '#1a1030'}
          emissive={cfg.earned ? cfg.glow : '#000'}
          emissiveIntensity={sel ? 2.5 : 0.6}
          transparent opacity={0.4}
        />
      </mesh>

      {/* Label */}
      <Html position={[0, -0.95, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: '10px', fontWeight: 900, color: cfg.earned ? '#f1f5f9' : '#4a3a6a', fontFamily: 'system-ui', textShadow: cfg.earned ? `0 0 10px ${cfg.glow}` : 'none' }}>
            {cfg.label}
          </div>
          <div style={{ fontSize: '8px', color: cfg.earned ? cfg.glow : '#2d2050', fontFamily: 'system-ui', marginTop: '2px' }}>
            {cfg.earned ? cfg.sub : '🔒 Locked'}
          </div>
        </div>
      </Html>
    </group>
  );
}

// Floating ambient particles
function AmbientDust() {
  const ref = useRef();
  const positions = React.useMemo(() => {
    const arr = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return arr;
  }, []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.05;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color="#a78bfa" size={0.04} transparent opacity={0.4} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function TrophyRoom3D({ badges = [] }) {
  const [sel, setSel] = useState(null);
  const cfg = CONFIGS.map((b, i) => ({
    ...b,
    ...(badges[i] ? { label: badges[i].name, sub: badges[i].description, earned: badges[i].isEarned } : {}),
  }));

  return (
    <div
      className="rounded-2xl border border-purple-900/40 overflow-hidden shadow-2xl"
      style={{ background: 'linear-gradient(135deg, #1a0a2e 0%, #12082a 60%, #1e0d3a 100%)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-purple-900/30">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.25)' }}>
            <Trophy size={20} style={{ color: '#fbbf24' }} />
          </div>
          <div>
            <h2 className="text-base font-black text-white">Trophy Room</h2>
            <p className="text-xs" style={{ color: '#6b5fa0' }}>Drag to orbit · Click a trophy to inspect</p>
          </div>
        </div>
        <div className="text-xs font-black px-3 py-1.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.2)', color: '#7c6fa0' }}>
          {cfg.filter(b => b.earned).length} / {cfg.length} Earned
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_240px]">
        {/* 3D Canvas */}
        <div style={{ height: 340 }}>
          <Canvas
            camera={{ position: [0, 0.8, 8], fov: 52 }}
            shadows
            gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}
          >
            <Suspense fallback={null}>
              <SceneBackground />

              {/* Lighting */}
              <ambientLight intensity={0.2} color="#7c3aed" />
              <directionalLight position={[4, 8, 4]} intensity={0.6} color="#c4b5fd" castShadow shadow-mapSize={[512, 512]} />
              <pointLight position={[0, 6, 0]} color="#a78bfa" intensity={1} distance={15} />
              <pointLight position={[-4, -2, 3]} color="#ec4899" intensity={0.35} distance={10} />
              <pointLight position={[4, -2, -3]} color="#38bdf8" intensity={0.35} distance={10} />

              <AmbientDust />
              <ContactShadows position={[0, -1.4, 0]} opacity={0.5} scale={12} blur={2} far={3} color="#4c1d95" />

              {/* Platforms */}
              {cfg.map((c, i) => (
                <Platform key={i} position={POSITIONS[i]} color={c.color} earned={c.earned} />
              ))}

              {/* Trophies */}
              {cfg.map((c, i) => (
                <Badge3D key={i} cfg={c} pos={POSITIONS[i]} sel={sel === i} onClick={setSel} idx={i} />
              ))}

              <OrbitControls
                enablePan={false}
                minDistance={4.5}
                maxDistance={13}
                autoRotate
                autoRotateSpeed={0.7}
                enableDamping
                dampingFactor={0.08}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* Detail panel */}
        <div
          className="p-5 border-l flex flex-col"
          style={{ borderColor: 'rgba(99,102,241,0.15)' }}
        >
          <AnimatePresence mode="wait">
            {sel !== null ? (
              <motion.div
                key={sel}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: `${cfg[sel].color}18`, border: `1.5px solid ${cfg[sel].color}44` }}
                >
                  {cfg[sel].earned
                    ? <Trophy size={22} style={{ color: cfg[sel].color }} />
                    : <Lock size={18} style={{ color: '#4a3a6a' }} />
                  }
                </div>
                <h3 className="text-sm font-black text-white mb-1">{cfg[sel].label}</h3>
                <p className="text-xs mb-3" style={{ color: '#6b5fa0' }}>{cfg[sel].sub}</p>

                {/* Progress-style display */}
                {cfg[sel].earned && (
                  <div className="mb-3">
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full" style={{ width: '100%', background: `linear-gradient(90deg, ${cfg[sel].emissive}, ${cfg[sel].color})` }} />
                    </div>
                  </div>
                )}

                <div
                  className="text-[9px] font-black px-2 py-1 rounded-lg w-fit"
                  style={{
                    color: cfg[sel].earned ? '#10b981' : '#4a3a6a',
                    background: cfg[sel].earned ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${cfg[sel].earned ? 'rgba(16,185,129,0.2)' : 'rgba(99,102,241,0.1)'}`,
                  }}
                >
                  {cfg[sel].earned ? '✓ EARNED' : 'LOCKED'}
                </div>

                {!cfg[sel].earned && (
                  <p className="text-xs mt-3" style={{ color: '#3d2f5a' }}>Complete the required milestones to unlock this achievement.</p>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full gap-2 text-center"
              >
                <Trophy size={24} style={{ color: '#2d1f4a' }} />
                <p className="text-xs" style={{ color: '#3d2f5a' }}>Click a trophy<br />to inspect</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
