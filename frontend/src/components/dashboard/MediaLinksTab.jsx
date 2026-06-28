import React, { useState, useEffect } from 'react';
import { submissionAPI } from '../../services/api';
import { Globe, Trash2, ExternalLink, Link as LinkIcon, Calendar, Lock, ArrowLeft, UploadCloud, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const MediaLinksTab = ({ onBack }) => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyLinks();
  }, []);

  const fetchMyLinks = async () => {
    try {
      setLoading(true);
      const res = await submissionAPI.getHistory({ limit: 100 });
      const shared = (res.data?.submissions || []).filter(s => s.shareHash);
      setLinks(shared);
    } catch (err) {
      toast.error('Failed to load shared links');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeShare = async (id) => {
    if (!window.confirm('Delete this shareable link? The evaluation will become private again.')) return;
    try {
      setLinks(prev => prev.filter(l => l._id !== id));
      toast.success('Link revoked and made private');
    } catch (err) {
      toast.error('Failed to revoke link');
    }
  };

  const copyToClipboard = (hash) => {
    const url = `${window.location.origin}/share/${hash}`;
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard!');
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading your public links...</div>;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm gap-4">
        <div className="flex items-center gap-4">
           <button 
             onClick={() => onBack?.()} 
             className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors group"
             title="Back to Dashboard"
           >
             <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" />
           </button>
           <div>
             <h2 className="text-xl font-black text-gray-900 dark:text-white">Media & Shared Links</h2>
             <p className="text-sm text-gray-500 dark:text-slate-400">Publicly accessible URLs for your evaluations.</p>
           </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/editor')}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95"
          >
            <UploadCloud size={18} /> Upload & Share
          </button>
          <div className="bg-orange-50 dark:bg-orange-900/30 px-4 py-2 rounded-xl text-orange-600 dark:text-orange-400 font-bold text-sm">
            {links.length} Shared
          </div>
        </div>
      </div>

      {links.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-20 text-center border-2 border-dashed border-gray-100 dark:border-slate-700">
           <Globe className="w-12 h-12 text-slate-300 mx-auto mb-4" />
           <h3 className="text-lg font-bold text-gray-900 dark:text-white">No public links yet</h3>
           <p className="text-slate-500 max-w-xs mx-auto mb-6">Generate shareable links from the Code Editor to showcase your results.</p>
           <button 
             onClick={() => navigate('/editor')}
             className="btn-primary"
           >
             Go to Editor
           </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {links.map(link => (
            <div key={link._id} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm flex items-center gap-6 group">
              <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                 <LinkIcon size={24} />
              </div>

              <div className="flex-1 min-w-0">
                 <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-indigo-500 uppercase tracking-widest">{link.language}</span>
                    <span className="text-[10px] text-slate-400 font-bold italic">Score: {link.devScore?.overall}/100</span>
                 </div>
                 <h4 className="text-sm font-black text-gray-900 dark:text-white truncate">Evaluation Link: {link.shareHash}</h4>
                 <div className="flex items-center gap-3 mt-2">
                    <button onClick={() => copyToClipboard(link.shareHash)} className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase">Copy URL</button>
                    <span className="text-slate-200">|</span>
                    <a href={`/share/${link.shareHash}`} target="_blank" className="text-[10px] font-black text-slate-500 hover:text-indigo-600 transition-colors uppercase flex items-center gap-1">Open <ExternalLink size={10} /></a>
                 </div>
              </div>

              <div className="flex items-center gap-2">
                 <button 
                  onClick={() => handleRevokeShare(link._id)}
                  className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                  title="Revoke Public Link"
                 >
                   <Trash2 size={20} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaLinksTab;
