import React, { useEffect } from 'react';
import {
  Users,
  Wallet,
  CalendarDays,
  Building2,
  Bell,
  Mail,
  Settings,
  Search,
  UserPlus,
  PlusCircle,
  FileText,
  UserCheck,
  ChevronRight,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getAdminDashboard } from '../../store/dashboard/DashboardThunk';

const AdminSummry = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { adminStats } = useSelector((s) => s.dashboard);
  const API_IMAGE = import.meta.env.VITE_API_IMAGE;

  useEffect(() => {
    dispatch(getAdminDashboard());
  }, [dispatch]);

  // Dynamic Summary statistics list
  const summaryCards = [
    {
      title: 'Total Employees',
      value: adminStats?.totalEmployees !== undefined ? String(adminStats.totalEmployees) : '...',
      subtitle: `${adminStats?.todayPresent ?? 0} Present Today`,
      icon: Users,
      color: 'bg-blue-600',
      lightBg: 'bg-blue-50',
      textColor: 'text-blue-600',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-100',
    },
    {
      title: 'Monthly Payroll',
      value: adminStats?.hasGeneratedPayroll
        ? `₹${(adminStats?.actualMonthlyPayroll ?? adminStats?.monthlyPayroll ?? 0).toLocaleString('en-IN')}`
        : `₹${(adminStats?.estimatedMonthlySalary ?? 0).toLocaleString('en-IN')}`,
      subtitle: adminStats?.hasGeneratedPayroll ? 'Generated Payroll' : 'Estimated Commitment',
      icon: Wallet,
      color: 'bg-emerald-600',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    {
      title: 'Pending Leave Requests',
      value: String(adminStats?.pendingLeaves ?? 0),
      subtitle: 'Needs Approval',
      icon: CalendarDays,
      color: 'bg-orange-500',
      lightBg: 'bg-orange-50',
      textColor: 'text-orange-600',
      badgeColor: 'bg-orange-50 text-orange-700 border-orange-100',
    },
    {
      title: 'Departments',
      value: String(adminStats?.totalDepartments ?? 0),
      subtitle: 'Active Units',
      icon: Building2,
      color: 'bg-purple-600',
      lightBg: 'bg-purple-50',
      textColor: 'text-purple-600',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-100',
    },
  ];

  const recentEmployees = adminStats?.recentEmployees || [];
  const holidays = adminStats?.holidays || [];

  const getAvatarUrl = (avatar) => {
    if (!avatar) return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';
    if (avatar.startsWith('http') || avatar.startsWith('data:')) return avatar;
    return `${API_IMAGE}/${avatar}`;
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
      {/* ========================================================================= */}
      {/* TOP HEADER */}
      {/* ========================================================================= */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Welcome back, {user?.name || 'Admin'}. Here's your HR overview for today.
          </p>
        </div>

        {/* Header Right Action Panel */}
        <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
          {/* Search Header Button */}
          <div className="relative hidden sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 w-44 md:w-56 transition-all shadow-xs"
            />
          </div>

          {/* Quick Notification Icons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/admin-dashboard/leaves')}
              title="Leave Requests"
              className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs group"
            >
              <Bell size={18} />
              {(adminStats?.pendingLeaves ?? 0) > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse" />
              )}
            </button>

            <button
              onClick={() => navigate('/admin-dashboard/employees')}
              title="Employee Directory"
              className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs"
            >
              <Mail size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full border border-white" />
            </button>

            <button
              onClick={() => navigate('/admin-dashboard')}
              title="Settings"
              className="p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* SUMMARY CARDS (Row 1) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-semibold text-gray-500">{card.title}</span>
                <div className={`${card.lightBg} ${card.textColor} p-2 rounded-xl border border-white/10 group-hover:scale-105 transition-transform duration-300`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">{card.value}</span>
              </div>

              <div className="mt-2.5 flex items-center">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${card.badgeColor}`}>
                  {card.subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* ========================================================================= */}
      {/* SECOND ROW (Recent Employees Table & Quick Actions) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        {/* Recent Employees Table Card */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs lg:col-span-2 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between pb-5 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900">Recent Employees</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Recently onboarded staff members</p>
            </div>
            <button
              onClick={() => navigate('/admin-dashboard/employees')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="py-3 px-6 whitespace-nowrap">Employee</th>
                  <th className="py-3 px-4 whitespace-nowrap">Department</th>
                  <th className="py-3 px-4 whitespace-nowrap">Position</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Joining Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/80">
                {recentEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-xs text-gray-400">
                      No employees recorded yet. Use Quick Actions to add your first staff member.
                    </td>
                  </tr>
                ) : (
                  recentEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={getAvatarUrl(emp.avatar)}
                            alt={emp.name}
                            className="w-9 h-9 rounded-full object-cover border border-gray-150 flex-shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-semibold text-gray-800 truncate leading-none">{emp.name}</span>
                            <span className="text-[11px] text-gray-400 truncate mt-1 leading-none">{emp.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-gray-700">{emp.department}</td>
                      <td className="py-3.5 px-4 text-sm text-gray-500">{emp.position}</td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-100">
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right text-xs font-semibold text-gray-500">{emp.joiningDate}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100">Quick Actions</h3>
            <p className="text-xs text-gray-400 font-medium mt-1 pb-4">Common administrative workflows</p>
          </div>

          <div className="flex flex-col gap-2.5 justify-center py-2 flex-1">
            {[
              { label: 'Add Employee', icon: UserPlus, color: 'text-blue-600 bg-blue-50 border-blue-100', path: '/admin-dashboard/add-employees' },
              { label: 'Review Leaves', icon: UserCheck, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', path: '/admin-dashboard/leaves' },
              { label: 'Salary & Payroll', icon: Wallet, color: 'text-purple-600 bg-purple-50 border-purple-100', path: '/admin-dashboard/salary' },
              { label: 'Add Department', icon: PlusCircle, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', path: '/admin-dashboard/add-department' },
              { label: 'Attendance Log', icon: FileText, color: 'text-orange-600 bg-orange-50 border-orange-100', path: '/admin-dashboard/attendance' },
            ].map((action, idx) => {
              const ActionIcon = action.icon;
              return (
                <button
                  key={idx}
                  onClick={() => navigate(action.path)}
                  className="flex items-center justify-between w-full p-2.5 rounded-xl border border-gray-150/80 hover:bg-gray-50/50 hover:border-gray-300/80 transition-all duration-200 group text-left outline-none cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className={`p-2 rounded-lg border ${action.color} group-hover:scale-105 transition-transform`}>
                      <ActionIcon size={16} />
                    </span>
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                      {action.label}
                    </span>
                  </div>
                  <ChevronRight size={14} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* THIRD ROW (Upcoming Holidays) */}
      {/* ========================================================================= */}
      <section className="pt-6">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs w-full">
          <div className="pb-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Upcoming Holidays</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Corporate calendar holidays</p>
            </div>
            <button
              onClick={() => navigate('/admin-dashboard/holidays')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              Manage Holidays →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
            {holidays.length === 0 ? (
              <p className="text-xs text-gray-400 col-span-3 py-4 text-center">No upcoming holidays scheduled.</p>
            ) : (
              holidays.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center gap-4 p-3 bg-gray-50 border border-gray-200/80 rounded-xl hover:border-gray-300 hover:bg-gray-100/40 transition-all duration-300 cursor-default"
                >
                  {/* Visual Calendar Block */}
                  <div className="flex flex-col items-center justify-center w-12 h-14 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl select-none flex-shrink-0">
                    <span className="text-[8px] font-bold tracking-wider leading-none uppercase">{h.month}</span>
                    <span className="text-lg font-bold leading-none mt-1">{h.dayNum}</span>
                  </div>

                  {/* Holiday Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-800 truncate leading-tight">{h.name}</h4>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mt-1">
                      {h.daysRemaining}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminSummry;