import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Users,
  Wallet,
  CalendarDays,
  Clock,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  ChevronDown,
  Building2,
  FileCheck2,
  Check
} from 'lucide-react';

const Hero = () => {
  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-slate-950 text-white">
      {/* Background Gradient Mesh & Grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />

        {/* Ambient Gradient Glows */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-blue-600/30 via-indigo-600/25 to-cyan-500/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -left-40 w-[400px] h-[400px] bg-indigo-700/20 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 -right-40 w-[450px] h-[450px] bg-blue-700/20 rounded-full blur-[100px]" />

        {/* Soft bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Central Hero Header */}
        <div className="text-center max-w-4xl mx-auto">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs sm:text-sm font-semibold mb-6 shadow-sm shadow-blue-900/30 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-blue-400 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            </span>
            <span className="tracking-wide uppercase font-bold text-[11px] sm:text-xs text-blue-200">
              HEMS HRMS • UNIFIED WORKFORCE PLATFORM
            </span>
            <Sparkles size={14} className="text-blue-400" />
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
            Simplify HR.{' '}
            <span className="block mt-1 sm:mt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Empower Your People.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto mb-10">
            Manage employees, track attendance, handle leave requests, simplify payroll, and monitor your workforce from one easy-to-use HR management platform.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl shadow-xl shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 group border border-blue-400/40"
            >
              <span>Get Started</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-2xl shadow-sm hover:border-slate-600 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              <span>Explore Features</span>
              <ChevronDown size={18} className="text-slate-400" />
            </a>
          </div>

          {/* Micro Value Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs sm:text-sm font-medium text-slate-400 mb-14">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>Role-Based Access (Admin & Staff)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-blue-400" />
              <span>Live Attendance & Grace Limits</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-indigo-400" />
              <span>Structured Payroll & PDF Payslips</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-cyan-400" />
              <span>Centralized Employee Profiles</span>
            </div>
          </div>
        </div>

        {/* Polished HRMS Dashboard Preview Container */}
        <div className="relative max-w-6xl mx-auto pt-4">
          {/* Subtle Ambient Glow behind mockup */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/30 via-indigo-600/30 to-cyan-500/30 rounded-3xl blur-2xl -z-10 opacity-70" />

          {/* Floating Metric 1: Top Right */}
          <div className="hidden lg:flex absolute -top-4 -right-6 z-20 items-center gap-3 bg-slate-900/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/80 animate-float">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet size={20} />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Monthly Payroll
              </div>
              <div className="text-base font-bold text-white">
                ₹4,85,000{' '}
                <span className="text-xs text-emerald-400 font-semibold font-normal ml-1">
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Floating Metric 2: Bottom Left */}
          <div className="hidden lg:flex absolute -bottom-5 -left-6 z-20 items-center gap-3 bg-slate-900/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/80 animate-float-delayed">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Clock size={20} />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Today's Attendance
              </div>
              <div className="text-base font-bold text-white">
                96.4%{' '}
                <span className="text-xs text-blue-400 font-semibold font-normal ml-1">
                  124 Present
                </span>
              </div>
            </div>
          </div>

          {/* Main Dashboard Preview Card */}
          <div className="bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-800 shadow-2xl shadow-slate-950/90 overflow-hidden">
            {/* Window Topbar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-950/90 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-3 text-xs font-semibold text-slate-400 hidden sm:inline">
                  HEMS HRMS • Operational Executive Dashboard
                </span>
              </div>

              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800 text-xs text-slate-400 max-w-[200px] sm:max-w-xs w-full truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">
                  hems.internal/admin-dashboard
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Illustrative Preview
                </span>
              </div>
            </div>

            {/* Dashboard Content Mockup */}
            <div className="p-4 sm:p-6 lg:p-8 bg-slate-900/60">
              {/* Header inside mockup */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-800 gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Workforce Overview
                  </h2>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Real-time operational summary across all active departments
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-xl text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>System Online</span>
                  </div>
                </div>
              </div>

              {/* 4 Summary Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6">
                {[
                  {
                    title: 'Total Employees',
                    val: '128',
                    sub: '124 active today',
                    icon: Users,
                    color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                  },
                  {
                    title: 'Attendance Rate',
                    val: '96.8%',
                    sub: '4 on approved leave',
                    icon: Clock,
                    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                  },
                  {
                    title: 'Leave Requests',
                    val: '3 Pending',
                    sub: 'Requires manager review',
                    icon: CalendarDays,
                    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                  },
                  {
                    title: 'Departments',
                    val: '6 Active',
                    sub: 'Engineering, HR, Sales, Ops',
                    icon: Building2,
                    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3 sm:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                          {item.title}
                        </span>
                        <div className={`p-1.5 rounded-lg border ${item.color}`}>
                          <Icon size={16} />
                        </div>
                      </div>
                      <div className="text-xl sm:text-2xl font-extrabold text-white">
                        {item.val}
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium mt-1 truncate">
                        {item.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mockup split view: Recent Activity & Attendance summary */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
                {/* Left 2 cols: Employee Attendance Overview */}
                <div className="lg:col-span-2 p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Today's Live Check-Ins
                    </span>
                    <span className="text-[11px] text-blue-400 font-semibold">
                      Shift: 09:00 - 18:00
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { name: 'Sarah Jenkins', role: 'Frontend Engineer', dept: 'Engineering', in: '08:55 AM', status: 'On-Time', badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
                      { name: 'David Chen', role: 'DevOps Specialist', dept: 'Infrastructure', in: '08:58 AM', status: 'On-Time', badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
                      { name: 'Priya Sharma', role: 'Product Designer', dept: 'Design', in: '09:12 AM', status: 'Grace In (2/3)', badge: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
                    ].map((row, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-[10px] text-white">
                            {row.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{row.name}</div>
                            <div className="text-[10px] text-slate-400">{row.role} • {row.dept}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-mono text-slate-300 hidden sm:inline">{row.in}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${row.badge}`}>
                            {row.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right col: Pending Approvals & Salary status */}
                <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider block mb-3">
                      Pending Leave Approvals
                    </span>
                    <div className="space-y-2">
                      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-200">Alex Morgan</span>
                          <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">Casual Leave</span>
                        </div>
                        <div className="text-[11px] text-slate-400">2 Days (Nov 3 - Nov 4)</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-200">Rohan Mehta</span>
                          <span className="text-[10px] text-blue-400 font-bold bg-blue-500/10 px-1.5 py-0.5 rounded">Paid Leave</span>
                        </div>
                        <div className="text-[11px] text-slate-400">1 Day (Nov 8)</div>
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800 mt-3 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Batch Payroll: Current</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <Check size={13} /> Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;