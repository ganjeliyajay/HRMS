import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, X, FileText, Lock } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [modalType, setModalType] = useState(null); // 'privacy' | 'terms' | null

  const handleScrollTo = (e, targetId) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-slate-800">
            {/* Column 1 & 2: Brand Info */}
            <div className="lg:col-span-2 space-y-4">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-md shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center p-1.5">
                    <img
                      src="/hems-logo.svg"
                      alt="HEMS HRMS Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl text-white tracking-tight">HEMS</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-wider">
                    HRMS
                  </span>
                </div>
              </Link>

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm font-normal">
                An integrated MERN-stack human resource management platform designed for employee directory administration, daily attendance logging, leave approval workflows, and structured payroll calculations.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>REST API Active</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
                  <ShieldCheck size={13} className="text-blue-400" />
                  <span>JWT RBAC Secured</span>
                </div>
              </div>
            </div>

            {/* Column 3: Quick Navigation */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                Navigation
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="#hero"
                    onClick={(e) => handleScrollTo(e, 'hero')}
                    className="hover:text-white transition-colors"
                  >
                    Home Overview
                  </a>
                </li>
                <li>
                  <a
                    href="#benefits"
                    onClick={(e) => handleScrollTo(e, 'benefits')}
                    className="hover:text-white transition-colors"
                  >
                    Key Benefits
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    onClick={(e) => handleScrollTo(e, 'features')}
                    className="hover:text-white transition-colors"
                  >
                    Core Features
                  </a>
                </li>
                <li>
                  <a
                    href="#portals"
                    onClick={(e) => handleScrollTo(e, 'portals')}
                    className="hover:text-white transition-colors"
                  >
                    Admin & Employee Portals
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    onClick={(e) => handleScrollTo(e, 'how-it-works')}
                    className="hover:text-white transition-colors"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Comparison & Licensing */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                Product Info
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="#advantages"
                    onClick={(e) => handleScrollTo(e, 'advantages')}
                    className="hover:text-white transition-colors"
                  >
                    Why Choose HEMS
                  </a>
                </li>
                <li>
                  <a
                    href="#comparison"
                    onClick={(e) => handleScrollTo(e, 'comparison')}
                    className="hover:text-white transition-colors"
                  >
                    HRMS Comparison
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    onClick={(e) => handleScrollTo(e, 'pricing')}
                    className="hover:text-white transition-colors"
                  >
                    Licensing & Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#security"
                    onClick={(e) => handleScrollTo(e, 'security')}
                    className="hover:text-white transition-colors"
                  >
                    Security & Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    onClick={(e) => handleScrollTo(e, 'faq')}
                    className="hover:text-white transition-colors"
                  >
                    Frequently Asked Questions
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 5: Portal Access & Legal */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                Access & Legal
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link to="/login" className="hover:text-white transition-colors font-medium text-blue-400">
                    Sign In to Portal
                  </Link>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={(e) => handleScrollTo(e, 'contact')}
                    className="hover:text-white transition-colors"
                  >
                    Contact Support
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setModalType('privacy')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setModalType('terms')}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              © {currentYear} HEMS HRMS. All operational rights reserved.
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span>Engineered for organizational human resource excellence</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy Policy & Terms Modal */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-2">
                {modalType === 'privacy' ? (
                  <Lock size={18} className="text-blue-400" />
                ) : (
                  <FileText size={18} className="text-indigo-400" />
                )}
                <h3 className="text-base font-bold text-white">
                  {modalType === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed">
              {modalType === 'privacy' ? (
                <>
                  <p>
                    <strong>1. Overview:</strong> HEMS HRMS is an internal organizational management system. Employee data entered into this platform is stored securely within the organization’s dedicated MongoDB database.
                  </p>
                  <p>
                    <strong>2. Data Collection:</strong> Information recorded includes full names, employee IDs, email addresses, department affiliations, daily attendance logs, leave balances, and salary computations.
                  </p>
                  <p>
                    <strong>3. Data Isolation:</strong> Role-based access control enforces that staff members can only view their own individual attendance, leave, and compensation details. Administrative users have authorized visibility to manage organizational operations.
                  </p>
                  <p>
                    <strong>4. Session Security:</strong> Authentication credentials and sessions are protected using industry-standard hashing algorithms (bcrypt) and signed session tokens.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>1. Authorized Use:</strong> Access to HEMS HRMS is restricted to verified employees and authorized administrative personnel of the deploying organization.
                  </p>
                  <p>
                    <strong>2. Account Responsibilities:</strong> Users are responsible for maintaining the confidentiality of their login credentials. Any unauthorized access attempts should be reported to the company HR administrator immediately.
                  </p>
                  <p>
                    <strong>3. Attendance & Leave Compliance:</strong> Attendance check-ins and leave requests recorded in this system constitute official organizational records subject to the company's internal HR and punctuality policies.
                  </p>
                  <p>
                    <strong>4. System Maintenance:</strong> Administrators reserve the right to perform routine database maintenance, policy calibrations, and software updates as needed for operational integrity.
                  </p>
                </>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 flex justify-end">
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;