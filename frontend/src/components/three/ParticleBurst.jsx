import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Burst({ onDone }) {
  const ref = useRef();
  const count = 120;
  const startTime = useRef(null);
  const duration = 2.2;

  const { positions, velocities, colors } = useMemo(() => {
    const positions  = new Float32Array(count * 3);
    const velocities = [];
    const colorsArr  = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#6366f1'),
      new THREE.Color('#a78bfa'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#10b981'),
      new THREE.Color('#fbbf24'),
      new THREE.Color('#f472b6'),
    ];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0; positions[i * 3 + 1] = 0; positions[i * 3 + 2] = 0;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const speed = 1.5 + Math.random() * 3;
      velocities.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed,
      ));
      const c = palette[Math.floor(Math.random() * palette.length)];
      colorsArr[i * 3] = c.r; colorsArr[i * 3 + 1] = c.g; colorsArr[i * 3 + 2] = c.b;
    }
    return { positions, velocities, colors: colorsArr };
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (!startTime.current) startTime.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - startTime.current;
    const t = Math.min(elapsed / duration, 1);

    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const v = velocities[i];
      pos[i * 3]     = v.x * elapsed * (1 - t * 0.5);
      pos[i * 3 + 1] = v.y * elapsed * (1 - t * 0.5) - 2 * elapsed * elapsed; // gravity
      pos[i * 3 + 2] = v.z * elapsed * (1 - t * 0.5);
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.material.opacity = 1 - t;

    if (t >= 1 && onDone) onDone();
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.18} vertexColors transparent opacity={1} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function ParticleBurst({ active, onComplete }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (active) {
      setShow(true);
    }
  }, [active]);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas camera={{ position: [0, 0, 8], fov: 60 }} gl={{ alpha: true }}>
          <ambientLight intensity={1} />
          <Burst onDone={() => { setShow(false); onComplete && onComplete(); }} />
        </Canvas>
      </div>
    </div>
  );
}
