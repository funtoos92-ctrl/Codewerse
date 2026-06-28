import React, { useState } from 'react';
import { Briefcase, Star, MapPin, Building2, ExternalLink, Filter, Search, BookmarkPlus, CheckCircle, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const JOBS = [
  { id: 1, title: 'Software Engineer II', company: 'Google', location: 'Bangalore, India', type: 'Full-time', salary: '₹35–60 LPA', skills: ['DSA', 'System Design', 'Python', 'Distributed Systems'], match: 92, logo: 'G', color: 'bg-blue-500', posted: '2 days ago', applicants: 340 },
  { id: 2, title: 'Frontend Engineer', company: 'Microsoft', location: 'Hyderabad / Remote', type: 'Full-time', salary: '₹28–45 LPA', skills: ['React', 'TypeScript', 'Node.js', 'System Design'], match: 88, logo: 'M', color: 'bg-blue-700', posted: '1 day ago', applicants: 210 },
  { id: 3, title: 'SDE Backend', company: 'Amazon', location: 'Pune, India', type: 'Full-time', salary: '₹30–55 LPA', skills: ['Java', 'Microservices', 'DSA', 'AWS'], match: 78, logo: 'A', color: 'bg-amber-600', posted: '3 days ago', applicants: 580 },
  { id: 4, title: 'Full Stack Developer', company: 'Flipkart', location: 'Bangalore / Remote', type: 'Full-time', salary: '₹18–32 LPA', skills: ['React', 'Node.js', 'MongoDB', 'DSA'], match: 95, logo: 'F', color: 'bg-blue-600', posted: '5 hours ago', applicants: 120 },
  { id: 5, title: 'ML Engineer', company: 'NVIDIA', location: 'Pune, India', type: 'Full-time', salary: '₹40–75 LPA', skills: ['Python', 'Machine Learning', 'CUDA', 'DSA'], match: 62, logo: 'N', color: 'bg-green-700', posted: '1 week ago', applicants: 890 },
  { id: 6, title: 'Senior SDE', company: 'Atlassian', location: 'Remote (India)', type: 'Remote', salary: '₹45–80 LPA', skills: ['System Design', 'Java', 'Microservices', 'Agile'], match: 71, logo: 'At', color: 'bg-indigo-600', posted: '4 days ago', applicants: 195 },
];

const COMPANY_PACKS = [
  { company: 'Google', logo: 'G', color: 'bg-blue-500', rounds: ['Online Assessment (DSA)', 'Phone Screen', '4× Virtual Onsite (2 Algo + 1 System Design + 1 Googliness)'], focus: ['Graphs', 'Trees', 'Dynamic Programming', 'System Design at scale'], tips: 'Google tests clarity of thought. Explain your reasoning aloud. They value optimal solutions.', difficulty: 'Very Hard' },
  { company: 'Amazon', logo: 'A', color: 'bg-amber-600', rounds: ['Online Assessment', 'Phone Screen', '5× Loops (DSA + System Design + LP)'], focus: ['Arrays', 'Trees', 'Leadership Principles', 'Distributed Systems'], tips: 'Amazon heavily tests Leadership Principles (LPs) via STAR format. Have 5+ stories ready.', difficulty: 'Hard' },
  { company: 'Microsoft', logo: 'M', color: 'bg-blue-700', rounds: ['Recruiter Screen', '4× Technical Rounds', 'As Appropriate (Senior level)'], focus: ['OOP Design', 'Arrays', 'Strings', 'System Design'], tips: 'Microsoft values clean, maintainable code. Discuss trade-offs clearly.', difficulty: 'Hard' },
  { company: 'Flipkart', logo: 'F', color: 'bg-blue-600', rounds: ['Machine Coding Round', 'Technical Interview', 'HM Round'], focus: ['Low-Level Design', 'DSA', 'OOP Principles'], tips: 'Flipkart uniquely focuses on Machine Coding (build a feature end-to-end in 60-90 min).', difficulty: 'Medium' },
];

const MY_SKILLS = ['DSA', 'React', 'Node.js', 'System Design', 'TypeScript', 'Python'];

const JobBoard = () => {
  const [view, setView] = useState('jobs');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [saved, setSaved] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [applied, setApplied] = useState([]);

  const filtered = JOBS.filter(j => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()) || j.skills.some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchFilter = filter === 'All' || (filter === 'High Match' && j.match >= 80) || j.type === filter;
    return matchSearch && matchFilter;
  }).sort((a, b) => b.match - a.match);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2"><Briefcase className="w-6 h-6 text-indigo-500"/>Job Board</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Jobs matched to your skill profile. Company packs to prepare for specific employers.</p>
        </div>
        <div className="flex gap-2">
          {[['jobs','💼 Jobs'], ['packs','🏢 Company Packs']].map(([v,l]) => (
            <button key={v} onClick={() => setView(v)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${view === v ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300'}`}>{l}</button>
          ))}
        </div>
      </div>

      {view === 'jobs' && (
        <>
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2"><Zap className="w-4 h-4 text-indigo-500"/><span className="text-sm font-bold text-indigo-800 dark:text-indigo-200">Your Skills</span></div>
            <div className="flex gap-2 flex-wrap">{MY_SKILLS.map(s => <span key={s} className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full font-semibold">{s}</span>)}</div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48"><Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jobs, companies, skills..." className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-200"/></div>
            {['All','High Match','Full-time','Remote'].map(f => <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300'}`}>{f}</button>)}
          </div>
          <div className="space-y-4">
            {filtered.map((job, i) => (
              <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 ${job.color} rounded-xl text-white font-black flex items-center justify-center text-sm flex-shrink-0`}>{job.logo}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{job.title}</h3>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-sm text-gray-500 dark:text-slate-400">{job.company}</span>
                          <span className="text-xs text-gray-400 flex items-center gap-0.5"><MapPin className="w-3 h-3"/>{job.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className={`px-2 py-1 rounded-lg text-xs font-black ${job.match >= 85 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : job.match >= 70 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30' : 'bg-gray-100 text-gray-500 dark:bg-slate-700'}`}>
                          {job.match}% match
                        </div>
                        <button onClick={() => setSaved(s => s.includes(job.id) ? s.filter(x => x !== job.id) : [...s, job.id])}
                          className={`p-1.5 rounded-lg transition-colors ${saved.includes(job.id) ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' : 'text-gray-400 hover:text-indigo-600'}`}>
                          <BookmarkPlus className="w-4 h-4"/>
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-gray-400">
                      <span>{job.salary}</span><span>·</span><span>{job.type}</span><span>·</span><span>{job.posted}</span><span>·</span><span>{job.applicants} applicants</span>
                    </div>
                    <div className="flex gap-1.5 mt-3 flex-wrap">
                      {job.skills.map(s => <span key={s} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${MY_SKILLS.includes(s) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400'}`}>{s}</span>)}
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => setApplied(a => [...a, job.id])} disabled={applied.includes(job.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all ${applied.includes(job.id) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                        {applied.includes(job.id) ? <><CheckCircle className="w-4 h-4"/>Applied</> : 'Quick Apply'}
                      </button>
                      <button className="px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors flex items-center gap-1">
                        <ExternalLink className="w-3 h-3"/>Details
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {view === 'packs' && (
        <div className="grid sm:grid-cols-2 gap-5">
          {COMPANY_PACKS.map((cp, i) => (
            <motion.div key={cp.company} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
              <div className={`${cp.color} p-5 text-white`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center font-black text-xl">{cp.logo}</div>
                  <div><h3 className="font-black text-lg">{cp.company}</h3><span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{cp.difficulty}</span></div>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Interview Rounds</p>
                  {cp.rounds.map((r, j) => <div key={j} className="flex items-start gap-2 mb-1"><span className="text-xs text-gray-400 flex-shrink-0">{j+1}.</span><span className="text-xs text-gray-600 dark:text-slate-300">{r}</span></div>)}
                </div>
                <div>
                  <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Focus Topics</p>
                  <div className="flex flex-wrap gap-1">{cp.focus.map(f => <span key={f} className="text-[10px] bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-semibold">{f}</span>)}</div>
                </div>
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl p-3">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">💡 Insider Tip</p>
                  <p className="text-xs text-amber-800 dark:text-amber-300">{cp.tips}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
export default JobBoard;
