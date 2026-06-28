import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor, { DiffEditor } from '@monaco-editor/react';
import { submissionAPI } from '../services/api';
import confetti from 'canvas-confetti';
import {
  Play, Loader2, AlertCircle, CheckCircle,
  Sparkles, Columns, FileCode,
  ThumbsUp, Target, Zap, HelpCircle, X, BookOpen, Brain,
  MessageSquare, Copy, Check, Users, ShieldCheck, Share2, ExternalLink,
  Maximize2, Minimize2
} from 'lucide-react';
import CommunitySolutions from '../components/community/CommunitySolutions';
import PeerReviewPanel from '../components/community/PeerReviewPanel';
import { communityAPI } from '../services/api';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import _ from 'lodash';

const CodeEditor = () => {
  const [code, setCode] = useState('// Write your code here...\n\nfunction example() {\n  return "Hello, CodeMentor!";\n}');
  const [language, setLanguage] = useState('javascript');
  const [interviewMode, setInterviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // Phase 4: Diff View State
  const [showDiff, setShowDiff] = useState(false);
  const [rewrittenCode, setRewrittenCode] = useState(null); // lazy-fetched on demand
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState('');

  // Phase 4: Explain Concept State
  const [explanationMap, setExplanationMap] = useState({});
  const [requestingExplain, setRequestingExplain] = useState(null);

  // Interview Questions: track which question was just copied
  const [copiedIdx, setCopiedIdx] = useState(null);

  // Phase 6: Tab state
  const [activeRightTab, setActiveRightTab] = useState('results'); // 'results', 'community', 'review'
  const [isSharing, setIsSharing] = useState(false);
  const [shareData, setShareData] = useState({ title: '', explanation: '', visibility: 'public', pattern: 'optimized' });
  const [isExporting, setIsExporting] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const { theme } = useTheme();

  const handleCopyQuestion = (text, idx) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedIdx(null), 1800);
    });
  };

  /* ── Keyboard Shortcuts ── */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl + Enter to Evaluate
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleEvaluate();
      }
      // Ctrl + S to Save (simulate save for now)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        toast.success('Code saved locally');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [code, language, interviewMode]);

  /* ── Lazy Rewrite: fetch AI improved code only when user asks ── */
  const handleShowRewrite = async () => {
    // If already fetched, just toggle the diff view
    if (rewrittenCode !== null) {
      setShowDiff(true);
      return;
    }
    setRewriteLoading(true);
    setRewriteError('');
    try {
      const res = await submissionAPI.rewriteCode({ code, language });
      setRewrittenCode(res.rewrittenCode || code);
      setShowDiff(true);
    } catch (err) {
      setRewriteError('Failed to fetch rewritten code. Try again.');
    } finally {
      setRewriteLoading(false);
    }
  };


  // Phase 4: Monaco Editor Ref for Annotations
  const editorRef = useRef(null);
  const decorationsRef = useRef([]);

  const navigate = useNavigate();

  const languageOptions = [
    { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
    { value: 'typescript', label: 'TypeScript', monacoLang: 'typescript' },
    { value: 'python', label: 'Python', monacoLang: 'python' },
    { value: 'java', label: 'Java', monacoLang: 'java' },
    { value: 'cpp', label: 'C++', monacoLang: 'cpp' },
    { value: 'csharp', label: 'C#', monacoLang: 'csharp' },
    { value: 'go', label: 'Go', monacoLang: 'go' },
    { value: 'rust', label: 'Rust', monacoLang: 'rust' },
    { value: 'php', label: 'PHP', monacoLang: 'php' },
    { value: 'ruby', label: 'Ruby', monacoLang: 'ruby' },
    { value: 'swift', label: 'Swift', monacoLang: 'swift' },
    { value: 'kotlin', label: 'Kotlin', monacoLang: 'kotlin' },
    { value: 'sql', label: 'SQL', monacoLang: 'sql' },
    { value: 'r', label: 'R', monacoLang: 'r' },
    { value: 'perl', label: 'Perl', monacoLang: 'perl' },
    { value: 'haskell', label: 'Haskell', monacoLang: 'haskell' },
    { value: 'scala', label: 'Scala', monacoLang: 'scala' },
    { value: 'lua', label: 'Lua', monacoLang: 'lua' }
  ];

  /* ── 1. Monaco Editor Setup & Annotations ── */
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
  };

  useEffect(() => {
    if (editorRef.current && result?.aiEvaluation?.annotations) {
      const editor = editorRef.current;
      // Clear old decorations
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);

      // Create new decorations
      const newDecorations = (result.aiEvaluation.annotations || []).map(ann => {
        let colorClass = 'bg-blue-200';
        if (ann.severity === 'red') colorClass = 'bg-red-300';
        if (ann.severity === 'yellow') colorClass = 'bg-yellow-300';
        if (ann.severity === 'green') colorClass = 'bg-green-300';

        return {
          range: new monaco.Range(ann.line || 1, 1, ann.line || 1, 1),
          options: {
            isWholeLine: true,
            className: colorClass,
            glyphMarginClassName: colorClass,
            hoverMessage: { value: `**${(ann.severity || 'info').toUpperCase()} ISSUE:**\n\n${ann.message || ''}\n\n*Suggestion:* ${ann.suggestion || ''}` }
          }
        };
      });

      // Apply
      decorationsRef.current = editor.deltaDecorations([], newDecorations);
    }
  }, [result]);

  /* ── 2. Evaluation Logic ── */
  const handleEvaluate = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setLoading(true);
    setError('');
    setShowDiff(false);
    setRewrittenCode(null);   // reset so fresh rewrite is fetched for new code
    setRewriteError('');

    // Clear old result to re-trigger animations
    setResult(null);

    const evaluationPromise = submissionAPI.evaluateCode({
      code,
      language,
      interviewMode
    });

    toast.promise(evaluationPromise, {
      loading: 'Analyzing your code with AI...',
      success: 'Evaluation complete!',
      error: (err) => err.response?.data?.message || 'Failed to evaluate code'
    });

    try {
      const response = await evaluationPromise;
      const resultData = response.data;
      setResult(resultData);

      if (resultData?.aiEvaluation?.aiRewrittenCode) {
        setRewrittenCode(resultData.aiEvaluation.aiRewrittenCode);
      }

      if (resultData?.devScore?.overall >= 85) {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Technical error during evaluation');
    } finally {
      setLoading(false);
    }
  };

  /* ── 2.5 PDF Export Logic ── */
  const handleExportPDF = () => {
    if (!result) return;
    setIsExporting(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header
      doc.setFillColor(79, 70, 229); // Indigo-600
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('Code Evaluation Report', 20, 25);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated by CodeMentor AI • ${new Date().toLocaleDateString()}`, 20, 34);

      // DevScore Circle
      doc.setTextColor(79, 70, 229);
      doc.setFontSize(14);
      doc.text('Overall Performance', 20, 55);
      doc.setFontSize(40);
      doc.text(`${result.devScore.overall}/100`, 20, 75);

      // Technical Breakdown Table
      const breakdownData = Object.entries(result.devScore.breakdown).map(([k, v]) => [
        k.replace(/([A-Z])/g, ' $1').trim().toUpperCase(),
        `${v}/100`
      ]);

      doc.autoTable({
        startY: 90,
        head: [['Metric', 'Score']],
        body: breakdownData,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] },
        styles: { font: 'helvetica', fontSize: 10 }
      });

      // AI Analysis
      const finalY = (doc).lastAutoTable.cursor.y + 15;
      doc.setFont('helvetica', 'bold');
      doc.text('AI Feedback & Insights', 20, finalY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 51, 51);

      const feedback = result.aiEvaluation.feedbackSections;
      let y = finalY + 10;

      if (feedback.whatYouDidWell?.length) {
        doc.setFont('helvetica', 'bold');
        doc.text('Strengths:', 20, y);
        y += 7;
        doc.setFont('helvetica', 'normal');
        feedback.whatYouDidWell.forEach(item => {
          const splitText = doc.splitTextToSize(`• ${item}`, pageWidth - 40);
          doc.text(splitText, 25, y);
          y += (splitText.length * 5) + 2;
        });
      }

      if (y > 250) { doc.addPage(); y = 20; }

      doc.save(`Evaluation_${result.submissionId.slice(-6)}.pdf`);
      toast.success('Report downloaded successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareSolution = async () => {
    if (!result?.submissionId) return;
    setIsSharing(true);
    try {
      await toast.promise(
        communityAPI.shareSolution({
          submissionId: result.submissionId,
          title: shareData.title || `Solution for ${language}`,
          explanation: shareData.explanation,
          visibility: shareData.visibility,
          solutionPattern: shareData.pattern,
          tags: [language, result.devScore.overall > 80 ? 'top-tier' : 'working']
        }),
        {
          loading: 'Publishing to community...',
          success: 'Solution shared! Karma earned.',
          error: 'Could not share solution'
        }
      );
      setIsSharing(false);
      setActiveRightTab('community');
    } catch (err) {
      console.error('Share failed', err);
      setIsSharing(false);
    }
  };

  const handleGenerateShareLink = async () => {
    if (!result?.submissionId) return;
    try {
      const res = await submissionAPI.createShareLink(result.submissionId);
      const shareUrl = `${window.location.origin}/share/${res.shareHash}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Public link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to generate share link');
    }
  };

  /* ── 3. Explain Concept Logic ── */
  const handleExplain = async (conceptKey, conceptText, mode = 'beginner') => {
    // If already loaded for this mode, just re-open the panel
    if (explanationMap[conceptKey]?.mode === mode && explanationMap[conceptKey]?.text) {
      setExplanationMap(prev => ({
        ...prev,
        [conceptKey]: { ...prev[conceptKey], isOpen: true }
      }));
      return;
    }

    setRequestingExplain({ key: conceptKey, mode });

    try {
      // Create readable concept text
      const readableConcept = conceptKey.includes('time') ? `Time Complexity ${conceptText}` :
        conceptKey.includes('space') ? `Space Complexity ${conceptText}` : conceptText;

      const res = await submissionAPI.explainConcept({ concept: readableConcept, mode });

      setExplanationMap(prev => ({
        ...prev,
        [conceptKey]: { mode, text: res.explanation, isOpen: true }
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setRequestingExplain(null);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Average';
    if (score >= 40) return 'Below Average';
    return 'Needs Improvement';
  };

  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200'}`}>
      {/* ── Header ── */}
      <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border-b px-6 py-4 shadow-sm z-10 transition-all`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              Code Editor
            </h1>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className={`${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-100 border-slate-200 text-slate-700'} rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors`}
              disabled={loading}
            >
              {languageOptions.map(lang => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </select>

            <label className={`flex items-center gap-2 cursor-pointer ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'} px-3 py-1.5 rounded-lg border transition-colors`}>
              <input
                type="checkbox"
                checked={interviewMode}
                onChange={(e) => setInterviewMode(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                disabled={loading}
              />
              <span className="text-sm font-semibold">Interview Mode</span>
            </label>

            {/* Show Diff Button (Phase 4) */}
            {result?.aiEvaluation?.aiRewrittenCode && (
              <button
                onClick={() => setShowDiff(!showDiff)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-semibold transition-colors ${showDiff ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : theme === 'dark' ? 'bg-slate-700 text-slate-200 border-slate-600 hover:bg-slate-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              >
                {showDiff ? <FileCode size={16} /> : <Columns size={16} />}
                {showDiff ? "Hide Diff" : "Show AI Rewrite"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRightPanel(!showRightPanel)}
              className={`p-2 rounded-lg border transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
              title={showRightPanel ? "Hide Results (Enlarge Editor)" : "Show Results"}
            >
              {showRightPanel ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
            <ThemeToggle />
            <button onClick={() => navigate('/dashboard')} className={`font-medium px-4 py-2 rounded-lg border transition-colors ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`} disabled={loading}>
              Dashboard
            </button>
            <button
              onClick={handleEvaluate}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Evaluating...</>
              ) : (
                <><Play className="w-4 h-4 fill-current" /> Evaluate Code</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left: Editor Container */}
        <div className="flex-1 flex flex-col relative">
          {showDiff ? (
            <div className="flex-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* ── Diff Editor ── */}
              <DiffEditor
                height="100%"
                language={languageOptions.find(l => l.value === language)?.monacoLang}
                original={code}
                modified={rewrittenCode || ''}
                theme="vs-dark"
                options={{
                  renderSideBySide: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  padding: { top: 20 }
                }}
              />
              <button
                onClick={() => {
                  if (rewrittenCode) setCode(rewrittenCode);
                  setShowDiff(false);
                }}
                className="absolute bottom-6 right-6 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold shadow-xl flex items-center gap-2 z-10 transition-all hover:scale-105"
              >
                <Sparkles size={18} /> Apply All Fixes
              </button>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden">
              {/* ── Standard Editor ── */}
              <Editor
                height="100%"
                language={languageOptions.find(l => l.value === language)?.monacoLang}
                value={code}
                onChange={(value) => setCode(value || '')}
                onMount={handleEditorDidMount}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  padding: { top: 20 },
                  glyphMargin: true
                }}
              />
            </div>
          )}
        </div>

        {/* Right: Results Panel */}
        <div className={`w-[450px] ${theme === 'dark' ? 'bg-slate-800 border-slate-700 shadow-[-10px_0_30px_rgba(0,0,0,0.3)]' : 'bg-white border-slate-200 shadow-[-10px_0_20px_rgba(0,0,0,0.02)]'} border-l overflow-y-auto custom-scrollbar flex flex-col`}>
          <div className="p-6">
            {/* Tabs Navigation */}
            <div className={`flex ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'} p-1 rounded-xl mb-6`}>
              <button
                onClick={() => setActiveRightTab('results')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${activeRightTab === 'results' ? (theme === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500'}`}
              >
                <Target size={14} /> Results
              </button>
              <button
                onClick={() => setActiveRightTab('community')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${activeRightTab === 'community' ? (theme === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500'}`}
              >
                <Users size={14} /> Community
              </button>
              <button
                onClick={() => setActiveRightTab('review')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${activeRightTab === 'review' ? (theme === 'dark' ? 'bg-slate-700 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500'}`}
              >
                <ShieldCheck size={14} /> Peer Review
              </button>
            </div>

            {activeRightTab === 'results' && (
              <>
                <h2 className={`text-xl font-bold border-b pb-4 mb-6 flex justify-between items-center ${theme === 'dark' ? 'text-white border-slate-700' : 'text-slate-800 border-slate-100'}`}>
                  Evaluation Results
                  <div className="flex gap-2">
                    <button onClick={handleGenerateShareLink} title="Copy Public Share Link" className="p-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                      <ExternalLink size={16} />
                    </button>
                    <button onClick={handleExportPDF} title="Export as PDF" className="p-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                      <Share2 size={16} />
                    </button>
                    {result?.devScore?.overall !== undefined && <span className="text-xs bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold px-2 py-1 rounded-full uppercase tracking-wider">{result.devScore.overall}/100</span>}
                  </div>
                </h2>
              </>
            )}

            {activeRightTab === 'community' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <CommunitySolutions
                  challengeId={result?.challengeId || '65c12345678901234567890a'}
                  userScore={result?.devScore?.overall}
                />
              </div>
            )}

            {activeRightTab === 'review' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <PeerReviewPanel
                  submissionId={result?.submissionId}
                  code={code}
                />
              </div>
            )}

            {activeRightTab === 'results' && error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            )}

            {result ? (
              <div className="space-y-8 animate-in fade-in translate-y-2 duration-300">
                {/* Score Showcase */}
                <div className="text-center relative">
                  <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-indigo-900/20' : 'bg-indigo-50'} blur-3xl rounded-full opacity-50 z-0`}></div>
                  <div className={`relative inline-flex items-center justify-center w-36 h-36 rounded-full border-8 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} z-10 shadow-lg ${getScoreColor(result?.devScore?.overall || 0)}`}>
                    <div>
                      <div className="text-5xl font-black tabular-nums">{result?.devScore?.overall || 0}</div>
                      <div className="text-xs font-bold uppercase tracking-wider mt-1 opacity-80">DevScore</div>
                    </div>
                  </div>
                  <p className={`mt-4 text-base font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                    {getScoreLabel(result?.devScore?.overall || 0)} Performance
                  </p>
                </div>

                {/* Intelligent Feedback System */}
                {result?.aiEvaluation?.feedbackSections && (
                  <div className={`${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'} p-1 rounded-2xl border`}>

                    {/* What You Did Well */}
                    {result?.aiEvaluation?.feedbackSections?.whatYouDidWell?.length > 0 && (
                      <div className={`p-4 border-b ${theme === 'dark' ? 'border-white/5' : 'border-slate-200/50'}`}>
                        <h4 className="text-sm font-bold text-emerald-500 flex items-center gap-2 mb-2">
                          <ThumbsUp size={16} /> What You Did Well
                        </h4>
                        <ul className="space-y-2">
                          {(result.aiEvaluation.feedbackSections.whatYouDidWell || []).map((item, idx) => (
                            <li key={idx} className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} flex items-start gap-2`}>
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                              <span className="leading-snug">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* What Needs Work */}
                    {result?.aiEvaluation?.feedbackSections?.whatNeedsWork?.length > 0 && (
                      <div className={`p-4 border-b ${theme === 'dark' ? 'border-white/5' : 'border-slate-200/50'}`}>
                        <h4 className="text-sm font-bold text-red-400 flex items-center gap-2 mb-2">
                          <Target size={16} /> What Needs Work
                        </h4>
                        <ul className="space-y-2">
                          {(result.aiEvaluation.feedbackSections.whatNeedsWork || []).map((item, idx) => (
                            <li key={idx} className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} flex items-start gap-2`}>
                              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                              <span className="leading-snug">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Quick Wins */}
                    {result?.aiEvaluation?.feedbackSections?.quickWins?.length > 0 && (
                      <div className="p-4">
                        <h4 className="text-sm font-bold text-yellow-500 flex items-center gap-2 mb-2">
                          <Zap size={16} className="fill-yellow-500 text-yellow-600" /> Quick Wins
                        </h4>
                        <ul className="space-y-2">
                          {(result.aiEvaluation.feedbackSections.quickWins || []).map((item, idx) => (
                            <li key={idx} className={`text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} flex items-start gap-2`}>
                              <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 shrink-0" />
                              <span className="leading-snug">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  </div>
                )}

                {/* Technical Score Breakdown */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Technical Breakdown</h3>
                  <div className="space-y-3">
                    {(result?.devScore?.breakdown ? Object.entries(result.devScore.breakdown) : []).map(([key, value]) => (
                      <div key={key} className="bg-slate-50 p-3 rounded-xl">
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-semibold text-slate-700 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                          <span className={`font-bold ${value >= 80 ? 'text-emerald-600' : value >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {value}/100
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                          <div
                            className={`h-full transition-all duration-1000 ease-out rounded-full ${value >= 80 ? 'bg-emerald-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interview Questions — only shown when interviewMode is on */}
                {interviewMode && result?.aiEvaluation?.interviewQuestions?.length > 0 && (
                  <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center gap-2 px-5 py-3.5 border-b border-violet-200 bg-violet-100/60">
                      <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center shadow-sm">
                        <MessageSquare size={14} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-violet-900">Interview Questions</h3>
                        <p className="text-[10px] text-violet-600 font-medium leading-none mt-0.5">Based on your code — practice these</p>
                      </div>
                      <span className="ml-auto text-[10px] font-bold bg-violet-200 text-violet-700 px-2 py-0.5 rounded-full">
                        {result.aiEvaluation.interviewQuestions.length}Q
                      </span>
                    </div>

                    {/* Questions List */}
                    <div className="divide-y divide-violet-100">
                      {result.aiEvaluation.interviewQuestions.map((q, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 px-5 py-3.5 group hover:bg-violet-100/40 transition-colors"
                        >
                          {/* Number badge */}
                          <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-violet-200 text-violet-700 text-[10px] font-black flex items-center justify-center">
                            {idx + 1}
                          </span>

                          {/* Question text */}
                          <p className="flex-1 text-sm text-violet-900 font-medium leading-snug">{q}</p>

                          {/* Copy button */}
                          <button
                            onClick={() => handleCopyQuestion(q, idx)}
                            title="Copy question"
                            className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-violet-200 text-violet-500 hover:text-violet-700"
                          >
                            {copiedIdx === idx
                              ? <Check size={13} className="text-emerald-600" />
                              : <Copy size={13} />}
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Footer tip */}
                    <div className="px-5 py-3 bg-violet-100/40 border-t border-violet-100">
                      <p className="text-[10px] text-violet-600 leading-relaxed">
                        💡 <strong>Tip:</strong> These questions are tailored to your code. Answering them will strengthen your interview readiness.
                      </p>
                    </div>
                  </div>
                )}

                {/* Detailed Analysis Callout */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 relative overflow-hidden group hover:border-indigo-200 transition-colors cursor-pointer">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-100 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                  <h3 className="font-bold text-indigo-900 mb-1 text-sm flex items-center gap-2">
                    <Sparkles size={16} className="text-indigo-600" />
                    AI Explanations
                  </h3>
                  <p className="text-xs text-indigo-800/80 mb-3 leading-relaxed">
                    Time: {result?.aiEvaluation?.timeComplexity?.bigO || 'N/A'} &nbsp;({result?.aiEvaluation?.timeComplexity?.analysis || 'N/A'})
                    <button onClick={() => handleExplain('timeComplexity', result?.aiEvaluation?.timeComplexity?.bigO)} className="ml-2 inline-flex items-center text-indigo-500 hover:text-indigo-700 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded text-[10px]">
                      <HelpCircle size={12} className="mr-1" /> Why?
                    </button>
                    <br />
                    Space: {result?.aiEvaluation?.spaceComplexity?.bigO || 'N/A'} &nbsp;({result?.aiEvaluation?.spaceComplexity?.analysis || 'N/A'})
                    <button onClick={() => handleExplain('spaceComplexity', result?.aiEvaluation?.spaceComplexity?.bigO)} className="ml-2 inline-flex items-center text-indigo-500 hover:text-indigo-700 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded text-[10px]">
                      <HelpCircle size={12} className="mr-1" /> Why?
                    </button>
                  </p>

                  {/* Inline Explanation Box */}
                  {Object.entries(explanationMap).map(([key, data]) => data.isOpen && (
                    <div key={key} className="mb-4 bg-white/80 backdrop-blur rounded-lg border border-indigo-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between bg-indigo-100/50 px-3 py-2 border-b border-indigo-100">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleExplain(key, null, 'beginner')}
                            className={`px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 transition-colors ${data.mode === 'beginner' ? 'bg-indigo-500 text-white shadow' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}
                          >
                            <BookOpen size={10} /> Beginner
                          </button>
                          <button
                            onClick={() => handleExplain(key, null, 'advanced')}
                            className={`px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 transition-colors ${data.mode === 'advanced' ? 'bg-indigo-500 text-white shadow' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}
                          >
                            <Brain size={10} /> Advanced
                          </button>
                        </div>
                        <button onClick={() => setExplanationMap(p => ({ ...p, [key]: { ...p[key], isOpen: false } }))} className="text-slate-400 hover:text-slate-600">
                          <X size={14} />
                        </button>
                      </div>
                      <div className="p-3">
                        {requestingExplain?.key === key ? (
                          <div className="flex items-center justify-center py-4"><Loader2 size={16} className="animate-spin text-indigo-400" /></div>
                        ) : (
                          <div className="text-xs text-slate-700 font-medium leading-relaxed max-h-40 overflow-y-auto custom-scrollbar prose prose-sm prose-indigo whitespace-pre-wrap">
                            {data.text}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {rewriteError && (
                    <p className="text-xs text-red-600 mb-2 text-center font-medium">{rewriteError}</p>
                  )}
                  <button
                    onClick={handleShowRewrite}
                    disabled={rewriteLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold py-2.5 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    {rewriteLoading
                      ? <><Loader2 size={14} className="animate-spin" /> Generating Rewrite...</>
                      : <><Columns size={14} /> Show Me Better Code</>
                    }
                  </button>

                  {/* Share to Community (Phase 6) */}
                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Community Engagement</h4>
                    {!isSharing ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                        <input
                          type="text"
                          placeholder="Solution title (e.g. Optimized HashMap approach)"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs mb-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          value={shareData.title}
                          onChange={(e) => setShareData({ ...shareData, title: e.target.value })}
                        />
                        <div className="flex gap-2 items-center mb-3">
                          <select
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-bold"
                            value={shareData.pattern}
                            onChange={(e) => setShareData({ ...shareData, pattern: e.target.value })}
                          >
                            <option value="optimized">Optimized</option>
                            <option value="beginner-friendly">Beginner Friendly</option>
                            <option value="creative">Creative</option>
                          </select>
                          <select
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-bold"
                            value={shareData.visibility}
                            onChange={(e) => setShareData({ ...shareData, visibility: e.target.value })}
                          >
                            <option value="public">Public</option>
                            <option value="anonymous">Anonymous</option>
                          </select>
                        </div>
                        <button
                          onClick={handleShareSolution}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
                        >
                          <Share2 size={14} /> Share Solution & Earn Karma
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6">
                        <Loader2 size={24} className="animate-spin text-indigo-500 mb-2" />
                        <p className="text-xs font-bold text-slate-500">Sharing with community...</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : activeRightTab === 'results' && (
              <div className="text-center py-20 opacity-50 flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-6 rotate-12 shadow-inner">
                  <Play className="w-8 h-8 text-slate-300 -rotate-12" />
                </div>
                <h3 className="font-bold text-slate-700 text-lg mb-1">Awaiting Code</h3>
                <p className="text-slate-500 text-sm max-w-[250px] leading-relaxed">
                  Write your full solution and click Evaluate to receive intelligent AI feedback and line-by-line annotations.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
