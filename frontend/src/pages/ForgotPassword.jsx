import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { KeyRound, Mail, ArrowRight, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    setLoading(true);

    try {
      const res = await authAPI.forgotPassword(email);
      setMsg(res.message);
    } catch (error) {
       setErr(error.response?.data?.message || 'Failed to process request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-indigo-600 mb-6">
           <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center rotate-3 shadow-sm border border-indigo-200">
             <KeyRound size={32} className="-rotate-3" />
           </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Reset your password
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500">
            return to login
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-3xl border border-slate-100 sm:px-10">
          {msg ? (
            <div className="text-center py-6">
               <div className="mx-auto w-12 h-12 bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full mb-4">
                  <CheckCircle2 size={24} />
               </div>
               <h3 className="text-lg font-bold text-slate-800 mb-2">Check your email</h3>
               <p className="text-sm text-slate-600 mb-6">
                 We sent a password reset link to <span className="font-semibold">{email}</span>. The link will expire in 15 minutes.
               </p>
               <button onClick={() => setMsg('')} className="bg-slate-100 text-slate-700 font-bold px-4 py-2 rounded-lg text-sm hover:bg-slate-200 transition-colors">
                  Didn't receive it? Try again
               </button>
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
                 <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">
                   Email address
                 </label>
                 <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                     <Mail className="h-5 w-5 text-slate-400" />
                   </div>
                   <input
                     id="email"
                     name="email"
                     type="email"
                     autoComplete="email"
                     required
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className="appearance-none block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-slate-50 transition-colors"
                     placeholder="you@example.com"
                   />
                 </div>
               </div>

               <div>
                 <button
                   type="submit"
                   disabled={loading}
                   className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all hover:-translate-y-0.5"
                 >
                   {loading ? (
                     <Loader2 className="w-5 h-5 animate-spin" />
                   ) : (
                     <>
                       Send Reset Link <ArrowRight className="ml-2 w-4 h-4" />
                     </>
                   )}
                 </button>
               </div>
             </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
