
import React from 'react';
import {
  Users,
  Wallet,
  Clock,
  CalendarDays,
  CheckCircle2,
  Download,
  Building2,
  Shield,
  Layers,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Award,
  Search,
  LayoutDashboard,
  Calendar,
  DollarSign,
  UserCheck,
  Bell,
  Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductShowcase = () => {
  return (
    <section
      id="platform"
      className="py-20 md:py-28 bg-gradient-to-b from-blue-50/50 via-indigo-50/30 to-white relative overflow-hidden"
    >
      {/* Decorative gradient backdrops */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-blue-300/15 via-indigo-300/15 to-violet-300/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/70 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={13} className="text-blue-600" />
            <span>SEE HOW IT WORKS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            Manage your HR work.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 block sm:inline">
              All in one place.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            Manage employees, attendance, salaries, leave, and other HR tasks
            from one simple and easy-to-use dashboard.
          </p>
        </div>

        {/* Browser Window Showcase Frame */}
        <div className="relative max-w-6xl mx-auto">
          {/* Floating Product Details Around the Frame */}

          {/* 1. 128 Active Employees (Top Left) */}
          <div className="hidden lg:flex absolute -top-5 -left-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/90 shadow-xl shadow-gray-200/60 animate-float">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Users size={18} />
            </div>

            <div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Total Employees
              </div>

              <div className="text-sm font-extrabold text-gray-900">
                128 Active Employees
              </div>
            </div>
          </div>

          {/* 2. 92% Attendance (Top Right) */}
          <div className="hidden lg:flex absolute -top-5 -right-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/90 shadow-xl shadow-gray-200/60 animate-float-delayed">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Clock size={18} />
            </div>

            <div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Today's Attendance
              </div>

              <div className="text-sm font-extrabold text-gray-900">
                92% Attendance
              </div>
            </div>
          </div>

          {/* 3. 18 Leave Requests (Bottom Left) */}
          <div className="hidden lg:flex absolute -bottom-5 -left-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/90 shadow-xl shadow-gray-200/60 animate-float-delayed">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <CalendarDays size={18} />
            </div>

            <div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Leave Requests
              </div>

              <div className="text-sm font-extrabold text-gray-900">
                18 Requests
              </div>
            </div>
          </div>

          {/* 4. ₹4.8L Payroll (Bottom Right) */}
          <div className="hidden lg:flex absolute -bottom-5 -right-6 z-20 items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200/90 shadow-xl shadow-gray-200/60 animate-float">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Wallet size={18} />
            </div>

            <div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Monthly Salary
              </div>

              <div className="text-sm font-extrabold text-gray-900">
                ₹4.8L Payroll
              </div>
            </div>
          </div>

          {/* Main Browser Frame */}
          <div className="bg-white rounded-[28px] border border-gray-200/90 shadow-2xl shadow-indigo-950/10 overflow-hidden">
            {/* Top Browser Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gray-50/90 border-b border-gray-200/80">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>

              <div className="flex items-center gap-2 bg-white px-4 py-1 rounded-xl border border-gray-200 text-xs font-medium text-gray-500 max-w-xs w-full justify-center shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>hems-hrms.app/dashboard</span>
              </div>

              <div className="text-xs font-semibold text-gray-400 hidden sm:block">
                HEMS HRMS
              </div>
            </div>

            {/* Dashboard Inner App Canvas */}
            <div className="grid grid-cols-1 md:grid-cols-12 bg-gray-50/40 min-h-[500px]">
              {/* Dashboard Sidebar Mockup (Col 3) */}
              <div className="hidden md:block md:col-span-3 bg-white border-r border-gray-200/80 p-5 space-y-6">
                {/* Brand */}
                <div className="flex items-center gap-2.5 pb-4 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm">
                    H
                  </div>

                  <div className="font-bold text-sm text-gray-900">
                    HEMS HRMS
                  </div>
                </div>

                {/* Nav Links */}
                <div className="space-y-1 text-xs font-semibold">
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 font-bold">
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </div>

                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50">
                    <Users size={16} />
                    <span>Employees</span>
                  </div>

                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50">
                    <Clock size={16} />
                    <span>Attendance</span>
                  </div>

                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50">
                    <Calendar size={16} />
                    <span>Leave</span>
                  </div>

                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50">
                    <DollarSign size={16} />
                    <span>Payroll</span>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="pt-8 border-t border-gray-100">
                  <div className="p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
                    <div className="text-[11px] font-bold text-blue-900">
                      Role: Administrator
                    </div>

                    <div className="text-[10px] text-blue-600 mt-0.5">
                      Full access
                    </div>
                  </div>
                </div>
              </div>

              {/* Main App Content Area (Col 9) */}
              <div className="md:col-span-9 p-4 sm:p-6 lg:p-7 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200/80">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                      HR Dashboard
                    </h3>

                    <p className="text-xs text-gray-500 font-medium">
                      Today's HR information and updates
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-xl border border-blue-100">
                      Live Updates
                    </span>
                  </div>
                </div>

                {/* 4 Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    {
                      label: 'Total Employees',
                      val: '128',
                      icon: Users,
                      color: 'text-blue-600 bg-blue-50'
                    },
                    {
                      label: 'Present Today',
                      val: '92%',
                      icon: Clock,
                      color: 'text-emerald-600 bg-emerald-50'
                    },
                    {
                      label: 'Salary Paid',
                      val: '₹4.8L',
                      icon: Wallet,
                      color: 'text-purple-600 bg-purple-50'
                    },
                    {
                      label: 'Pending Leaves',
                      val: '2 Requests',
                      icon: CalendarDays,
                      color: 'text-amber-600 bg-amber-50'
                    },
                  ].map((s, idx) => {
                    const Icon = s.icon;

                    return (
                      <div
                        key={idx}
                        className="bg-white p-3.5 rounded-2xl border border-gray-150 shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider truncate">
                            {s.label}
                          </span>

                          <span className={`p-1 rounded-lg ${s.color}`}>
                            <Icon size={12} />
                          </span>
                        </div>

                        <div className="text-base sm:text-lg font-bold text-gray-900 mt-1.5">
                          {s.val}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Split Table & Chart Mockup */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Attendance Weekly Sparkline */}
                  <div className="bg-white p-4 rounded-2xl border border-gray-150">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-3">
                      <span className="text-xs font-bold text-gray-800">
                        Weekly Attendance
                      </span>

                      <span className="text-[10px] text-emerald-600 font-bold">
                        94% Average
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-3 h-28 pt-2 px-2">
                      {[
                        { day: 'Mon', h: '88%' },
                        { day: 'Tue', h: '91%' },
                        { day: 'Wed', h: '94%' },
                        { day: 'Thu', h: '92%' },
                        { day: 'Fri', h: '96%' },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                        >
                          <div
                            className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-md"
                            style={{ height: item.h }}
                          />

                          <span className="text-[10px] font-semibold text-gray-400">
                            {item.day}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Leave Requests */}
                  <div className="bg-white p-4 rounded-2xl border border-gray-150 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-3">
                        <span className="text-xs font-bold text-gray-800">
                          Pending Leave Requests
                        </span>

                        <span className="text-[10px] text-blue-600 font-bold">
                          Review
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 rounded-xl bg-gray-50 border border-gray-150 text-xs">
                          <div>
                            <div className="font-bold text-gray-900">
                              Ananya Sen
                            </div>

                            <div className="text-[10px] text-gray-400">
                              Casual Leave • 2 Days
                            </div>
                          </div>

                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                            Needs Review
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-2 rounded-xl bg-gray-50 border border-gray-150 text-xs">
                          <div>
                            <div className="font-bold text-gray-900">
                              Vikram Singh
                            </div>

                            <div className="text-[10px] text-gray-400">
                              Sick Leave • 1 Day
                            </div>
                          </div>

                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            Approved
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to="/login"
                      className="mt-3 block text-center py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors"
                    >
                      Open Full Dashboard
                    </Link>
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

export default ProductShowcase;
