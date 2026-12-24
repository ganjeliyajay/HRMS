import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authLogin } from '../../store/auth/AuthThunk';
import { clearAuthError } from '../../store/auth/AuthSlice';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error: reduxError, errorType, isNetworkError, sessionExpired, user } = useSelector(s => s.auth);
    const preserveSessionExpiredOnMountRef = useRef(sessionExpired);

    const [data, setData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [localError, setLocalError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin-dashboard', { replace: true });
            } else if (user.role === 'employee') {
                navigate('/employee-dashboard', { replace: true });
            }
        }
    }, [user, navigate]);

    useEffect(() => {
        if (!preserveSessionExpiredOnMountRef.current) {
            dispatch(clearAuthError());
        }
        return () => {
            dispatch(clearAuthError());
        };
    }, [dispatch]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
        if (localError) setLocalError('');
        if (reduxError) dispatch(clearAuthError());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        if (reduxError) {
            dispatch(clearAuthError());
        }

        const trimmedEmail = data.email.trim();
        if (!trimmedEmail) {
            setLocalError('Please enter your company email address.');
            return;
        }
        if (!data.password) {
            setLocalError('Please enter your account password.');
            return;
        }

        try {
            setSubmitting(true);
            const res = await dispatch(authLogin({ email: trimmedEmail, password: data.password })).unwrap();
            if (res?.success && res?.user) {
                if (res.user.role === 'admin') {
                    navigate('/admin-dashboard', { replace: true });
                } else {
                    navigate('/employee-dashboard', { replace: true });
                }
            }
        } catch (err) {
            setLocalError(err?.message || (typeof err === 'string' ? err : 'Authentication failed. Please verify your credentials.'));
        } finally {
            setSubmitting(false);
        }
    };

    const activeError = localError || reduxError;
    const isClientOnlyError = Boolean(localError) && !reduxError;
    const errorHeading = !isClientOnlyError && (isNetworkError || errorType === 'network')
        ? 'Connection Error'
        : !isClientOnlyError && errorType === 'server'
            ? 'Server Error'
            : 'Authentication Notice';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
            {/* Background subtle ambient glows */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

            {/* Back to Home Link */}
            <Link
                to="/"
                className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-full border border-white/10 backdrop-blur-sm z-20"
            >
                <ArrowLeft size={16} />
                <span>Back to Overview</span>
            </Link>

            <div className="max-w-4xl w-full bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 backdrop-blur-xl relative z-10">
                {/* Left Side: Brand & Educational Context Panel */}
                <div className="md:col-span-5 bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                    <div>
                        <div className="flex items-center gap-3 mb-8">
                            <img
                                src="/hems-logo.svg"
                                alt="HEMS HRMS Logo"
                                className="w-12 h-12 rounded-2xl shadow-lg border border-white/20 p-0.5 bg-white/10 backdrop-blur-md"
                            />
                            <div>
                                <span className="font-extrabold text-xl tracking-tight block leading-none">HEMS HRMS</span>
                                <span className="text-[10px] uppercase font-bold text-indigo-200 tracking-wider">Enterprise Workspace</span>
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold leading-snug mb-3">
                            Unified HR Operations & Workforce Platform
                        </h2>
                        <p className="text-indigo-100/90 text-sm leading-relaxed mb-6">
                            Secure role-based portal for centralized employee records, attendance monitoring, leave workflows, and corporate calendar.
                        </p>

                        <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-2.5 text-xs text-indigo-100">
                                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                                <span>Real-time attendance & grace tracking</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-xs text-indigo-100">
                                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                                <span>Multi-tier leave allocation & approvals</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-xs text-indigo-100">
                                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                                <span>Timezone-safe corporate holiday calendar</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-xs text-indigo-100">
                                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                                <span>Role-isolated admin & employee views</span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-indigo-400/20 text-[11px] text-indigo-200 flex items-center justify-between">
                        <span>Role-Based Access Control</span>
                        <div className="flex items-center gap-1.5 font-medium">
                            <ShieldCheck size={14} className="text-indigo-300" />
                            <span>JWT Secured</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Authentication Form */}
                <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-slate-900">
                    <div className="mb-6">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Welcome Back</h1>
                        <p className="text-sm text-slate-400 mt-1">
                            Sign in with your corporate credentials to continue.
                        </p>
                    </div>

                    {activeError && (
                        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3 animate-fadeIn">
                            <AlertCircle size={18} className="shrink-0 text-rose-400 mt-0.5" />
                            <div className="flex-1">
                                <span className="font-semibold block mb-0.5">{errorHeading}</span>
                                <span>{activeError}</span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <div>
                            <label
                                htmlFor="login-email"
                                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
                            >
                                Corporate Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                                    <Mail size={18} />
                                </div>
                                <input
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                    placeholder="e.g. employee@company.com"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="login-password"
                                className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                                    <Lock size={18} />
                                </div>
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                    placeholder="Enter your password"
                                    className="w-full pl-10 pr-11 py-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(p => !p)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={submitting || loading}
                                className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {(submitting || loading) ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        <span>Authenticating...</span>
                                    </>
                                ) : (
                                    <span>Sign In to Dashboard</span>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-800 text-center">
                        <p className="text-xs text-slate-400">
                            Having trouble logging in? Contact your company HR administrator to verify account status or request a password reset.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;