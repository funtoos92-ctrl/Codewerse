import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Shuffle, Info, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ALGORITHMS = [
  { id: 'bubble', label: 'Bubble Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', desc: 'Repeatedly swaps adjacent elements that are in the wrong order.' },
  { id: 'selection', label: 'Selection Sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', desc: 'Finds the minimum element and places it at the beginning each pass.' },
  { id: 'insertion', label: 'Insertion Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', desc: 'Builds sorted array one element at a time by inserting into the right position.' },
  { id: 'merge', label: 'Merge Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', desc: 'Divides array in half, recursively sorts each half, then merges them.' },
  { id: 'quick', label: 'Quick Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', desc: 'Picks a pivot and partitions array into elements less/greater than pivot.' },
];

function generateArray(size = 45) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 270) + 20);
}

function collectBubble(arr) {
  const a = [...arr]; const n = a.length; const frames = []; const sorted = new Set();
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      frames.push({ arr: [...a], hi: [j, j+1], sorted: [...sorted] });
      if (a[j] > a[j+1]) { [a[j],a[j+1]]=[a[j+1],a[j]]; frames.push({ arr:[...a], swap:[j,j+1], sorted:[...sorted] }); }
    }
    sorted.add(n-i-1);
  }
  frames.push({ arr:[...a], sorted:Array.from({length:n},(_,i)=>i) });
  return frames;
}

function collectSelection(arr) {
  const a=[...arr]; const n=a.length; const frames=[]; const sorted=new Set();
  for (let i=0;i<n-1;i++) {
    let m=i;
    for (let j=i+1;j<n;j++) { frames.push({arr:[...a],hi:[m,j],pivot:i,sorted:[...sorted]}); if(a[j]<a[m])m=j; }
    if(m!==i){[a[i],a[m]]=[a[m],a[i]]; frames.push({arr:[...a],swap:[i,m],sorted:[...sorted]});}
    sorted.add(i);
  }
  frames.push({arr:[...a],sorted:Array.from({length:n},(_,i)=>i)});
  return frames;
}

function collectInsertion(arr) {
  const a=[...arr]; const n=a.length; const frames=[]; const sorted=new Set([0]);
  for(let i=1;i<n;i++){
    let j=i;
    while(j>0){
      frames.push({arr:[...a],hi:[j-1,j],sorted:[...sorted]});
      if(a[j-1]>a[j]){[a[j-1],a[j]]=[a[j],a[j-1]]; frames.push({arr:[...a],swap:[j-1,j],sorted:[...sorted]}); j--;}
      else break;
    }
    sorted.add(i);
  }
  frames.push({arr:[...a],sorted:Array.from({length:n},(_,i)=>i)});
  return frames;
}

function collectMerge(arr) {
  const a=[...arr]; const frames=[];
  function merge(l,m,r){
    const L=a.slice(l,m+1),R=a.slice(m+1,r+1); let i=0,j=0,k=l;
    while(i<L.length&&j<R.length){
      frames.push({arr:[...a],hi:[l+i,m+1+j],sorted:[]});
      if(L[i]<=R[j])a[k++]=L[i++]; else a[k++]=R[j++];
      frames.push({arr:[...a],swap:[k-1,k-1],sorted:[]});
    }
    while(i<L.length)a[k++]=L[i++];
    while(j<R.length)a[k++]=R[j++];
  }
  function sort(l,r){if(l<r){const m=Math.floor((l+r)/2);sort(l,m);sort(m+1,r);merge(l,m,r);}}
  sort(0,a.length-1);
  frames.push({arr:[...a],sorted:Array.from({length:a.length},(_,i)=>i)});
  return frames;
}

function collectQuick(arr) {
  const a=[...arr]; const frames=[]; const sorted=new Set();
  function partition(lo,hi){
    const pv=a[hi]; let i=lo-1;
    for(let j=lo;j<hi;j++){
      frames.push({arr:[...a],hi:[j,hi],pivot:hi,sorted:[...sorted]});
      if(a[j]<=pv){i++;[a[i],a[j]]=[a[j],a[i]];frames.push({arr:[...a],swap:[i,j],pivot:hi,sorted:[...sorted]});}
    }
    [a[i+1],a[hi]]=[a[hi],a[i+1]]; frames.push({arr:[...a],swap:[i+1,hi],sorted:[...sorted]}); return i+1;
  }
  function sort(lo,hi){if(lo<hi){const p=partition(lo,hi);sorted.add(p);sort(lo,p-1);sort(p+1,hi);}}
  sort(0,a.length-1);
  frames.push({arr:[...a],sorted:Array.from({length:a.length},(_,i)=>i)});
  return frames;
}

const GRAPH_NODES=[{id:0,x:50,y:50,l:'A'},{id:1,x:200,y:50,l:'B'},{id:2,x:350,y:50,l:'C'},{id:3,x:125,y:180,l:'D'},{id:4,x:275,y:180,l:'E'},{id:5,x:50,y:310,l:'F'},{id:6,x:200,y:310,l:'G'},{id:7,x:350,y:310,l:'H'}];
const GRAPH_EDGES=[[0,1],[0,3],[1,2],[1,4],[2,4],[3,5],[3,6],[4,6],[4,7],[6,7]];

const AlgorithmVisualizer = () => {
  const [mode,setMode]=useState('sort');
  const [algoId,setAlgoId]=useState('bubble');
  const [frames,setFrames]=useState([]);
  const [fIdx,setFIdx]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(50);
  const [showInfo,setShowInfo]=useState(false);
  const timerRef=useRef(null);
  const [visited,setVisited]=useState([]);
  const [queue,setQueue]=useState([]);
  const [graphDone,setGraphDone]=useState(false);
  const graphTimerRef=useRef(null);
  const algo=ALGORITHMS.find(a=>a.id===algoId);

  const reset=useCallback(()=>{
    clearTimeout(timerRef.current); setPlaying(false); setFIdx(0);
    const arr=generateArray();
    const map={bubble:collectBubble,selection:collectSelection,insertion:collectInsertion,merge:collectMerge,quick:collectQuick};
    setFrames(map[algoId](arr));
  },[algoId]);

  useEffect(()=>{reset();},[algoId]);

  const done=fIdx>=frames.length-1;
  const frame=frames[fIdx]||{arr:generateArray(),hi:[],swap:[],sorted:[],pivot:-1};

  useEffect(()=>{
    if(playing&&!done){timerRef.current=setTimeout(()=>setFIdx(i=>i+1),Math.max(10,200-speed*1.9));}
    else if(done)setPlaying(false);
    return()=>clearTimeout(timerRef.current);
  },[playing,fIdx,done,speed]);

  const getColor=(i)=>{
    if(frame.sorted?.includes(i))return'bg-emerald-400';
    if(frame.swap?.includes(i))return'bg-red-400';
    if(frame.hi?.includes(i))return'bg-amber-400';
    if(frame.pivot===i)return'bg-purple-400';
    return'bg-indigo-400 dark:bg-indigo-500';
  };

  const resetGraph=()=>{clearTimeout(graphTimerRef.current);setVisited([]);setQueue([]);setGraphDone(false);};
  const adj=Array.from({length:GRAPH_NODES.length},()=>[]);
  GRAPH_EDGES.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});

  const runBFS=()=>{
    resetGraph();
    const vis=[],q=[0],seen=new Set([0]);
    const step=()=>{
      if(!q.length){setGraphDone(true);return;}
      const node=q.shift();vis.push(node);setVisited([...vis]);setQueue([...q]);
      adj[node].forEach(n=>{if(!seen.has(n)){seen.add(n);q.push(n);}});
      graphTimerRef.current=setTimeout(step,600);
    };
    graphTimerRef.current=setTimeout(step,300);
  };
  const runDFS=()=>{
    resetGraph();
    const vis=[],seen=new Set();let delay=0;
    const dfs=(node)=>{
      if(seen.has(node))return;seen.add(node);delay+=600;
      setTimeout(()=>{vis.push(node);setVisited([...vis]);if(vis.length===GRAPH_NODES.length)setGraphDone(true);},delay);
      adj[node].forEach(n=>dfs(n));
    };
    dfs(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Algorithm Visualizer</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Watch algorithms execute step-by-step. Build deep intuition.</p>
        </div>
        <div className="flex gap-2">
          {[['sort','📊 Sorting'],['graph','🕸️ Graph']].map(([m,l])=>(
            <button key={m} onClick={()=>setMode(m)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${mode===m?'bg-indigo-600 text-white shadow-lg':'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700'}`}>{l}</button>
          ))}
        </div>
      </div>

      {mode==='sort'&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 pt-5 pb-4 flex flex-wrap items-center gap-3 border-b border-gray-100 dark:border-slate-700">
            <select value={algoId} onChange={e=>setAlgoId(e.target.value)} className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 dark:text-slate-200">
              {ALGORITHMS.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
            <button onClick={reset} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 transition-colors"><Shuffle className="w-4 h-4"/>New Array</button>
            <button onClick={()=>setPlaying(p=>!p)} disabled={done} className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all ${done?'opacity-40 cursor-not-allowed':''}${playing?' bg-amber-500 text-white':' bg-indigo-600 text-white hover:bg-indigo-700'}`}>
              {playing?<><Pause className="w-4 h-4"/>Pause</>:<><Play className="w-4 h-4"/>Play</>}
            </button>
            <button onClick={()=>setFIdx(i=>Math.min(i+1,frames.length-1))} disabled={done||playing} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 disabled:opacity-40"><SkipForward className="w-4 h-4"/>Step</button>
            <button onClick={reset} className="px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 transition-colors"><RotateCcw className="w-4 h-4 text-gray-500"/></button>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-gray-500">Speed</span>
              <input type="range" min="1" max="100" value={speed} onChange={e=>setSpeed(+e.target.value)} className="w-24 accent-indigo-600"/>
              <span className="text-xs font-bold text-indigo-600">{speed}%</span>
            </div>
            <button onClick={()=>setShowInfo(s=>!s)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700"><Info className="w-4 h-4 text-gray-400"/></button>
          </div>
          <AnimatePresence>
            {showInfo&&(<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-b border-gray-100 dark:border-slate-700">
              <div className="px-6 py-4 bg-indigo-50 dark:bg-indigo-900/20">
                <p className="text-sm text-indigo-800 dark:text-indigo-300 mb-3">{algo?.desc}</p>
                <div className="flex gap-6 flex-wrap">
                  {[['Best',algo?.best],['Average',algo?.avg],['Worst',algo?.worst],['Space',algo?.space]].map(([k,v])=>(
                    <div key={k}><div className="text-[10px] text-gray-400 uppercase tracking-widest">{k}</div><div className="text-sm font-black text-indigo-700 dark:text-indigo-300 font-mono">{v}</div></div>
                  ))}
                </div>
              </div>
            </motion.div>)}
          </AnimatePresence>
          <div className="px-6 pt-3 flex gap-4 flex-wrap text-xs">
            {[['bg-indigo-400','Default'],['bg-amber-400','Comparing'],['bg-red-400','Swapping'],['bg-emerald-400','Sorted'],['bg-purple-400','Pivot']].map(([c,l])=>(
              <div key={l} className="flex items-center gap-1.5"><div className={`w-3 h-3 rounded-sm ${c}`}/><span className="text-gray-500 dark:text-slate-400">{l}</span></div>
            ))}
            <span className="ml-auto text-gray-400">Step {fIdx}/{frames.length-1}</span>
            {done&&<span className="font-bold text-emerald-600 dark:text-emerald-400">✓ Sorted!</span>}
          </div>
          <div className="px-6 pb-6 pt-2">
            <div className="h-72 flex items-end gap-0.5">
              {(frame.arr||[]).map((v,i)=>(<div key={i} style={{height:`${(v/300)*100}%`,flex:1}} className={`rounded-t-sm transition-all duration-75 ${getColor(i)}`}/>))}
            </div>
          </div>
        </div>
      )}

      {mode==='graph'&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button onClick={runBFS} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 flex items-center gap-1.5"><Play className="w-4 h-4"/>Run BFS</button>
            <button onClick={runDFS} className="px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 flex items-center gap-1.5"><Play className="w-4 h-4"/>Run DFS</button>
            <button onClick={resetGraph} className="px-3 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 transition-colors"><RotateCcw className="w-4 h-4 text-gray-500"/></button>
            {graphDone&&<span className="text-xs font-bold text-emerald-600">✓ Complete!</span>}
          </div>
          <div className="bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-700">
            <svg viewBox="0 0 420 380" className="w-full max-w-lg mx-auto block">
              {GRAPH_EDGES.map(([a,b],i)=>{const na=GRAPH_NODES[a],nb=GRAPH_NODES[b];return(<line key={i} x1={na.x+25} y1={na.y+25} x2={nb.x+25} y2={nb.y+25} stroke="#94a3b8" strokeWidth="2"/>);})}
              {GRAPH_NODES.map(node=>{
                const isV=visited.includes(node.id),isQ=queue.includes(node.id);
                const fill=isV?'#10b981':isQ?'#f59e0b':'#6366f1';
                return(<g key={node.id}><circle cx={node.x+25} cy={node.y+25} r="22" fill={fill} style={{transition:'fill 0.4s'}}/><text x={node.x+25} y={node.y+31} textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{node.l}</text></g>);
              })}
            </svg>
          </div>
          {visited.length>0&&<div className="mt-4 text-sm text-gray-600 dark:text-slate-300"><span className="font-semibold">Order: </span>{visited.map(i=>GRAPH_NODES[i].l).join(' → ')}</div>}
        </div>
      )}
    </div>
  );
};
export default AlgorithmVisualizer;
