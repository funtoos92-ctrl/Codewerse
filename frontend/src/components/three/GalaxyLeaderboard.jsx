import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Html, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const RANK_COLORS = ['#fbbf24','#e2e8f0','#b45309','#818cf8','#34d399','#f472b6','#38bdf8','#a78bfa','#fb923c','#6ee7b7'];

function SceneBackground() {
  const { scene } = useThree();
  useMemo(() => {
    scene.background = new THREE.Color('#06041a');
    scene.fog = new THREE.FogExp2('#0a0520', 0.014);
  }, [scene]);
  return null;
}

/* ── Volumetric nebula cloud ── */
function NebulaCloud({ color, count, radius, spread, rotSpeed }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = radius + (Math.random() - 0.5) * spread;
      arr[i * 3]     = Math.cos(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.6;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [count, radius, spread]);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.elapsedTime * rotSpeed; });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={0.07} transparent opacity={0.45} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ── Shooting stars ── */
function ShootingStar({ index }) {
  const ref = useRef();
  const data = useMemo(() => ({
    x: (Math.random() - 0.5) * 30,
    y: 8 + Math.random() * 6,
    z: (Math.random() - 0.5) * 20,
    vx: -(1.5 + Math.random() * 2),
    vy: -(0.3 + Math.random() * 0.5),
    delay: Math.random() * 5,
  }), []);
  const t = useRef(data.delay);
  useFrame((_, delta) => {
    if (!ref.current) return;
    t.current += delta;
    const life = (t.current % 4) / 4;
    ref.current.position.x = data.x + data.vx * (t.current % 4);
    ref.current.position.y = data.y + data.vy * (t.current % 4);
    ref.current.position.z = data.z;
    ref.current.material.opacity = Math.sin(life * Math.PI) * 0.9;
  });
  return (
    <mesh ref={ref} position={[data.x, data.y, data.z]}>
      <sphereGeometry args={[0.06, 4, 4]} />
      <meshBasicMaterial color="#e2e8f0" transparent opacity={0.9} depthWrite={false} />
    </mesh>
  );
}

/* ── User star ── */
function UserStar({ user, position, isTop3, isSelected, onClick }) {
  const groupRef = useRef();
  const glowRef  = useRef();
  const coreRef  = useRef();
  const ringRef  = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (groupRef.current) groupRef.current.position.y = position[1] + Math.sin(t * 0.55 + position[0]) * 0.18;
    if (glowRef.current)  glowRef.current.material.opacity = 0.12 + Math.sin(t * 1.8 + position[0]) * 0.08;
    if (coreRef.current)  coreRef.current.material.emissiveIntensity = isSelected ? 1.4 + Math.sin(t * 4) * 0.4 : 0.55 + Math.sin(t * 2 + position[0]) * 0.25;
    if (ringRef.current)  { ringRef.current.rotation.z = t * 1.6; ringRef.current.visible = isSelected || isTop3; }
  });
  const color = RANK_COLORS[(user.rank - 1) % RANK_COLORS.length];
  const size  = isTop3 ? 0.65 : 0.3;
  return (
    <group ref={groupRef} position={position} onClick={e => { e.stopPropagation(); onClick(user); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={()  => { document.body.style.cursor = 'default';  }}>
      <pointLight color={color} intensity={isTop3 ? 2.5 : 0.9} distance={isTop3 ? 5 : 2.8} />
      <mesh ref={glowRef}>
        <sphereGeometry args={[size * 2.5, 8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} transparent opacity={0.1} depthWrite={false} />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[size, isTop3 ? 22 : 14, isTop3 ? 22 : 14]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.05} metalness={0.3} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 1.8, 0.025, 8, 50]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} transparent opacity={0.75} />
      </mesh>
      {/* Top-3 sparkles */}
      {isTop3 && <Sparkles count={20} scale={size * 5} size={0.8} speed={0.5} opacity={0.7} color={color} />}
      <Html position={[0, size + (isTop3 ? 0.75 : 0.45), 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: isTop3 ? '12px' : '9px', fontWeight: 900, color: '#f1f5f9', fontFamily: 'system-ui', textShadow: `0 0 10px ${color}, 0 0 20px ${color}88` }}>
            {isTop3 ? `${['🥇','🥈','🥉'][user.rank - 1]} ` : `#${user.rank} `}{user.name}
          </div>
          <div style={{ fontSize: '8px', color, fontFamily: 'system-ui', marginTop: '2px', opacity: 0.9 }}>{user.score.toLocaleString()} pts</div>
        </div>
      </Html>
    </group>
  );
}

function galaxyPositions(users) {
  return users.map((u, i) => {
    if (i < 3) {
      const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
      return [Math.cos(angle) * 2.4, 0.2 - i * 0.15, Math.sin(angle) * 2.4];
    }
    const t = (i - 3) / Math.max(users.length - 3, 1);
    const angle = t * Math.PI * 8 + Math.PI;
    const r = 3.8 + t * 5.5;
    return [Math.cos(angle) * r, (Math.random() - 0.5) * 1.8, Math.sin(angle) * r];
  });
}

const MOCK_USERS = [
  { rank:1,  name:'Aryan M.',  score:9840 },
  { rank:2,  name:'Sofia C.',  score:9610 },
  { rank:3,  name:'Lucas R.',  score:9420 },
  { rank:4,  name:'Priya N.',  score:9150 },
  { rank:5,  name:'James O.',  score:8990 },
  { rank:6,  name:'Mei Lin',   score:8700 },
  { rank:7,  name:'Carlos R.', score:8450 },
  { rank:8,  name:'Aisha K.',  score:8100 },
  { rank:9,  name:'Tom F.',    score:7860 },
  { rank:10, name:'Elena V.',  score:7540 },
];

function GalaxyScene({ users, selected, onSelect }) {
  const positions = useMemo(() => galaxyPositions(users), [users]);
  return (
    <>
      <SceneBackground />
      <ambientLight intensity={0.12} color="#2d1b69" />
      <pointLight position={[0, 10, 0]} color="#6366f1" intensity={0.6} distance={35} />
      <Stars radius={90} depth={60} count={4000} factor={3.5} saturation={0.25} fade speed={0.35} />
      {/* Richer nebula */}
      <NebulaCloud color="#7c3aed" count={600} radius={5}  spread={7}  rotSpeed={0.012} />
      <NebulaCloud color="#0ea5e9" count={450} radius={9}  spread={5}  rotSpeed={-0.008} />
      <NebulaCloud color="#db2777" count={280} radius={3}  spread={5}  rotSpeed={0.018} />
      <NebulaCloud color="#f59e0b" count={150} radius={12} spread={4}  rotSpeed={0.007} />
      {/* Dust lanes */}
      <NebulaCloud color="#4c1d95" count={300} radius={7}  spread={3}  rotSpeed={-0.015} />
      {/* Shooting stars */}
      {Array.from({ length: 6 }, (_, i) => <ShootingStar key={i} index={i} />)}
      {users.map((user, i) => (
        <UserStar key={user.rank} user={user} position={positions[i]} isTop3={i < 3} isSelected={selected?.rank === user.rank} onClick={onSelect} />
      ))}
      <OrbitControls enablePan={false} minDistance={6} maxDistance={24} autoRotate autoRotateSpeed={0.3} enableDamping dampingFactor={0.07} />
    </>
  );
}

export default function GalaxyLeaderboard({ rankings = [] }) {
  const [selected, setSelected] = useState(null);
  const users = rankings.length > 0
    ? rankings.slice(0, 10).map((u, i) => ({ rank: i + 1, name: u.name, score: u.stats?.averageDevScore || 0 }))
    : MOCK_USERS;
  return (
    <div className="rounded-2xl border border-indigo-900/40 overflow-hidden shadow-2xl"
      style={{ background: 'linear-gradient(135deg, #06041a 0%, #0d0826 60%, #08051e 100%)' }}>
      <div className="flex items-center justify-between p-4 border-b border-indigo-900/30">
        <div>
          <h3 className="text-sm font-black text-white">🌌 Galaxy Leaderboard</h3>
          <p className="text-xs" style={{ color: '#6b5fa0' }}>Each star = a developer · Drag to orbit · Click to inspect</p>
        </div>
        {selected && (
          <div className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: RANK_COLORS[(selected.rank - 1) % RANK_COLORS.length], boxShadow: `0 0 6px ${RANK_COLORS[(selected.rank - 1) % RANK_COLORS.length]}` }} />
            <span className="font-black text-white">{selected.name}</span>
            <span style={{ color: '#6b5fa0' }}>{selected.score.toLocaleString()} pts</span>
            <button onClick={() => setSelected(null)} style={{ color: '#4a3a6a' }} className="ml-1 hover:text-white transition-colors">✕</button>
          </div>
        )}
      </div>
      <div style={{ height: 420 }}>
        <Canvas camera={{ position: [0, 3, 14], fov: 55 }} gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}>
          <Suspense fallback={null}>
            <GalaxyScene users={users} selected={selected} onSelect={setSelected} />
          </Suspense>
        </Canvas>
      </div>
      <div className="flex gap-3 px-4 pb-4 flex-wrap border-t border-indigo-900/20 pt-3">
        {users.slice(0, 5).map(u => (
          <div key={u.rank} className="flex items-center gap-1.5 text-[10px]">
            <div className="w-2 h-2 rounded-full" style={{ background: RANK_COLORS[u.rank - 1], boxShadow: `0 0 4px ${RANK_COLORS[u.rank - 1]}` }} />
            <span style={{ color: '#8b7fc0', fontWeight: 700 }}>#{u.rank} {u.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
