import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, ChevronLeft, ChevronRight, Download, X, ArrowUpDown, ArrowLeft } from 'lucide-react';
import ScoreBadge from './ScoreBadge';
import CodeDiffView from './CodeDiffView';
import _ from 'lodash';

/* ── helpers ──────────────────────────────────────────────── */
const fmtDate  = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const PAGE_SIZE = 8;

const LANGUAGES = ['All', 'JavaScript', 'Python', 'TypeScript', 'Java', 'Go'];

/* ── Export helpers ─────────────────────────────────────────── */
const exportJSON = (rows) => {
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'submissions.json';
  a.click();
};

const exportCSV = (rows) => {
  const headers = ['Date', 'Language', 'Score', 'Quality', 'Security', 'Performance', 'Readability'];
  const csvRows = [
    headers.join(','),
    ...rows.map(r => [
      new Date(r.date).toLocaleDateString(),
      r.language, r.score, r.codeQuality, r.security, r.performance, r.readability
    ].join(','))
  ];
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'submissions.csv';
  a.click();
};

/* ── HistoryTab ──────────────────────────────────────── */
const HistoryTab = ({ submissions = [], initialSelectedId = null, onClearHighlight, onBack }) => {
  const [page, setPage]               = useState(1);
  const [langFilter, setLangFilter]   = useState('All');
  const [search, setSearch]           = useState('');
  const [displaySearch, setDisplaySearch] = useState('');
  const [minScore, setMinScore]       = useState('');
  const [maxScore, setMaxScore]       = useState('');
  const [dateFrom, setDateFrom]       = useState('');
  const [dateTo, setDateTo]           = useState('');
  const [selectedSub, setSelectedSub] = useState(null);
  const [showDiff, setShowDiff]       = useState(false);
  const detailRef = useRef(null);

  /* auto-open a highlighted submission coming from Overview */
  useEffect(() => {
    if (!initialSelectedId || submissions.length === 0) return;
    const match = submissions.find(s => s.id === initialSelectedId);
    if (match) {
      setSelectedSub(match);
      setShowDiff(false);
      // scroll to detail panel after a short delay so it has time to render
      setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
    if (onClearHighlight) onClearHighlight();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSelectedId, submissions]);

  /* debounce search */
  const debouncedSetSearch = useCallback(
    _.debounce((val) => setSearch(val), 300),
    []
  );

  const handleSearchChange = (e) => {
    setDisplaySearch(e.target.value);
    debouncedSetSearch(e.target.value);
    setPage(1);
  };
  const filtered = useMemo(() => {
    return submissions.filter(s => {
      if (langFilter !== 'All' && s.language !== langFilter) return false;
      if (minScore && s.score < Number(minScore))             return false;
      if (maxScore && s.score > Number(maxScore))             return false;
      if (dateFrom && new Date(s.date) < new Date(dateFrom)) return false;
      if (dateTo   && new Date(s.date) > new Date(dateTo))   return false;
      if (search && !s.language.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [submissions, langFilter, minScore, maxScore, dateFrom, dateTo, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged      = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetFilters = () => {
    setLangFilter('All'); setSearch(''); setMinScore(''); setMaxScore('');
    setDateFrom(''); setDateTo(''); setPage(1);
  };

  /* find prev submission for diff */
  const prevSub = selectedSub
    ? submissions[submissions.findIndex(s => s.id === selectedSub.id) + 1] ?? null
    : null;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* ── Tab Header ── */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-4">
           <button 
             onClick={() => onBack?.()} 
             className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors group"
             title="Back to Overview"
           >
             <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" />
           </button>
           <div>
             <h2 className="text-xl font-black text-gray-900 dark:text-white">Submission History</h2>
             <p className="text-sm text-gray-500 dark:text-slate-400">View and analyze your previous code evaluations.</p>
           </div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-xl text-blue-600 dark:text-blue-400 font-bold text-sm">
          {submissions.length} Total
        </div>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-4">
        <div className="flex flex-wrap gap-3 items-end">
          {/* Language */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Language</label>
            <select
              value={langFilter}
              onChange={e => { setLangFilter(e.target.value); setPage(1); }}
              className="input-field !py-1.5 !px-3 text-sm w-36"
              aria-label="Filter by language"
            >
              {LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>

          {/* Score range */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Score Range</label>
            <div className="flex items-center gap-2">
              <input
                type="number" min={0} max={100} placeholder="Min"
                value={minScore} onChange={e => { setMinScore(e.target.value); setPage(1); }}
                className="input-field !py-1.5 !px-3 text-sm w-20"
              />
              <span className="text-gray-400">–</span>
              <input
                type="number" min={0} max={100} placeholder="Max"
                value={maxScore} onChange={e => { setMaxScore(e.target.value); setPage(1); }}
                className="input-field !py-1.5 !px-3 text-sm w-20"
              />
            </div>
          </div>

          {/* Date range */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Range</label>
            <div className="flex items-center gap-2">
              <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }}
                className="input-field !py-1.5 !px-3 text-sm" />
              <span className="text-gray-400">–</span>
              <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }}
                className="input-field !py-1.5 !px-3 text-sm" />
            </div>
          </div>

          {/* Search */}
          <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Search</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Language..."
                value={displaySearch}
                onChange={handleSearchChange}
                className="input-field !py-1.5 !pl-8 !pr-3 text-sm"
              />
            </div>
          </div>

          <button onClick={resetFilters} className="btn-secondary !py-1.5 flex items-center gap-1.5 text-sm">
            <X className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* ── Export + Count ── */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{filtered.length} submission{filtered.length !== 1 ? 's' : ''} found</p>
        <div className="flex gap-2">
          <button onClick={() => exportCSV(filtered)} className="btn-secondary !py-1.5 !px-3 flex items-center gap-1.5 text-sm">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button onClick={() => exportJSON(filtered)} className="btn-secondary !py-1.5 !px-3 flex items-center gap-1.5 text-sm">
            <Download className="w-3.5 h-3.5" /> JSON
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Submission history">
            <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
              <tr>
                {['Date', 'Language', 'Score', 'Quality', 'Security', 'Performance', 'Readability', 'Delta', ''].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">No submissions match your filters.</td>
                </tr>
              ) : paged.map((s, i) => (
                <tr
                  key={s.id}
                  onClick={() => { setSelectedSub(s); setShowDiff(false); }}
                  className={`border-b border-gray-50 cursor-pointer transition-colors ${selectedSub?.id === s.id ? 'bg-primary-50' : 'hover:bg-gray-50'}`}
                >
                  <td className="px-4 py-3 text-gray-600 dark:text-slate-300 whitespace-nowrap">{fmtDate(s.date)}</td>
                  <td className="px-4 py-3">
                    <span className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-medium px-2 py-0.5 rounded-full">{s.language}</span>
                  </td>
                  <td className="px-4 py-3"><ScoreBadge score={s.score} /></td>
                  <td className="px-4 py-3"><ScoreBadge score={s.codeQuality} /></td>
                  <td className="px-4 py-3"><ScoreBadge score={s.security} /></td>
                  <td className="px-4 py-3"><ScoreBadge score={s.performance} /></td>
                  <td className="px-4 py-3"><ScoreBadge score={s.readability} /></td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold text-xs ${s.scoreDelta > 0 ? 'text-green-600 dark:text-green-400' : s.scoreDelta < 0 ? 'text-red-500 dark:text-red-400' : 'text-gray-400'}`}>
                      {s.scoreDelta > 0 ? `↑ +${s.scoreDelta}` : s.scoreDelta < 0 ? `↓ ${s.scoreDelta}` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-primary-600 dark:text-primary-400 text-xs font-medium hover:underline">View →</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
            <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(pg => (
                <button
                  key={pg}
                  onClick={() => setPage(pg)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${pg === page ? 'bg-primary-600 text-white' : 'border border-gray-200 hover:bg-gray-100'}`}
                >
                  {pg}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail Panel ── */}
      {selectedSub && (
        <div ref={detailRef} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-5 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200">Submission Detail – {fmtDate(selectedSub.date)}</h3>
            <div className="flex gap-2">
              {prevSub && (
                <button
                  onClick={() => setShowDiff(d => !d)}
                  className="btn-secondary !py-1.5 !px-3 text-sm flex items-center gap-1.5 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  {showDiff ? 'Hide' : 'Compare'} with Previous
                </button>
              )}
              <button onClick={() => setSelectedSub(null)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors" aria-label="Close">
                <X className="w-4 h-4 text-gray-500 dark:text-slate-400" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[['Score', selectedSub.score], ['Quality', selectedSub.codeQuality], ['Security', selectedSub.security], ['Performance', selectedSub.performance], ['Readability', selectedSub.readability]].map(([label, val]) => (
              <div key={label} className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">{label}</p>
                <ScoreBadge score={val} size="lg" />
              </div>
            ))}
          </div>

          {selectedSub.feedback && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-300">
              <p className="font-semibold mb-1">AI Feedback</p>
              <p>{selectedSub.feedback}</p>
            </div>
          )}

          {/* Code diff */}
          {showDiff && prevSub && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">Code Comparison</p>
              <CodeDiffView
                before={selectedSub.codeBefore}
                after={selectedSub.codeAfter}
                titleBefore={`Submission #${prevSub.id} (Score: ${prevSub.score})`}
                titleAfter={`Submission #${selectedSub.id} (Score: ${selectedSub.score})`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HistoryTab;
