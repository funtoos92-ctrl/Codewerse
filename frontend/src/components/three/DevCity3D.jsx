import React, { useRef, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, MeshReflectorMaterial, ContactShadows, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const CATEGORIES = [
  { id: 'arrays',  label: 'Arrays',     solved: 42, total: 60, color: '#6366f1', emissive: '#3730a3' },
  { id: 'dp',      label: 'Dyn. Prog.', solved: 18, total: 50, color: '#f59e0b', emissive: '#b45309' },
  { id: 'graphs',  label: 'Graphs',     solved: 25, total: 45, color: '#10b981', emissive: '#059669' },
  { id: 'trees',   label: 'Trees',      solved: 33, total: 40, color: '#38bdf8', emissive: '#0284c7' },
  { id: 'strings', label: 'Strings',    solved: 38, total: 50, color: '#f472b6', emissive: '#db2777' },
  { id: 'math',    label: 'Math',       solved: 15, total: 30, color: '#a78bfa', emissive: '#7c3aed' },
  { id: 'search',  label: 'Searching',  solved: 28, total: 35, color: '#34d399', emissive: '#10b981' },
  { id: 'sort',    label: 'Sorting',    solved: 20, total: 25, color: '#fb923c', emissive: '#ea580c' },
];

function SceneBackground() {
  const { scene } = useThree();
  useMemo(() => {
    scene.background = new THREE.Color('#090720');
    scene.fog = new THREE.FogExp2('#130a30', 0.028);
  }, [scene]);
  return null;
}

/* ── Neon rain ── */
function NeonRain({ count = 120 }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [new THREE.Color('#6366f1'), new THREE.Color('#8b5cf6'), new THREE.Color('#38bdf8'), new THREE.Color('#f472b6')];
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= 0.06;
      if (arr[i * 3 + 1] < -1) arr[i * 3 + 1] = 16;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial vertexColors size={0.045} transparent opacity={0.6} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ── Flying drone light ── */
function DronLight({ index, buildingX, buildingH, color }) {
  const ref = useRef();
  const t0 = useMemo(() => Math.random() * Math.PI * 2, []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * (0.35 + index * 0.08) + t0;
    ref.current.position.x = buildingX + Math.cos(t * 1.3) * 1.2;
    ref.current.position.y = buildingH + 0.5 + Math.sin(t * 0.9) * 0.6;
    ref.current.position.z = Math.sin(t) * 1.2;
  });
  return (
    <group ref={ref}>
      <mesh><sphereGeometry args={[0.06, 6, 6]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} /></mesh>
      <pointLight color={color} intensity={1} distance={3} />
    </group>
  );
}

/* ── Holographic projection ring ── */
function HoloRing({ x, color }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 1.2;
    ref.current.material.opacity = 0.3 + Math.sin(clock.elapsedTime * 2 + x) * 0.15;
  });
  return (
    <mesh ref={ref} position={[x, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.7, 0.015, 6, 50]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} transparent opacity={0.4} depthWrite={false} />
    </mesh>
  );
}

function Building({ cat, index, total, isSelected, onClick }) {
  const bodyRef = useRef();
  const glowRef = useRef();
  const pct = cat.solved / cat.total;
  const h   = Math.max(0.4, pct * 7);
  const spacing = 1.85;
  const startX  = -(total * spacing) / 2 + spacing / 2;
  const x = startX + index * spacing;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (bodyRef.current) bodyRef.current.material.emissiveIntensity = isSelected ? 0.65 + Math.sin(t * 3) * 0.25 : 0.2 + Math.sin(t * 1.2 + index) * 0.06;
    if (glowRef.current) glowRef.current.material.opacity = isSelected ? 0.9 + Math.sin(t * 4) * 0.08 : 0.6 + Math.sin(t * 1.5 + index) * 0.1;
  });

  const winRows = Math.floor(h * 2.5), winCols = 2;

  return (
    <group position={[x, h / 2, 0]} onClick={e => { e.stopPropagation(); onClick(cat); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={()  => { document.body.style.cursor = 'default';  }}>
      <pointLight color={cat.color} intensity={isSelected ? 4 : 1.2} distance={5} position={[0, h / 2 + 0.3, 0]} />
      {/* Main body */}
      <mesh ref={bodyRef} castShadow receiveShadow>
        <boxGeometry args={[1.0, h, 1.0]} />
        <meshStandardMaterial color={cat.color} emissive={cat.emissive} emissiveIntensity={0.2} roughness={0.22} metalness={0.78} />
      </mesh>
      {/* Windows */}
      {Array.from({ length: winRows }).map((_, row) =>
        Array.from({ length: winCols }).map((_, col) => (
          <mesh key={`${row}-${col}`} position={[-0.22 + col * 0.44, -h / 2 + 0.35 + row * (h / winRows), 0.51]}>
            <planeGeometry args={[0.18, 0.13]} />
            <meshStandardMaterial color={cat.color} emissive={cat.color} emissiveIntensity={Math.random() > 0.3 ? 1.2 : 0.2} transparent opacity={0.9} />
          </mesh>
        ))
      )}
      {/* Antenna */}
      <mesh position={[0, h / 2 + 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Roof glow bar */}
      <mesh ref={glowRef} position={[0, h / 2 + 0.03, 0]}>
        <boxGeometry args={[1.02, 0.07, 1.02]} />
        <meshStandardMaterial color={cat.color} emissive={cat.color} emissiveIntensity={2} transparent opacity={0.75} />
      </mesh>
      {/* Holographic ring at base */}
      <HoloRing x={0} color={cat.color} />
      {/* Drone light */}
      <DronLight index={index} buildingX={0} buildingH={h / 2} color={cat.color} />
      {/* Sparkles for selected */}
      {isSelected && <Sparkles count={25} scale={[2, h, 2]} size={1} speed={0.4} opacity={0.6} color={cat.color} />}
      {/* Label */}
      <Html position={[0, h / 2 + 0.8, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: '10px', fontWeight: 900, color: cat.color, fontFamily: 'system-ui', textShadow: `0 0 8px ${cat.color}88` }}>{cat.label}</div>
          <div style={{ fontSize: '8px', color: '#94a3b8', fontFamily: 'system-ui' }}>{cat.solved}/{cat.total} · {Math.round(pct * 100)}%</div>
        </div>
      </Html>
    </group>
  );
}

function CityGround() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[70, 70]} />
      <MeshReflectorMaterial blur={[300, 100]} resolution={512} mixBlur={0.9} mixStrength={50} roughness={0.9} depthScale={1.2} minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#0d0828" metalness={0.55} />
    </mesh>
  );
}

function StreetGrid() {
  const lines = useMemo(() => {
    const pts = [];
    for (let i = -14; i <= 14; i++) {
      pts.push(new THREE.Vector3(-14, 0.02, i), new THREE.Vector3(14, 0.02, i));
      pts.push(new THREE.Vector3(i,  0.02, -14), new THREE.Vector3(i, 0.02, 14));
    }
    return pts;
  }, []);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(lines), [lines]);
  return (
    <line geometry={geo}>
      <lineBasicMaterial color="#6366f1" transparent opacity={0.12} />
    </line>
  );
}

function BackgroundCity() {
  const data = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ x: -16 + i * 1.4, h: 1.5 + Math.random() * 5, w: 0.6 + Math.random() * 0.7 })), []);
  return (
    <group position={[0, 0, -9]}>
      {data.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, 0]}>
          <boxGeometry args={[b.w, b.h, 0.3]} />
          <meshStandardMaterial color="#12082a" roughness={1} emissive="#3d1d7a" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export default function DevCity3D({ categories = [] }) {
  const [selected, setSelected] = useState(null);
  const cats = categories.length > 0 ? categories : CATEGORIES;
  return (
    <div className="rounded-2xl border border-indigo-900/40 overflow-hidden shadow-2xl"
      style={{ background: 'linear-gradient(135deg, #090720 0%, #130a30 50%, #0f1729 100%)' }}>
      <div className="flex items-center justify-between p-4 border-b border-indigo-900/30">
        <div>
          <h3 className="text-sm font-black text-white">🏙️ Developer City</h3>
          <p className="text-xs" style={{ color: '#7c6fa0' }}>Building height = % solved · Click to inspect · Drag to orbit</p>
        </div>
        {selected && (
          <div className="flex items-center gap-3 text-xs">
            <div className="w-2 h-2 rounded" style={{ background: selected.color, boxShadow: `0 0 6px ${selected.color}` }} />
            <span className="font-black text-white">{selected.label}</span>
            <span style={{ color: '#7c6fa0' }}>{selected.solved}/{selected.total}</span>
            <span className="font-black" style={{ color: selected.color }}>{Math.round((selected.solved / selected.total) * 100)}%</span>
            <button onClick={() => setSelected(null)} style={{ color: '#4a3a70' }} className="hover:text-white transition-colors">✕</button>
          </div>
        )}
      </div>
      <div style={{ height: 420 }}>
        <Canvas camera={{ position: [0, 7, 15], fov: 52 }} shadows gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25 }}>
          <Suspense fallback={null}>
            <SceneBackground />
            <ambientLight intensity={0.12} color="#2d1b69" />
            <directionalLight position={[10, 14, 8]} intensity={0.7} color="#c4b5fd" castShadow shadow-mapSize={[1024, 1024]} />
            <pointLight position={[0, 12, 0]} color="#6366f1" intensity={1.5} distance={30} />
            <pointLight position={[-10, 3, 5]} color="#ec4899" intensity={0.5} distance={15} />
            <pointLight position={[10, 3, -5]} color="#38bdf8" intensity={0.5} distance={15} />
            <BackgroundCity />
            <CityGround />
            <StreetGrid />
            <NeonRain />
            <ContactShadows position={[0, 0, 0]} opacity={0.8} scale={35} blur={3} far={7} />
            {cats.map((cat, i) => (
              <Building key={cat.id} cat={cat} index={i} total={cats.length} isSelected={selected?.id === cat.id} onClick={setSelected} />
            ))}
            <OrbitControls enablePan={false} minDistance={8} maxDistance={24} maxPolarAngle={Math.PI / 2.1} autoRotate autoRotateSpeed={0.35} enableDamping dampingFactor={0.07} />
          </Suspense>
        </Canvas>
      </div>
      <div className="flex gap-2 px-4 py-3 flex-wrap border-t border-indigo-900/20">
        {cats.map(c => (
          <button key={c.id} onClick={() => setSelected(selected?.id === c.id ? null : c)}
            className="flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-1.5 rounded-lg transition-all"
            style={{ background: selected?.id === c.id ? `${c.color}20` : 'rgba(255,255,255,0.03)', border: `1px solid ${selected?.id === c.id ? c.color : 'rgba(99,102,241,0.2)'}`, color: selected?.id === c.id ? c.color : '#6b7280', boxShadow: selected?.id === c.id ? `0 0 8px ${c.color}44` : 'none' }}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />{c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
