import React, { useRef, useState, useEffect } from 'react';
import { Pen, Square, Circle, Minus, Eraser, Trash2, Download, Users, Palette, Undo, Redo } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#1e293b', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#ffffff'];
const TOOLS = [
  { id: 'pen', icon: Pen, label: 'Pen' },
  { id: 'line', icon: Minus, label: 'Line' },
  { id: 'rect', icon: Square, label: 'Rectangle' },
  { id: 'circle', icon: Circle, label: 'Circle' },
  { id: 'eraser', icon: Eraser, label: 'Eraser' },
];

const WhiteboardMode = () => {
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#1e293b');
  const [size, setSize] = useState(3);
  const [drawing, setDrawing] = useState(false);
  const [start, setStart] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveHistory();
  }, []);

  const getCtx = () => canvasRef.current?.getContext('2d');

  const saveHistory = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    const data = canvas.toDataURL();
    setHistory(h => [...h.slice(0, historyStep + 1), data]);
    setHistoryStep(s => s + 1);
  };

  const undo = () => {
    if (historyStep <= 0) return;
    const newStep = historyStep - 1; setHistoryStep(newStep);
    const img = new Image();
    img.src = history[newStep];
    img.onload = () => { const ctx = getCtx(); if (ctx) ctx.drawImage(img, 0, 0); };
  };

  const redo = () => {
    if (historyStep >= history.length - 1) return;
    const newStep = historyStep + 1; setHistoryStep(newStep);
    const img = new Image();
    img.src = history[newStep];
    img.onload = () => { const ctx = getCtx(); if (ctx) ctx.drawImage(img, 0, 0); };
  };

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches?.[0];
    return { x: (touch?.clientX ?? e.clientX) - rect.left, y: (touch?.clientY ?? e.clientY) - rect.top };
  };

  const onMouseDown = (e) => {
    const pos = getPos(e); setDrawing(true); setStart(pos);
    const ctx = getCtx(); if (!ctx) return;
    setSnapshot(ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height));
    if (tool === 'pen' || tool === 'eraser') { ctx.beginPath(); ctx.moveTo(pos.x, pos.y); }
  };

  const onMouseMove = (e) => {
    if (!drawing) return;
    const pos = getPos(e); const ctx = getCtx(); if (!ctx) return;
    ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tool === 'eraser') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = size * 5; ctx.lineTo(pos.x, pos.y); ctx.stroke(); return; }
    ctx.strokeStyle = color; ctx.fillStyle = color;
    if (tool === 'pen') { ctx.lineTo(pos.x, pos.y); ctx.stroke(); return; }
    if (snapshot) ctx.putImageData(snapshot, 0, 0);
    if (tool === 'line') { ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(pos.x, pos.y); ctx.stroke(); }
    else if (tool === 'rect') { ctx.strokeRect(start.x, start.y, pos.x - start.x, pos.y - start.y); }
    else if (tool === 'circle') {
      const r = Math.sqrt(Math.pow(pos.x - start.x, 2) + Math.pow(pos.y - start.y, 2));
      ctx.beginPath(); ctx.arc(start.x, start.y, r, 0, 2 * Math.PI); ctx.stroke();
    }
  };

  const onMouseUp = () => { if (drawing) { setDrawing(false); saveHistory(); } };

  const clearCanvas = () => {
    const ctx = getCtx(); const canvas = canvasRef.current; if (!ctx || !canvas) return;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); saveHistory();
  };

  const exportPNG = () => {
    const link = document.createElement('a'); link.download = 'whiteboard.png';
    link.href = canvasRef.current.toDataURL(); link.click();
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-slate-900">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 shadow-sm flex-wrap">
        <button onClick={() => navigate('/dashboard')} className="text-sm font-bold text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 mr-2">← Dashboard</button>
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-700 rounded-xl p-1">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => setTool(t.id)} title={t.label}
              className={`p-2 rounded-lg transition-all ${tool === t.id ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-800 dark:hover:text-slate-200'}`}>
              <t.icon className="w-4 h-4"/>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-indigo-500 scale-110' : 'border-transparent'}`}
              style={{ background: c, boxShadow: c === '#ffffff' ? '0 0 0 1px #e2e8f0' : '' }}/>
          ))}
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-6 h-6 rounded-full cursor-pointer border-0 bg-transparent ml-1" title="Custom color"/>
        </div>
        <div className="flex items-center gap-2">
          <Pen className="w-4 h-4 text-gray-400"/>
          <input type="range" min="1" max="20" value={size} onChange={e => setSize(+e.target.value)} className="w-20 accent-indigo-600"/>
          <span className="text-xs text-gray-400 w-5">{size}</span>
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <button onClick={undo} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500" title="Undo"><Undo className="w-4 h-4"/></button>
          <button onClick={redo} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500" title="Redo"><Redo className="w-4 h-4"/></button>
          <button onClick={clearCanvas} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400" title="Clear"><Trash2 className="w-4 h-4"/></button>
          <button onClick={exportPNG} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">
            <Download className="w-4 h-4"/>Export PNG
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-hidden relative" style={{ cursor: tool === 'eraser' ? 'cell' : 'crosshair' }}>
        <canvas ref={canvasRef} className="w-full h-full bg-white dark:bg-white"
          onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
          onTouchStart={onMouseDown} onTouchMove={onMouseMove} onTouchEnd={onMouseUp}/>
      </div>

      {/* Status bar */}
      <div className="px-4 py-2 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex items-center gap-4 text-xs text-gray-400">
        <span>Tool: <span className="font-bold capitalize text-gray-600 dark:text-slate-300">{tool}</span></span>
        <span>Size: <span className="font-bold text-gray-600 dark:text-slate-300">{size}px</span></span>
        <span className="flex items-center gap-1">Color: <span className="inline-block w-3 h-3 rounded-full border border-gray-300 ml-1" style={{ background: color }}/></span>
        <span className="ml-auto">Click anywhere on canvas to draw</span>
      </div>
    </div>
  );
};
export default WhiteboardMode;
