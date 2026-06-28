import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  FileDown, User, Briefcase, Code2, Award, TrendingUp, Star,
  MapPin, Globe, Linkedin, Github, Loader2, CheckCircle2, Sparkles,
  Eye, RefreshCw, Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

// ─── Skill Level Calculator ────────────────────────────────────────────────────
const getSkillLevel = (score) => {
  if (score >= 90) return { label: 'Expert', color: [16, 185, 129] };
  if (score >= 80) return { label: 'Advanced', color: [99, 102, 241] };
  if (score >= 70) return { label: 'Proficient', color: [245, 158, 11] };
  if (score >= 60) return { label: 'Intermediate', color: [249, 115, 22] };
  return { label: 'Beginner', color: [239, 68, 68] };
};

// ─── Live Preview Card ─────────────────────────────────────────────────────────
const PreviewCard = ({ userData, portfolioData, data }) => {
  const { overallStats, skillAverages, achievements } = data || {};
  const avgScore = overallStats?.averageScore || 0;
  const skillLevel = getSkillLevel(avgScore);

  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-indigo-500/20 text-white font-sans">
      {/* Header */}
      <div className="relative px-8 py-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/30 to-purple-600/20" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-4xl font-black shadow-lg ring-2 ring-white/20 flex-shrink-0">
            {userData?.name?.charAt(0) || 'D'}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-black text-white">{userData?.name || 'Developer'}</h2>
            <p className="text-indigo-300 text-sm mt-0.5 font-medium">{portfolioData.title || 'Software Engineer'}</p>
            <div className="flex flex-wrap gap-3 mt-3 text-xs text-indigo-200">
              {portfolioData.location && (
                <span className="flex items-center gap-1"><MapPin size={11} />{portfolioData.location}</span>
              )}
              {portfolioData.github && (
                <span className="flex items-center gap-1"><Github size={11} />{portfolioData.github}</span>
              )}
              {portfolioData.linkedin && (
                <span className="flex items-center gap-1"><Linkedin size={11} />{portfolioData.linkedin}</span>
              )}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="inline-flex flex-col items-center bg-white/10 backdrop-blur rounded-xl px-4 py-2 border border-white/10">
              <span className="text-3xl font-black text-white">{avgScore}</span>
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">DevScore</span>
            </div>
            <div className="mt-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `rgba(${skillLevel.color.join(',')},0.2)`, color: `rgb(${skillLevel.color.join(',')})` }}>
                {skillLevel.label}
              </span>
            </div>
          </div>
        </div>
        {/* Bio */}
        {portfolioData.bio && (
          <p className="relative z-10 mt-5 text-indigo-100/80 text-sm leading-relaxed border-t border-white/10 pt-4">
            {portfolioData.bio}
          </p>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10">
        {[
          { label: 'Submissions', value: overallStats?.totalSubmissions || 0, icon: Code2 },
          { label: 'Best Score', value: `${Math.max(...(data?.allSubmissions?.map(s => s.score) || [avgScore]))}`, icon: Star },
          { label: 'Improvement', value: `+${overallStats?.improvementTrend || 0}`, icon: TrendingUp },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex flex-col items-center p-4 hover:bg-white/5 transition-colors">
            <Icon size={16} className="text-indigo-400 mb-1" />
            <span className="text-xl font-black text-white">{value}</span>
            <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-0.5">{label}</span>
          </div>
        ))}
      </div>

      {/* Skills */}
      {skillAverages && (
        <div className="px-8 py-6 border-t border-white/10">
          <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-4">Technical Skills</h4>
          <div className="space-y-3">
            {skillAverages && Object.entries(skillAverages).map(([key, val]) => {
              const { color } = getSkillLevel(val);
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-300 w-28 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${val}%`, backgroundColor: `rgb(${color.join(',')})` }}
                    />
                  </div>
                  <span className="text-xs font-black text-white w-8 text-right">{val}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Languages */}
      {portfolioData.languages?.length > 0 && (
        <div className="px-8 pb-6 border-t border-white/10 pt-5">
          <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-3">Languages</h4>
          <div className="flex flex-wrap gap-2">
            {portfolioData.languages.map((lang) => (
              <span key={lang} className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/30">
                {lang}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      {achievements?.length > 0 && (
        <div className="px-8 pb-8 border-t border-white/10 pt-5">
          <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-3">Achievements</h4>
          <div className="grid grid-cols-2 gap-2">
            {achievements.slice(0, 4).map((ach) => (
              <div key={ach.id} className="flex items-center gap-2 bg-white/5 rounded-lg p-2 border border-white/10">
                <span className="text-xl">{ach.icon}</span>
                <span className="text-xs font-bold text-slate-300">{ach.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="bg-black/20 px-8 py-3 flex items-center justify-between border-t border-white/10">
        <span className="text-xs text-indigo-400 font-medium">Generated by CodeMentor AI</span>
        <span className="text-xs text-indigo-500 font-bold">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const PortfolioTab = ({ data }) => {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [generatedOnce, setGeneratedOnce] = useState(false);

  const [portfolioData, setPortfolioData] = useState({
    title: user?.role || 'Software Engineer',
    bio: user?.bio || '',
    location: user?.location || '',
    github: '',
    linkedin: '',
    website: '',
    languages: user?.preferences?.languages || ['JavaScript', 'Python'],
    includeAchievements: true,
    includeSkills: true,
    includeHistory: true,
    accentColor: 'indigo',
    style: 'modern', // 'modern', 'minimal', 'bold'
  });

  const accentColors = [
    { id: 'indigo', label: 'Indigo', hex: '#4f46e5', rgb: [79, 70, 229] },
    { id: 'violet', label: 'Violet', hex: '#7c3aed', rgb: [124, 58, 237] },
    { id: 'cyan', label: 'Cyan', hex: '#0891b2', rgb: [8, 145, 178] },
    { id: 'emerald', label: 'Emerald', hex: '#059669', rgb: [5, 150, 105] },
    { id: 'rose', label: 'Rose', hex: '#e11d48', rgb: [225, 29, 72] },
    { id: 'amber', label: 'Amber', hex: '#d97706', rgb: [217, 119, 6] },
  ];

  const selectedAccent = accentColors.find(c => c.id === portfolioData.accentColor) || accentColors[0];
  const { overallStats, skillAverages, achievements, allSubmissions, insightText, predictiveText } = data || {};

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const accent = selectedAccent.rgb;
      const userName = user?.name || 'Developer';
      const avgScore = overallStats?.averageScore || 0;
      const { label: skillLabel } = getSkillLevel(avgScore);

      // ── HEADER BLOCK ──────────────────────────────────────────
      doc.setFillColor(...accent);
      doc.rect(0, 0, pageW, 52, 'F');

      // Subtle gradient overlay
      doc.setFillColor(0, 0, 0);
      doc.setGState({ opacity: 0.1 });
      doc.rect(pageW - 60, 0, 60, 52, 'F');
      doc.setGState({ opacity: 1 });

      // Avatar circle
      doc.setFillColor(255, 255, 255);
      doc.setGState({ opacity: 0.15 });
      doc.circle(22, 26, 14, 'F');
      doc.setGState({ opacity: 1 });

      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(userName.charAt(0).toUpperCase(), 22, 30, { align: 'center' });

      // Name & title
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(userName, 42, 22);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(230, 230, 255);
      doc.text(portfolioData.title, 42, 29);

      // Contact row
      let contactX = 42;
      const contactItems = [];
      if (portfolioData.location) contactItems.push(`📍 ${portfolioData.location}`);
      if (portfolioData.github) contactItems.push(`⌥ github.com/${portfolioData.github}`);
      if (portfolioData.linkedin) contactItems.push(`in linkedin.com/in/${portfolioData.linkedin}`);
      if (portfolioData.website) contactItems.push(`🌐 ${portfolioData.website}`);

      doc.setFontSize(8);
      contactItems.forEach(item => {
        doc.text(item, contactX, 38);
        contactX += doc.getTextWidth(item) + 6;
        if (contactX > pageW - 40) { contactX = 42; }
      });

      // DevScore badge (top right)
      doc.setFillColor(255, 255, 255);
      doc.setGState({ opacity: 0.2 });
      doc.roundedRect(pageW - 40, 8, 32, 36, 4, 4, 'F');
      doc.setGState({ opacity: 1 });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text(`${avgScore}`, pageW - 24, 26, { align: 'center' });
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text('DEVSCORE', pageW - 24, 32, { align: 'center' });
      doc.setFontSize(8);
      doc.text(skillLabel.toUpperCase(), pageW - 24, 39, { align: 'center' });

      let y = 62;

      // ── BIO SECTION ──────────────────────────────────────────
      if (portfolioData.bio) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('PROFILE SUMMARY', 15, y);
        y += 5;
        doc.setFillColor(...accent);
        doc.rect(15, y, 12, 0.5, 'F');
        y += 5;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);
        doc.setFontSize(9.5);
        const bioLines = doc.splitTextToSize(portfolioData.bio, pageW - 30);
        doc.text(bioLines, 15, y);
        y += (bioLines.length * 5) + 8;
      }

      // ── STATS ROW ────────────────────────────────────────────
      const statsBoxW = (pageW - 30 - 10) / 3;
      const statItems = [
        { label: 'Total Submissions', value: overallStats?.totalSubmissions || 0 },
        { label: 'Average Score', value: `${avgScore}/100` },
        { label: 'Performance Trend', value: `${overallStats?.improvementTrend >= 0 ? '+' : ''}${overallStats?.improvementTrend || 0}` },
      ];

      statItems.forEach((stat, i) => {
        const sx = 15 + i * (statsBoxW + 5);
        doc.setFillColor(...accent.map(c => Math.min(255, c + 180)));
        doc.roundedRect(sx, y, statsBoxW, 18, 3, 3, 'F');
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text(String(stat.value), sx + statsBoxW / 2, y + 9, { align: 'center' });
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(80, 80, 80);
        doc.text(stat.label.toUpperCase(), sx + statsBoxW / 2, y + 15, { align: 'center' });
      });
      y += 28;

      // ── SKILLS TABLE ─────────────────────────────────────────
      if (portfolioData.includeSkills && skillAverages) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('TECHNICAL SKILLS', 15, y);
        y += 5;
        doc.setFillColor(...accent);
        doc.rect(15, y, 22, 0.5, 'F');
        y += 6;

        const skillRows = Object.entries(skillAverages).map(([k, v]) => {
          const { label } = getSkillLevel(v);
          return [k.replace(/([A-Z])/g, ' $1').trim().toUpperCase(), `${v}/100`, label];
        });

        autoTable(doc, {
          startY: y,
          head: [['Skill', 'Score', 'Level']],
          body: skillRows,
          theme: 'striped',
          headStyles: { fillColor: selectedAccent.hex, textColor: '#ffffff', fontSize: 9, fontStyle: 'bold' },
          styles: { fontSize: 9, cellPadding: 4 },
          columnStyles: { 0: { fontStyle: 'bold' } },
          alternateRowStyles: { fillColor: [245, 245, 255] },
          margin: { left: 15, right: 15 },
        });
        y = doc.lastAutoTable.finalY + 10;
      }

      // ── LANGUAGES ────────────────────────────────────────────
      if (portfolioData.languages?.length) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('PROGRAMMING LANGUAGES', 15, y);
        y += 5;
        doc.setFillColor(...accent);
        doc.rect(15, y, 30, 0.5, 'F');
        y += 7;

        let lx = 15;
        portfolioData.languages.forEach(lang => {
          const w = doc.getTextWidth(lang) + 8;
          if (lx + w > pageW - 15) { lx = 15; y += 8; }
          doc.setFillColor(...accent.map(c => Math.min(255, c + 175)));
          doc.roundedRect(lx, y - 5, w, 6, 1.5, 1.5, 'F');
          doc.setFontSize(8);
          doc.setTextColor(...accent);
          doc.setFont('helvetica', 'bold');
          doc.text(lang, lx + w / 2, y - 0.5, { align: 'center' });
          lx += w + 4;
        });
        y += 10;
      }

      // ── SUBMISSION HISTORY ────────────────────────────────────
      if (portfolioData.includeHistory && allSubmissions?.length) {
        if (y > pageH - 60) { doc.addPage(); y = 20; }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('SUBMISSION HISTORY (RECENT 5)', 15, y);
        y += 5;
        doc.setFillColor(...accent);
        doc.rect(15, y, 38, 0.5, 'F');
        y += 6;

        const histRows = allSubmissions.slice(0, 5).map(s => [
          new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          s.language,
          `${s.score}/100`,
          s.score >= 80 ? 'Excellent' : s.score >= 65 ? 'Good' : 'Needs Work',
        ]);

        autoTable(doc, {
          startY: y,
          head: [['Date', 'Language', 'DevScore', 'Rating']],
          body: histRows,
          theme: 'striped',
          headStyles: { fillColor: selectedAccent.hex, textColor: '#ffffff', fontSize: 9 },
          styles: { fontSize: 9 },
          margin: { left: 15, right: 15 },
        });
        y = (doc).lastAutoTable.finalY + 10;
      }

      // ── ACHIEVEMENTS ─────────────────────────────────────────
      if (portfolioData.includeAchievements && achievements?.length) {
        if (y > pageH - 50) { doc.addPage(); y = 20; }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('ACHIEVEMENTS & MILESTONES', 15, y);
        y += 5;
        doc.setFillColor(...accent);
        doc.rect(15, y, 35, 0.5, 'F');
        y += 8;

        const achRows = achievements.map(a => [a.icon + ' ' + a.title, a.description]);
        autoTable(doc, {
          startY: y,
          head: [['Achievement', 'Description']],
          body: achRows,
          theme: 'striped',
          headStyles: { fillColor: selectedAccent.hex, textColor: '#ffffff', fontSize: 9 },
          styles: { fontSize: 9 },
          margin: { left: 15, right: 15 },
        });
        y = (doc).lastAutoTable.finalY + 10;
      }

      // ── AI INSIGHT ───────────────────────────────────────────
      if (insightText || predictiveText) {
        if (y > pageH - 40) { doc.addPage(); y = 20; }

        doc.setFillColor(...accent.map(c => Math.min(255, c + 180)));
        doc.roundedRect(15, y, pageW - 30, 22, 4, 4, 'F');
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...accent);
        doc.text('🤖 AI Growth Insight', 20, y + 8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(50, 50, 80);
        doc.setFontSize(8.5);
        const insight = insightText || '';
        const predict = predictiveText || '';
        doc.text(`${insight} ${predict}`, 20, y + 16, { maxWidth: pageW - 40 });
        y += 30;
      }

      // ── FOOTER ───────────────────────────────────────────────
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        const footerY = pageH - 8;
        doc.setFillColor(245, 245, 250);
        doc.rect(0, footerY - 5, pageW, 15, 'F');
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(150, 150, 180);
        doc.text('Generated by CodeMentor AI •  Developer Portfolio', 15, footerY);
        doc.text(`Page ${i} of ${totalPages}`, pageW - 15, footerY, { align: 'right' });
      }

      const fileName = `${(user?.name || 'Developer').replace(/\s+/g, '_')}_CodeMentor_Portfolio.pdf`;
      doc.save(fileName);
      setGeneratedOnce(true);
      toast.success('Portfolio PDF downloaded! 🎉');
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.error('Could not generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Briefcase className="text-white" size={18} />
            </div>
            Portfolio Builder
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 ml-12">
            Generate a beautiful PDF resume from your CodeMentor stats and achievements
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-all"
          >
            <Eye size={15} />
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          <button
            onClick={generatePDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {isGenerating ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {isGenerating ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div className={`grid gap-8 ${showPreview ? 'grid-cols-1 xl:grid-cols-[1fr_420px]' : 'grid-cols-1 max-w-2xl'}`}>
        {/* Form */}
        <div className="space-y-6">

          {/* Personal Info */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <User size={16} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Personal Information</h3>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Professional Title</label>
                <input
                  type="text"
                  value={portfolioData.title}
                  onChange={e => setPortfolioData({ ...portfolioData, title: e.target.value })}
                  placeholder="e.g. Full Stack Engineer"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Location</label>
                <input
                  type="text"
                  value={portfolioData.location}
                  onChange={e => setPortfolioData({ ...portfolioData, location: e.target.value })}
                  placeholder="City, Country"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Professional Bio</label>
                <textarea
                  rows={3}
                  value={portfolioData.bio}
                  onChange={e => setPortfolioData({ ...portfolioData, bio: e.target.value })}
                  placeholder="A short description about yourself and your expertise..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <Globe size={16} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Social & Professional Links</h3>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Github size={11} /> GitHub Username</label>
                <input type="text" value={portfolioData.github} onChange={e => setPortfolioData({ ...portfolioData, github: e.target.value })} placeholder="your-username" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Linkedin size={11} /> LinkedIn Handle</label>
                <input type="text" value={portfolioData.linkedin} onChange={e => setPortfolioData({ ...portfolioData, linkedin: e.target.value })} placeholder="your-handle" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Globe size={11} /> Website</label>
                <input type="text" value={portfolioData.website} onChange={e => setPortfolioData({ ...portfolioData, website: e.target.value })} placeholder="yoursite.com" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" />
              </div>
            </div>
          </div>

          {/* Languages */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <Code2 size={16} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Programming Languages</h3>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Click to toggle languages to include in your portfolio</p>
              <div className="flex flex-wrap gap-2">
                {['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'Go', 'Rust', 'Ruby', 'Swift', 'Kotlin', 'React', 'Node.js'].map(lang => {
                  const selected = portfolioData.languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      onClick={() => setPortfolioData(prev => ({
                        ...prev,
                        languages: selected ? prev.languages.filter(l => l !== lang) : [...prev.languages, lang]
                      }))}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${selected ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                    >
                      {selected && <CheckCircle2 size={11} className="inline mr-1 mb-0.5" />}
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Style & Options */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Style & Content</h3>
            </div>
            <div className="p-6 space-y-6">
              {/* Color */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Accent Color</label>
                <div className="flex gap-2">
                  {accentColors.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setPortfolioData({ ...portfolioData, accentColor: c.id })}
                      title={c.label}
                      className={`w-8 h-8 rounded-full transition-all ${portfolioData.accentColor === c.id ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800 scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Sections toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Include Sections</label>
                <div className="space-y-3">
                  {[
                    { key: 'includeSkills', label: 'Technical Skills Breakdown', desc: 'Your code quality, security, performance scores' },
                    { key: 'includeHistory', label: 'Submission History', desc: 'Most recent 5 code evaluations' },
                    { key: 'includeAchievements', label: 'Achievements & Badges', desc: 'Milestones and unlocked achievements' },
                  ].map(({ key, label, desc }) => (
                    <div
                      key={key}
                      onClick={() => setPortfolioData({ ...portfolioData, [key]: !portfolioData[key] })}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${portfolioData[key] ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700'}`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{label}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                      </div>
                      <div className={`w-10 h-5 rounded-full transition-colors relative ${portfolioData[key] ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${portfolioData[key] ? 'left-5' : 'left-0.5'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Generate Button (bottom) */}
          <button
            onClick={generatePDF}
            disabled={isGenerating}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-lg shadow-xl shadow-indigo-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <><Loader2 size={20} className="animate-spin" />Generating your portfolio...</>
            ) : (
              <><FileDown size={20} />Download Portfolio PDF</>
            )}
          </button>
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Live Preview</h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Updates as you type</span>
            </div>
            <div className="sticky top-4">
              <PreviewCard userData={user} portfolioData={portfolioData} data={data} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioTab;
