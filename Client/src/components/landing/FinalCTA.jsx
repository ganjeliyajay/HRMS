import React from 'react';

import { Link } from 'react-router-dom';

import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

const FinalCTA = () => {
  return (
    <section className="py-20 md:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl lg:rounded-[2.5rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-8 sm:p-14 lg:p-20 text-white overflow-hidden shadow-2xl shadow-indigo-950/20">

          {/* Decorative glowing blobs inside CTA */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-violet-400/30 blur-3xl pointer-events-none" />

          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto text-center">

            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles size={14} className="text-cyan-300" />
              <span>Simple HR Management</span>
            </div>

            {/* Heading */}
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] mb-6">
              Ready to make HR easier?
            </h2>

            {/* Description */}
            <p className="text-base sm:text-xl text-blue-100/90 leading-relaxed font-normal mb-10 max-w-2xl mx-auto">
              Manage employees, attendance, leave, payroll, and other HR work
              easily from one simple platform.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base font-bold text-blue-900 bg-white hover:bg-blue-50 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 group"
              >
                <span>Get Started</span>

                <ArrowRight
                  size={18}
                  className="text-blue-700 group-hover:translate-x-1 transition-transform"
                />
              </Link>

              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-md rounded-2xl transition-all duration-200"
              >
                <span>Open Dashboard</span>
              </Link>
            </div>

            {/* Value checklist */}
            <div className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs sm:text-sm font-semibold text-blue-100/90">

              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-cyan-300" />
                <span>No Installation Needed</span>
              </div>

              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-cyan-300" />
                <span>Easy Attendance Tracking</span>
              </div>

              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-cyan-300" />
                <span>Secure User Access</span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;