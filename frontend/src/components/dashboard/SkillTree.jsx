import React, { useRef, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Stars, Line } from '@react-three/drei';
import * as THREE from 'three';

function SceneBackground() {
  const { scene } = useThree();
  useMemo(() => {
    scene.background = new THREE.Color('#0d0a1f');
    scene.fog = new THREE.FogExp2('#100c28', 0.022);
  }, [scene]);
  return null;
}
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Code2, ShieldCheck, Cpu, Layout, Database,
  Network, Lock, CheckCircle2, Star, Rocket, GitBranch,
  Brain, Globe, Layers
} from 'lucide-react';

// ─── Data ────────────────────────────────────────────────────────────────────

const SKILL_NODES = [
  {
    id: 'f1', title: 'Code Fundamentals', icon: Code2,
    category: 'Core', status: 'mastered', level: 5, maxLevel: 5,
    children: ['f2', 'f3'],
    position: [0, 3, 0],
    color: '#10b981', glowColor: '#6ee7b7',
    description: 'Master of fundamental programming concepts. Solid foundation in syntax, control flow, and basic data structures.'
  },
  {
    id: 'f2', title: 'Complex Logic', icon: Zap,
    category: 'Core', status: 'in-progress', level: 3, maxLevel: 5,
    children: ['l1', 'l3'],
    position: [-3, 0.5, 1],
    color: '#6366f1', glowColor: '#a5b4fc',
    description: 'Develop intricate problem-solving algorithms. Unlocks advanced AI evaluations for algorithmic complexity.'
  },
  {
    id: 'f3', title: 'Code Architecture', icon: Layers,
    category: 'Core', status: 'locked', level: 0, maxLevel: 5,
    children: ['l2', 'l4'],
    position: [3, 0.5, 1],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Design scalable system structures. Requires mastery in architectural patterns and design principles.'
  },
  {
    id: 'l1', title: 'Performance Opt.', icon: Cpu,
    category: 'Advanced', status: 'locked', level: 0, maxLevel: 5,
    children: ['e1'],
    position: [-4.5, -2, 0],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Optimize code for speed and memory. Master profiling, caching strategies, and algorithmic efficiency.'
  },
  {
    id: 'l2', title: 'Secure Coding', icon: ShieldCheck,
    category: 'Advanced', status: 'locked', level: 0, maxLevel: 5,
    children: ['e2'],
    position: [4.5, -2, 0],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Write vulnerability-free code. Learn OWASP top 10, input validation, and secure auth patterns.'
  },
  {
    id: 'l3', title: 'Data Structures', icon: Database,
    category: 'Advanced', status: 'locked', level: 0, maxLevel: 5,
    children: ['e1'],
    position: [-1.5, -2, -1.5],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Deep expertise in trees, graphs, heaps and advanced structures.'
  },
  {
    id: 'l4', title: 'System Design', icon: Network,
    category: 'Advanced', status: 'locked', level: 0, maxLevel: 5,
    children: ['e2'],
    position: [1.5, -2, -1.5],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Design distributed systems at scale. Load balancers, message queues, and microservices.'
  },
  {
    id: 'e1', title: 'AI Engineering', icon: Brain,
    category: 'Expert', status: 'locked', level: 0, maxLevel: 5,
    children: [],
    position: [-3, -4.5, 0],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Build and deploy ML pipelines. The pinnacle of the Core engineering path.'
  },
  {
    id: 'e2', title: 'Cloud Architect', icon: Globe,
    category: 'Expert', status: 'locked', level: 0, maxLevel: 5,
    children: [],
    position: [3, -4.5, 0],
    color: '#64748b', glowColor: '#94a3b8',
    description: 'Lead cloud-native architecture decisions across AWS, GCP, and Azure.'
  },
];

const NODE_MAP = Object.fromEntries(SKILL_NODES.map(n => [n.id, n]));

const STATUS_COLORS = {
  mastered: '#10b981',
  'in-progress': '#6366f1',
  locked: '#334155',
};

const STATUS_EMISSIVE = {
  mastered: '#064e3b',
  'in-progress': '#1e1b4b',
  locked: '#0f172a',
};

// ─── 3D Node ─────────────────────────────────────────────────────────────────

function SkillNode3D({ node, isSelected, onClick }) {
  const meshRef = useRef();
  const ringRef = useRef();
  const [hovered, setHovered] = useState(false);

  const color = STATUS_COLORS[node.status];
  const emissive = STATUS_EMISSIVE[node.status];

  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;

    // Idle float
    groupRef.current.position.y = node.position[1] + Math.sin(t * 0.8 + node.position[0]) * 0.12;

    // Hover / selected scale
    const targetScale = isSelected ? 1.35 : hovered ? 1.15 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    // Ring spin for selected
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.5;
      ringRef.current.rotation.x = Math.sin(t * 0.5) * 0.3;
      ringRef.current.visible = isSelected || hovered;
    }
  });

  return (
    <group ref={groupRef} position={node.position}>
      {/* Glow point light */}
      {node.status !== 'locked' && (
        <pointLight color={node.glowColor} intensity={isSelected ? 2.5 : 0.8} distance={3} />
      )}

      {/* Outer ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.04, 8, 48]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Main sphere */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick(node); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
        castShadow
      >
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isSelected ? 0.8 : 0.3}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* Inner core glow */}
      <mesh>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial
          color={node.status === 'locked' ? '#1e293b' : node.glowColor}
          emissive={node.status === 'locked' ? '#000' : node.glowColor}
          emissiveIntensity={isSelected ? 2 : 0.6}
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* HTML Label overlay — no font loading needed */}
      <Html
        position={[0, -0.9, 0]}
        center
        distanceFactor={10}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={
            {
              fontSize: '11px',
              fontWeight: 900,
              letterSpacing: '0.04em',
              color: node.status === 'locked' ? '#475569' : '#e2e8f0',
              textShadow: node.status !== 'locked' ? `0 0 8px ${node.glowColor}` : 'none',
              fontFamily: 'system-ui, sans-serif',
              marginBottom: '2px',
            }
          }>
            {node.title}
          </div>
          <div style={{
            fontSize: '8px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: node.status === 'locked' ? '#334155' : node.glowColor,
            fontFamily: 'system-ui, sans-serif',
            marginBottom: '4px',
          }}>
            {node.category.toUpperCase()}
          </div>
          {node.status !== 'locked' && (
            <div style={{ display: 'flex', gap: '3px', justifyContent: 'center' }}>
              {[...Array(node.maxLevel)].map((_, i) => (
                <div key={i} style={{
                  width: '5px', height: '5px', borderRadius: '50%',
                  background: i < node.level ? node.glowColor : '#1e293b',
                  boxShadow: i < node.level ? `0 0 4px ${node.glowColor}` : 'none',
                }} />
              ))}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

// ─── Animated Edge ────────────────────────────────────────────────────────────

function SkillEdge({ from, to, unlocked }) {
  const fromNode = NODE_MAP[from];
  const toNode = NODE_MAP[to];
  if (!fromNode || !toNode) return null;

  const points = useMemo(() => {
    const start = new THREE.Vector3(...fromNode.position);
    const end = new THREE.Vector3(...toNode.position);
    const mid = start.clone().lerp(end, 0.5);
    mid.x += (Math.random() - 0.5) * 0.5;
    // Smooth bezier-like with 10 points
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return curve.getPoints(20);
  }, [from, to]);

  return (
    <Line
      points={points}
      color={unlocked ? '#6366f1' : '#1e293b'}
      lineWidth={unlocked ? 1.5 : 0.8}
      transparent
      opacity={unlocked ? 0.7 : 0.25}
      dashed={!unlocked}
      dashSize={0.15}
      gapSize={0.1}
    />
  );
}

// ─── Particle Field ───────────────────────────────────────────────────────────

function FloatingParticles() {
  const ref = useRef();
  const count = 80;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#6366f1" size={0.06} transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

function Scene({ selected, onSelect }) {
  return (
    <>
      <SceneBackground />

      {/* Lighting rig */}
      <ambientLight intensity={0.2} color="#4c1d95" />
      <directionalLight position={[5, 12, 5]} intensity={0.7} color="#c4b5fd" />
      <pointLight position={[-5, 6, -4]} color="#7c3aed" intensity={1.2} distance={20} />
      <pointLight position={[5, -3, 4]}  color="#10b981" intensity={0.5} distance={15} />
      <pointLight position={[0, 8, 0]}   color="#6366f1" intensity={0.6} distance={18} />

      {/* Rich star field */}
      <Stars radius={70} depth={40} count={2500} factor={3} saturation={0.15} fade speed={0.4} />

      {/* Nebula particles */}
      <FloatingParticles />

      {/* Edges */}
      {SKILL_NODES.map(node =>
        node.children.map(childId => {
          const unlocked = node.status !== 'locked';
          return (
            <SkillEdge
              key={`${node.id}-${childId}`}
              from={node.id}
              to={childId}
              unlocked={unlocked}
            />
          );
        })
      )}

      {/* Nodes */}
      {SKILL_NODES.map(node => (
        <SkillNode3D
          key={node.id}
          node={node}
          isSelected={selected?.id === node.id}
          onClick={onSelect}
        />
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={8}
        maxDistance={22}
        autoRotate
        autoRotateSpeed={0.45}
        enableDamping
        dampingFactor={0.07}
      />
    </>
  );
}

// ─── Info Panel ───────────────────────────────────────────────────────────────

function InfoPanel({ selected }) {
  const Icon = selected?.icon;
  const statusLabel = {
    mastered: { label: 'Mastered', cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
    'in-progress': { label: 'In Progress', cls: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
    locked: { label: 'Locked', cls: 'text-slate-500 bg-slate-700/30 border-slate-600/30' },
  };

  return (
    <AnimatePresence mode="wait">
      {selected && (
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 30 }}
          transition={{ duration: 0.25 }}
          className="h-full rounded-3xl p-6 flex flex-col shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #1a0a2e 0%, #130d30 100%)', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          {/* Header */}
          <div className="flex items-center gap-4 mb-5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${STATUS_COLORS[selected.status]}22`, border: `1.5px solid ${STATUS_COLORS[selected.status]}55` }}
            >
              {Icon && <Icon size={26} style={{ color: STATUS_COLORS[selected.status] }} />}
            </div>
            <div>
              <h4 className="text-lg font-black text-white leading-tight">{selected.title}</h4>
              <span
                className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border ${statusLabel[selected.status].cls}`}
              >
                {statusLabel[selected.status].label}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-400 leading-relaxed mb-5">{selected.description}</p>

          {/* Progress */}
          <div className="mb-5">
            <div className="flex justify-between text-xs font-black uppercase mb-2">
              <span className="text-slate-500">Node Progress</span>
              <span style={{ color: STATUS_COLORS[selected.status] }}>
                {Math.round((selected.level / selected.maxLevel) * 100)}%
              </span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(selected.level / selected.maxLevel) * 100}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${STATUS_COLORS[selected.status]}, ${selected.glowColor})` }}
              />
            </div>
            <div className="flex gap-1.5 mt-3 justify-center">
              {[...Array(selected.maxLevel)].map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-all"
                  style={{
                    background: i < selected.level ? selected.glowColor : '#1e293b',
                    boxShadow: i < selected.level ? `0 0 6px ${selected.glowColor}` : 'none'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-5">
            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
              Requirements to Level Up
            </h5>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 size={12} className="text-emerald-500 flex-shrink-0" />
                <span className="text-slate-300 font-medium">Reach 85 Performance Score</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full bg-slate-700 flex-shrink-0" />
                <span className="text-slate-500 font-medium">Solve 5 Advanced problems</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full bg-slate-700 flex-shrink-0" />
                <span className="text-slate-500 font-medium">Complete weekly challenge streak</span>
              </div>
            </div>
          </div>

          {/* Unlocks */}
          {selected.children.length > 0 && (
            <div className="mb-5">
              <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Unlocks</h5>
              <div className="flex flex-wrap gap-2">
                {selected.children.map(cid => (
                  <span key={cid} className="text-xs px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold">
                    {NODE_MAP[cid]?.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="mt-auto">
            <button
              disabled={selected.status === 'locked'}
              className="w-full py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: selected.status !== 'locked'
                  ? `linear-gradient(135deg, ${STATUS_COLORS[selected.status]}, ${selected.glowColor})`
                  : '#1e293b',
                color: '#fff',
                boxShadow: selected.status !== 'locked' ? `0 8px 24px ${STATUS_COLORS[selected.status]}44` : 'none'
              }}
            >
              {selected.status === 'locked' ? <Lock size={14} /> : <Zap size={14} />}
              {selected.status === 'locked' ? 'Node Locked' : 'Level Up Node'}
              {selected.status !== 'locked' && (
                <span className="bg-white/20 px-2 py-0.5 rounded-lg text-[10px]">2 SP</span>
              )}
            </button>
            <p className="text-[10px] text-center text-slate-600 mt-3 font-bold uppercase tracking-widest">
              {selected.status === 'mastered' ? '✓ Fully Mastered' : 'Earn SP by solving challenges'}
            </p>
          </div>
        </motion.div>
      )}
      {!selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="h-full bg-slate-900/60 rounded-3xl border border-slate-800 flex flex-col items-center justify-center gap-4 p-8 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <GitBranch size={28} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-white font-black text-lg">Select a Skill Node</p>
            <p className="text-slate-500 text-sm mt-1">Click any node in the 3D tree to view details</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

const SkillTree = () => {
  const [selected, setSelected] = useState(SKILL_NODES[1]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center">
            <Rocket className="text-white" size={20} />
          </div>
          <div>
            <h3 className="font-black text-slate-800 dark:text-white">3D Expertise Skill Tree</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Drag to orbit · Scroll to zoom · Click nodes to explore</p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          {/* Legend */}
          {[
            { color: '#10b981', label: 'Mastered' },
            { color: '#6366f1', label: 'In Progress' },
            { color: '#334155', label: 'Locked' },
          ].map(({ color, label }) => (
            <div key={label} className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
              {label}
            </div>
          ))}
          <div className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 text-xs font-black text-indigo-700 dark:text-indigo-400 flex items-center gap-2 ml-2">
            <Star size={12} className="fill-current" />
            14 SP
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        {/* 3D Canvas */}
        <div
          className="rounded-3xl overflow-hidden"
          style={{
            height: 520,
            background: 'linear-gradient(135deg, #0d0a1f 0%, #130d30 50%, #0a0d24 100%)',
            border: '1px solid rgba(99,102,241,0.25)',
            boxShadow: '0 0 40px rgba(99,102,241,0.08) inset',
          }}
        >
          <Canvas
            camera={{ position: [0, 1, 14], fov: 55 }}
            shadows
            gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
          >
            <Suspense fallback={null}>
              <Scene selected={selected} onSelect={setSelected} />
            </Suspense>
          </Canvas>
        </div>

        {/* Info Panel */}
        <div style={{ minHeight: 520 }}>
          <InfoPanel selected={selected} />
        </div>
      </div>
    </div>
  );
};

export default SkillTree;
