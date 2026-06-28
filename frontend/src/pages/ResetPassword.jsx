import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { KeyRound, ShieldCheck, Loader2, AlertTriangle } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [passData, setPassData] = useState({ newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    
    if (passData.newPassword !== passData.confirmPassword) {
      return setErr("Passwords do not match");
    }

    if (passData.newPassword.length < 6) {
      return setErr("Password must be at least 6 characters");
    }

    try {
      setLoading(true);
      await authAPI.resetPassword({ token, newPassword: passData.newPassword });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to reset password. The link may be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-indigo-600 mb-6">
           <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center -rotate-3 shadow-sm border border-indigo-200">
             <ShieldCheck size={32} className="rotate-3" />
           </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Create new password
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Your new password must be different from previous used passwords.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-3xl border border-slate-100 sm:px-10">
          {success ? (
             <div className="text-center py-4">
               <h3 className="text-xl font-bold text-emerald-600 mb-2">Password Reset Successfully!</h3>
               <p className="text-sm text-slate-600 mb-6">You will be redirected to the login page momentarily.</p>
               <Link to="/login" className="bg-indigo-600 text-white font-bold px-6 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors">
                  Go to Login
               </Link>
             </div>
          ) : (
             <form className="space-y-6" onSubmit={handleSubmit}>
               {err && (
                 <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-medium flex items-center gap-2">
                   <AlertTriangle size={16} className="shrink-0" />
                   {err}
                 </div>
               )}

               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">New Password</label>
                 <input
                   type="password"
                   required
                   value={passData.newPassword}
                   onChange={e => setPassData({...passData, newPassword: e.target.value})}
                   className="appearance-none block w-full px-4 py-3 border border-slate-200 rounded-xl leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-slate-50 transition-colors"
                   placeholder="Enter new password"
                 />
               </div>

               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">Confirm New Password</label>
                 <input
                   type="password"
                   required
                   value={passData.confirmPassword}
                   onChange={e => setPassData({...passData, confirmPassword: e.target.value})}
                   className="appearance-none block w-full px-4 py-3 border border-slate-200 rounded-xl leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-slate-50 transition-colors"
                   placeholder="Confirm new password"
                 />
               </div>

               <div>
                 <button
                   type="submit"
                   disabled={loading}
                   className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all hover:-translate-y-0.5"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Reset Password'}
                 </button>
               </div>
             </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
