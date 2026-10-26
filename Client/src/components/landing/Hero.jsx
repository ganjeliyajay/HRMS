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
  FileCheck
} from 'lucide-react';

const Hero = () => {
  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Background Gradient Mesh & Grid */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        {/* Subtle dot matrix grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-70" />

        {/* Dynamic Colorful Gradient Blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-400/25 via-indigo-400/20 to-violet-400/25 rounded-full blur-3xl animate-blob" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-cyan-400/15 rounded-full blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute top-1/2 right-1/4 w-[450px] h-[320px] bg-purple-400/15 rounded-full blur-3xl animate-blob animation-delay-4000" />

        {/* Soft bottom fade to blend with next section */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Central Hero Header */}
        <div className="text-center max-w-4xl mx-auto">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/70 text-blue-700 text-xs sm:text-sm font-semibold mb-6 shadow-xs hover:bg-blue-100/60 transition-colors">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            </span>

            <span className="tracking-wide uppercase font-bold text-[11px] sm:text-xs">
              SIMPLE HR. BETTER WORKPLACES.
            </span>

            <Sparkles size={14} className="text-indigo-600" />
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-gray-950 tracking-tight leading-[1.1] mb-6">
            HEMS HRMS —{' '}
            <span className="block mt-1 sm:mt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              Human Resource Management Made Simpler
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-600 font-normal leading-relaxed max-w-3xl mx-auto mb-10">
            A centralized human resource management application designed to help organizations manage employee records, attendance, leave requests, departments, salary-related workflows, and available HR reports through one connected platform.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200/90 rounded-2xl shadow-xs hover:border-gray-300 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              <span>Explore Features</span>
              <ChevronDown size={18} className="text-gray-400" />
            </a>

            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 text-base font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 rounded-2xl shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 group"
            >
              <span>Sign In to HEMS</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Micro Value Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs sm:text-sm font-medium text-gray-500 mb-14">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <span>Easy Access Control</span>
            </div>

            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-blue-500" />
              <span>Quick Shift Check-In</span>
            </div>

            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-indigo-500" />
              <span>Easy PDF Payslips</span>
            </div>

            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-purple-500" />
              <span>Manage Your Team in One Place</span>
            </div>
          </div>
        </div>

        {/* Large Decorative Dashboard Mockup Container */}
        <div className="relative max-w-6xl mx-auto pt-4">
          {/* Subtle Ambient Glow behind mockup */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-3xl blur-2xl -z-10 opacity-70" />

          {/* Floating Metric Chip 1: Top Right */}
          <div className="hidden lg:flex absolute -top-3 -right-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/80 shadow-xl shadow-gray-200/60 animate-float">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Wallet size={20} />
            </div>

            <div>
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Payroll Paid
              </div>

              <div className="text-base font-bold text-gray-900">
                ₹4,85,000{' '}
                <span className="text-xs text-emerald-600 font-semibold font-normal">
                  Fully Paid
                </span>
              </div>
            </div>
          </div>

          {/* Floating Metric Chip 2: Bottom Left */}
          <div className="hidden lg:flex absolute -bottom-5 -left-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/80 shadow-xl shadow-gray-200/60 animate-float-delayed">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Clock size={20} />
            </div>

            <div>
              <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Today's Attendance
              </div>

              <div className="text-base font-bold text-gray-900">
                96.4%{' '}
                <span className="text-xs text-blue-600 font-semibold font-normal">
                  On Time
                </span>
              </div>
            </div>
          </div>

          {/* Floating Metric Chip 3: Middle Right */}
          <div className="hidden xl:flex absolute top-1/2 -right-10 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-gray-200/80 shadow-xl shadow-gray-200/60 animate-float">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Users size={18} />
            </div>

            <div>
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                Active Staff
              </div>

              <div className="text-sm font-bold text-gray-900">
                128 Employees
              </div>
            </div>
          </div>

          {/* Main Dashboard Preview Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-2xl shadow-indigo-950/10 overflow-hidden">
            {/* Window Topbar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gray-50/90 border-b border-gray-200/80">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />

                <span className="ml-3 text-xs font-semibold text-gray-500 hidden sm:inline">
                  HEMS HRMS • Interactive Workspace (Sample Demonstration Preview)
                </span>
              </div>

              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-gray-200 text-xs text-gray-400 max-w-[200px] sm:max-w-xs w-full truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="truncate">
                  app.hems.internal/admin-dashboard
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                  Illustrative Demo Data
                </span>
              </div>
            </div>

            {/* Dashboard Content Mockup */}
            <div className="p-4 sm:p-6 lg:p-8 bg-gray-50/40">
              {/* Mockup Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200 gap-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                    Main Dashboard
                  </h3>

                  <p className="text-xs text-gray-500 font-medium mt-0.5">
                    Your team's latest updates
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-xl text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>System Running</span>
                  </div>
                </div>
              </div>

              {/* 4 Summary Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6">
                {[
                  {
                    title: 'Total Employees',
                    val: '128',
                    sub: '124 Present Today',
                    icon: Users,
                    color: 'text-blue-600 bg-blue-50 border-blue-100',
                  },
                  {
                    title: 'Monthly Payroll',
                    val: '₹4,85,000',
                    sub: 'Batched & Verified',
                    icon: Wallet,
                    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
                  },
                  {
                    title: 'Leave Requests',
                    val: '3 Pending',
                    sub: 'Need Your Review',
                    icon: CalendarDays,
                    color: 'text-amber-600 bg-amber-50 border-amber-100',
                  },
                  {
                    title: 'Active Departments',
                    val: '6 Depts',
                    sub: 'Across 2 Locations',
                    icon: Building2,
                    color: 'text-purple-600 bg-purple-50 border-purple-100',
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={idx}
                      className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-200/80 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] sm:text-xs font-semibold text-gray-500 truncate">
                          {item.title}
                        </span>

                        <div className={`p-1.5 rounded-lg border ${item.color}`}>
                          <Icon size={14} />
                        </div>
                      </div>

                      <div className="mt-2 text-lg sm:text-xl font-bold text-gray-900">
                        {item.val}
                      </div>

                      <div className="text-[10px] text-gray-400 font-medium mt-0.5 truncate">
                        {item.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Split Content: Table & Live Widget Mockup */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Left: Recent Employee Activity Table */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200/80 p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                    <span className="text-xs sm:text-sm font-bold text-gray-800">
                      Recent Attendance
                    </span>

                    <span className="text-[11px] font-semibold text-slate-500">
                      Sample Records
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[10px] text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100">
                          <th className="pb-2">Employee</th>
                          <th className="pb-2 hidden sm:table-cell">Department</th>
                          <th className="pb-2">Check-in</th>
                          <th className="pb-2 text-right">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-50">
                        {[
                          {
                            name: 'Aditi Sharma',
                            role: 'Sr. Frontend Engineer',
                            dept: 'Engineering',
                            time: '09:02 AM',
                            status: 'On-Time',
                            initial: 'AS',
                            color: 'bg-blue-600',
                          },
                          {
                            name: 'Rahul Verma',
                            role: 'Product Designer',
                            dept: 'Design',
                            time: '09:14 AM',
                            status: 'On-Time',
                            initial: 'RV',
                            color: 'bg-indigo-600',
                          },
                          {
                            name: 'Pooja Patel',
                            role: 'HR Operations Lead',
                            dept: 'Human Resources',
                            time: '08:55 AM',
                            status: 'On-Time',
                            initial: 'PP',
                            color: 'bg-emerald-600',
                          },
                          {
                            name: 'Vikram Singh',
                            role: 'Backend Architect',
                            dept: 'Engineering',
                            time: '09:28 AM',
                            status: 'Late',
                            initial: 'VS',
                            color: 'bg-purple-600',
                          },
                        ].map((emp, i) => (
                          <tr key={i} className="hover:bg-gray-50/50">
                            <td className="py-2.5 flex items-center gap-2">
                              <div
                                className={`w-7 h-7 rounded-full ${emp.color} text-white font-bold flex items-center justify-center text-[10px]`}
                              >
                                {emp.initial}
                              </div>

                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-gray-800 truncate">
                                  {emp.name}
                                </span>

                                <span className="text-[10px] text-gray-400 truncate">
                                  {emp.role}
                                </span>
                              </div>
                            </td>

                            <td className="py-2.5 text-gray-600 font-medium hidden sm:table-cell">
                              {emp.dept}
                            </td>

                            <td className="py-2.5 font-mono text-gray-700">
                              {emp.time}
                            </td>

                            <td className="py-2.5 text-right">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  emp.status === 'On-Time'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {emp.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right: Employee Quick Clock-In & Upcoming Calendar Mockup */}
                <div className="bg-white rounded-xl border border-gray-200/80 p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <span className="text-xs sm:text-sm font-bold text-gray-800">
                        Clock In / Out
                      </span>

                      <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Active
                      </span>
                    </div>

                    <div className="my-4 text-center p-3 rounded-xl bg-gradient-to-b from-gray-50 to-gray-100/50 border border-gray-200/60">
                      <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                        Shift Duration
                      </div>

                      <div className="text-2xl font-mono font-extrabold text-gray-900 mt-1">
                        06:42:15
                      </div>

                      <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                        Shift started at 09:00 AM
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Holiday strip */}
                  <div className="border-t border-gray-100 pt-3">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                      Upcoming Holiday
                    </span>

                    <div className="flex items-center gap-3 p-2 rounded-lg bg-blue-50/70 border border-blue-100">
                      <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex flex-col items-center justify-center font-bold text-[9px] leading-tight">
                        <span>OCT</span>
                        <span className="text-xs">02</span>
                      </div>

                      <div className="min-w-0">
                        <div className="text-xs font-bold text-gray-900 truncate">
                          Gandhi Jayanti
                        </div>

                        <div className="text-[10px] text-blue-700 font-semibold">
                          National Holiday
                        </div>
                      </div>
                    </div>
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