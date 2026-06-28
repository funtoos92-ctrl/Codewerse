import React, { useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────────────────────
   Nebula Dev — Floating Code & Math Snippets
   Fixed overlay, floats upward on every page
───────────────────────────────────────────────────────────── */
const SNIPPETS = [
  // Algorithms & Complexity
  'O(n log n)',  'O(n²)',  'T(n) = 2T(n/2) + Θ(n)',  'Ω(log n)',
  'while (lo <= hi)',  'mid = (lo+hi) >> 1',
  'dp[i][j] = dp[i-1][j] + dp[i][j-1]',
  'graph[u].push(v)',  'dist[v] = dist[u] + w',
  'visited.add(node)',  'stack.push(curr)',  'queue.dequeue()',
  'pivot = arr[hi]',  'swap(arr, i, j)',
  'memo[n] = fib(n-1) + fib(n-2)',
  'parent[find(x)] = find(y)',
  // Math
  '∑ᵢ₌₁ⁿ i = n(n+1)/2',  'e^(iπ) + 1 = 0',
  '∇²φ = ρ/ε₀',  'Ax = λx',  '||v|| = √(x²+y²)',
  'det(A) ≠ 0',  'σ² = E[(X−μ)²]',  'log₂(n) < n',
  'P(A|B) = P(B|A)·P(A)/P(B)',
  '∂L/∂w = -2Xᵀ(y - Xw)',  'cos²θ + sin²θ = 1',
  'x = (-b ± √Δ) / 2a',
  // Code patterns
  'const [s, setS] = useState()',  'async function fetch(url)',
  'await Promise.all(tasks)',  'try { } catch (e) { }',
  'useEffect(() => { }, [])',  'map().filter().reduce()',
  'arr.sort((a,b) => a-b)',  '.then(r => r.json())',
  'import { useRef } from "react"',  'export default function App()',
  '#include <bits/stdc++.h>',  'vector<int> dp(n+1, 0);',
  'SELECT * FROM users WHERE id=?',
  'git commit -m "feat: add"',  'docker build -t app .',
  // Bit tricks & patterns
  'n & (n-1) === 0',  'x ^ x === 0',  '~i | 0',
  'a, b = b, a % b',
  // ML
  'loss = -y·log(ŷ)',  'relu(x) = max(0,x)',
  'softmax(xᵢ) = eˣⁱ/Σeˣʲ',  'accuracy = TP/(TP+FP)',
  // Nebula Dev brand tokens
  '#58A6FF',  'var(--nb-purple)',  'border-radius: 14px',
  'backdrop-filter: blur(16px)',  'box-shadow: var(--glow-blue)',
];

function seededRand(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

const COLORS_DARK  = ['#58A6FF','#BC8CFF','#3FB950','#39D353','#79C0FF','#FFA657'];
const COLORS_LIGHT = ['#4f46e5','#7c3aed','#0369a1','#6d28d9','#0284c7','#4338ca'];

const PARTICLE_COUNT = 50;
const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
  const rng = seededRand(i * 1337 + 42);
  return {
    id:      i,
    text:    SNIPPETS[Math.floor(rng() * SNIPPETS.length)],
    x:       rng() * 100,
    y:       rng() * 120 - 20,
    size:    10 + rng() * 5,
    opacity: 0.12 + rng() * 0.10,
    speed:   20 + rng() * 30,
    drift:   (rng() - 0.5) * 10,
    delay:  -rng() * 45,
    rotate:  (rng() - 0.5) * 18,
    colorIdx: Math.floor(rng() * 6),
  };
});

export default function FloatingCode({ theme = 'dark' }) {
  const colors = theme === 'dark' ? COLORS_DARK : COLORS_LIGHT;
  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: p.size,
            color: colors[p.colorIdx],
            opacity: p.opacity,
            fontFamily: "'JetBrains Mono','Fira Code',monospace",
            fontWeight: 500,
            whiteSpace: 'nowrap',
            userSelect: 'none',
            animation: `nbSnippetFloat ${p.speed}s linear ${p.delay}s infinite`,
            '--drift': `${p.drift}%`,
          }}
        >
          {p.text}
        </span>
      ))}
      <style>{`
        @keyframes nbSnippetFloat {
          0%   { transform: translateY(0) translateX(0);             opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 1; }
          100% { transform: translateY(-110vh) translateX(var(--drift)); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
