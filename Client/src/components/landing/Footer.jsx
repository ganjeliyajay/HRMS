import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="bg-slate-950 text-gray-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-slate-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/hems-logo.svg"
                alt="HEMS HRMS Logo"
                className="w-10 h-10 rounded-xl shadow-md shrink-0"
              />
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl text-white tracking-tight">HEMS</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-wider">
                  HRMS
                </span>
              </div>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm font-normal">
              A comprehensive MERN-stack human resource management platform designed for centralized employee administration, attendance monitoring, leave approvals, salary workflows, and corporate calendar synchronization.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>REST API Active</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
                <ShieldCheck size={14} className="text-blue-400" />
                <span>JWT RBAC Secured</span>
              </div>
            </div>
          </div>

          {/* Column 1: Core Modules */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Core Modules
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href="#features" className="hover:text-white transition-colors">Employee Management</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Department Structure</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Attendance & Grace</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Leave Quota Workflows</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Payroll & PDF Payslips</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Corporate Holidays</a>
              </li>
            </ul>
          </div>

          {/* Column 2: Presentation & Architecture */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Project Architecture
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href="#solutions" className="hover:text-white transition-colors">Problem & Solution Map</a>
              </li>
              <li>
                <a href="#roles" className="hover:text-white transition-colors">Role Matrix (Admin / Staff)</a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-white transition-colors">MERN Stack Architecture</a>
              </li>
              <li>
                <a href="#comparison" className="hover:text-white transition-colors">Competitor Comparison</a>
              </li>
              <li>
                <a href="#advantages" className="hover:text-white transition-colors">Why Choose HEMS</a>
              </li>
              <li>
                <a href="#future-scope" className="hover:text-white transition-colors">Future Scope & Boundaries</a>
              </li>
            </ul>
          </div>

          {/* Column 3: Access & Authentication */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Workspace Access
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors font-medium"
                >
                  <span>Sign In to System</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li className="pt-2 text-slate-500 text-[11px] leading-relaxed">
                Role-based routing directs authenticated users directly to their designated administrator or employee workspaces.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Technical & Academic Summary */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {currentYear} HEMS HRMS. Academic Demonstration & Enterprise Project.</p>

          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span>Stack: React 19 • Node.js • Express • MongoDB • Tailwind CSS</span>
            <span>Timezone: Asia/Kolkata (IST)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;