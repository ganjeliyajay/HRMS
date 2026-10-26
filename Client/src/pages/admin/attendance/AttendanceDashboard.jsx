import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Calendar,
  Clock,
  UserX,
  Search,
  Filter,
  Edit3,
  Building2,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Settings,
  AlertCircle,
  X,
  FileText,
  Check,
  RotateCcw
} from 'lucide-react';
import {
  getAllAttendance,
  getLatePolicy,
  updateLatePolicy,
  getAdminLateTracking,
  waivePenalty
} from '../../../store/attendance/AttendanceThunk';
import { getEmployees } from '../../../store/employees/EmployeesThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import Pagination from '../../../components/common/Pagination';

const toISTDateString = (dateInput) => {
  if (!dateInput) return '';
  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(date);
  } catch {
    const date = new Date(dateInput);
    const istDate = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
    return istDate.toISOString().split('T')[0];
  }
};

const getCurrentWeekDates = () => {
  const today = new Date();
  const todayISTStr = toISTDateString(today);
  const [year, month, day] = todayISTStr.split('-').map(Number);

  const istToday = new Date(year, month - 1, day);
  const dayOfWeek = istToday.getDay();

  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(istToday);
  monday.setDate(istToday.getDate() + distanceToMonday);

  const weekDates = [];
  for (let i = 0; i < 6; i++) {
    const nextDay = new Date(monday);
    nextDay.setDate(monday.getDate() + i);
    weekDates.push(nextDay);
  }
  return weekDates;
};

const formatTime = (dateInput) => {
  if (!dateInput) return '-';
  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    });
  } catch {
    return '-';
  }
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name[0].toUpperCase();
};

const AttendanceDashboard = () => {
  const dispatch = useDispatch();

  const {
    attendance,
    att_loading,
    latePolicy,
    adminLateTracking
  } = useSelector((state) => state.attendance);

  const { employees } = useSelector((state) => state.employee);
  const { department } = useSelector((state) => state.department);

  // Tab: 'records' | 'late-policy'
  const [activeTab, setActiveTab] = useState('records');

  // Filter & Search for Records
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Pagination for Attendance Records
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Late Tracking Controls
  const currentISTDate = new Date();
  const [lateMonth, setLateMonth] = useState(currentISTDate.getMonth() + 1);
  const [lateYear, setLateYear] = useState(currentISTDate.getFullYear());
  const [lateSearch, setLateSearch] = useState('');
  const [latePage, setLatePage] = useState(1);
  const [latePageSize, setLatePageSize] = useState(10);

  // Policy Modal
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyForm, setPolicyForm] = useState({
    monthlyGraceLimit: 3,
    penaltyType: 'warning',
    penaltyAmount: 0,
    description: ''
  });
  const [isUpdatingPolicy, setIsUpdatingPolicy] = useState(false);

  // Waive Penalty Modal
  const [isWaiveModalOpen, setIsWaiveModalOpen] = useState(false);
  const [waivingPenalty, setWaivingPenalty] = useState(null);
  const [waiverReason, setWaiverReason] = useState('');
  const [isWaiving, setIsWaiving] = useState(false);

  const [toast, setToast] = useState(null);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    dispatch(getEmployees());
    dispatch(getDepartment());
    dispatch(getAllAttendance());
    dispatch(getLatePolicy());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getAdminLateTracking({ month: lateMonth, year: lateYear }));
  }, [dispatch, lateMonth, lateYear]);

  useEffect(() => {
    if (latePolicy) {
      setPolicyForm({
        monthlyGraceLimit: latePolicy.monthlyGraceLimit ?? 3,
        penaltyType: latePolicy.penaltyType ?? 'warning',
        penaltyAmount: latePolicy.penaltyAmount ?? 0,
        description: latePolicy.description ?? ''
      });
    }
  }, [latePolicy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterDept, filterStatus]);

  useEffect(() => {
    setLatePage(1);
  }, [lateSearch, lateMonth, lateYear]);

  // Total employees count
  const totalEmployees = employees?.length || 0;

  // Filter today's attendance records in IST
  const todayISTStr = toISTDateString(new Date());
  const todayAttendance = (attendance || []).filter(
    (att) => toISTDateString(att?.date) === todayISTStr
  );

  const presentCount = todayAttendance.filter((att) => att?.status === 'present').length;
  const lateCount = todayAttendance.filter((att) => att?.status === 'late').length;
  const halfDayCount = todayAttendance.filter((att) => att?.status === 'half_day').length;
  const absentCount = Math.max(0, totalEmployees - presentCount - lateCount - halfDayCount);

  const attendanceRate = totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 100) : 0;
  const attendedCount = presentCount + lateCount + halfDayCount;
  const punctualityRate = attendedCount > 0 ? Math.round((presentCount / attendedCount) * 100) : 0;

  const attendanceDistribution = [
    {
      name: 'Present (On-Time)',
      count: presentCount,
      percent: totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 100) : 0,
      color: 'bg-emerald-500'
    },
    {
      name: 'Late',
      count: lateCount,
      percent: totalEmployees > 0 ? Math.round((lateCount / totalEmployees) * 100) : 0,
      color: 'bg-yellow-500'
    },
    {
      name: 'Half Day',
      count: halfDayCount,
      percent: totalEmployees > 0 ? Math.round((halfDayCount / totalEmployees) * 100) : 0,
      color: 'bg-blue-500'
    },
    {
      name: 'Absent',
      count: absentCount,
      percent: totalEmployees > 0 ? Math.round((absentCount / totalEmployees) * 100) : 0,
      color: 'bg-red-500'
    }
  ];

  const getDayRateForDate = React.useCallback(
    (dayISTStr) => {
      if (totalEmployees === 0) return 0;
      const todayStr = toISTDateString(new Date());
      if (dayISTStr > todayStr) return 0;

      const dayAttendance = (attendance || []).filter(
        (att) => toISTDateString(att?.date) === dayISTStr
      );
      const dayAttendedCount = dayAttendance.filter(
        (att) =>
          att?.status === 'present' ||
          att?.status === 'late' ||
          att?.status === 'half_day'
      ).length;

      return Math.round((dayAttendedCount / totalEmployees) * 100);
    },
    [attendance, totalEmployees]
  );

  const weeklyTrend = useMemo(() => {
    const weekDates = getCurrentWeekDates();
    return [
      { day: 'Mon', rate: getDayRateForDate(toISTDateString(weekDates[0])) },
      { day: 'Tue', rate: getDayRateForDate(toISTDateString(weekDates[1])) },
      { day: 'Wed', rate: getDayRateForDate(toISTDateString(weekDates[2])) },
      { day: 'Thu', rate: getDayRateForDate(toISTDateString(weekDates[3])) },
      { day: 'Fri', rate: getDayRateForDate(toISTDateString(weekDates[4])) },
      { day: 'Sat', rate: getDayRateForDate(toISTDateString(weekDates[5])) }
    ];
  }, [getDayRateForDate]);

  const weeklyAverage =
    weeklyTrend.length > 0
      ? Math.round(weeklyTrend.reduce((sum, item) => sum + item.rate, 0) / weeklyTrend.length)
      : 0;

  // Filtered attendance for records table
  const filteredAttendance = useMemo(() => {
    return (attendance || []).filter((att) => {
      const departmentName = att?.employeeId?.department?.dep_name || '';
      const status = att?.status || '';
      const employeeName = att?.employeeId?.userId?.name || '';
      const employeeId = att?.employeeId?.employeeId || '';
      const email = att?.employeeId?.userId?.email || '';
      const designation = att?.employeeId?.designation || '';

      const search = searchQuery.toLowerCase().trim();

      const matchesDepartment =
        filterDept === 'all' ||
        departmentName.toLowerCase().includes(filterDept.toLowerCase());

      const matchesStatus =
        filterStatus === 'all' ||
        status.toLowerCase().includes(filterStatus.toLowerCase());

      const matchesSearch =
        search === '' ||
        employeeName.toLowerCase().includes(search) ||
        employeeId.toLowerCase().includes(search) ||
        email.toLowerCase().includes(search) ||
        designation.toLowerCase().includes(search);

      return matchesDepartment && matchesStatus && matchesSearch;
    });
  }, [attendance, searchQuery, filterDept, filterStatus]);

  const paginatedAttendance = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAttendance.slice(start, start + pageSize);
  }, [filteredAttendance, currentPage, pageSize]);

  // Filtered late tracking records
  const filteredLateTracking = useMemo(() => {
    const trackingList = adminLateTracking?.tracking || [];
    return trackingList.filter((item) => {
      const q = lateSearch.toLowerCase().trim();
      const name = item.employee?.userId?.name || '';
      const empId = item.employee?.employeeId || '';
      const dept = item.employee?.department?.dep_name || '';

      return !q || name.toLowerCase().includes(q) || empId.toLowerCase().includes(q) || dept.toLowerCase().includes(q);
    });
  }, [adminLateTracking, lateSearch]);

  const paginatedLateTracking = useMemo(() => {
    const start = (latePage - 1) * latePageSize;
    return filteredLateTracking.slice(start, start + latePageSize);
  }, [filteredLateTracking, latePage, latePageSize]);

  const currentDateString = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Kolkata'
  });

  const getProfileImage = (profileImage) => {
    if (!profileImage) return null;
    const isFullUrl =
      profileImage.startsWith('http://') ||
      profileImage.startsWith('https://') ||
      profileImage.startsWith('data:');

    if (isFullUrl) return profileImage;
    const apiImageBase =
      import.meta.env.VITE_API_IMAGE ||
      import.meta.env.VITE_API?.replace('/api', '') ||
      '';
    return `${apiImageBase}/${profileImage}`;
  };

  // Handle Save Policy
  const handleSavePolicy = async (e) => {
    e.preventDefault();
    setIsUpdatingPolicy(true);
    try {
      await dispatch(
        updateLatePolicy({
          monthlyGraceLimit: Number(policyForm.monthlyGraceLimit),
          penaltyType: policyForm.penaltyType,
          penaltyAmount: Number(policyForm.penaltyAmount),
          description: policyForm.description.trim()
        })
      ).unwrap();
      showNotification('Attendance late check-in policy updated successfully!');
      setIsPolicyModalOpen(false);
      dispatch(getLatePolicy());
      dispatch(getAdminLateTracking({ month: lateMonth, year: lateYear }));
    } catch (err) {
      showNotification(err?.message || 'Failed to update late policy', 'error');
    } finally {
      setIsUpdatingPolicy(false);
    }
  };

  // Handle Waive Penalty
  const handleWaivePenalty = async (e) => {
    e.preventDefault();
    if (!waivingPenalty) return;
    setIsWaiving(true);
    try {
      await dispatch(
        waivePenalty({
          id: waivingPenalty._id,
          waiverReason: waiverReason.trim() || 'Admin approved waiver'
        })
      ).unwrap();
      showNotification('Penalty/warning waived successfully!');
      setIsWaiveModalOpen(false);
      setWaivingPenalty(null);
      setWaiverReason('');
      dispatch(getAdminLateTracking({ month: lateMonth, year: lateYear }));
    } catch (err) {
      showNotification(err?.message || 'Failed to waive penalty', 'error');
    } finally {
      setIsWaiving(false);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="text-emerald-400" />
          ) : (
            <AlertCircle size={18} className="text-rose-400" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-gray-200/80 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex flex-wrap items-center gap-2">
            <span>Attendance & Shift Management</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
              Admin Workspace
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Today is <span className="font-semibold text-gray-700">{currentDateString}</span>. Review staff punctuality, shift check-ins, and late arrival policies.
          </p>
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 p-1 rounded-xl shadow-xs">
          <button
            onClick={() => setActiveTab('records')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'records'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Daily Attendance Records
          </button>
          <button
            onClick={() => setActiveTab('late-policy')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'late-policy'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            Late Policy & Tracking
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* TAB 1: DAILY ATTENDANCE RECORDS */}
      {/* ========================================================================= */}
      {activeTab === 'records' && (
        <>
          {/* KPI STAT CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-xs font-semibold text-gray-400 block truncate">Attendance Rate</span>
                <span className="text-xl sm:text-2xl font-extrabold text-gray-900 block tracking-tight">
                  {attendanceRate}%
                </span>
                <span className="text-[10px] text-gray-500 font-medium block truncate">
                  {presentCount} of {totalEmployees} Active Staff
                </span>
              </div>
              <div className="bg-blue-50 text-blue-600 p-2.5 sm:p-3 rounded-xl border border-blue-100/50 flex-shrink-0">
                <Calendar size={18} />
              </div>
            </div>

            <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-xs font-semibold text-gray-400 block truncate">Punctuality Rate</span>
                <span className="text-xl sm:text-2xl font-extrabold text-emerald-600 block tracking-tight">
                  {punctualityRate}%
                </span>
                <span className="text-[10px] text-gray-500 font-medium block truncate">
                  {presentCount} on time today
                </span>
              </div>
              <div className="bg-emerald-50 text-emerald-600 p-2.5 sm:p-3 rounded-xl border border-emerald-100/50 flex-shrink-0">
                <Clock size={18} />
              </div>
            </div>

            <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-xs font-semibold text-gray-400 block truncate">Late Arrivals</span>
                <span className="text-xl sm:text-2xl font-extrabold text-amber-600 block tracking-tight">
                  {lateCount} Staff
                </span>
                <span className="text-[10px] text-gray-500 font-medium block truncate">
                  Arrived after 09:30 AM IST
                </span>
              </div>
              <div className="bg-amber-50 text-amber-600 p-2.5 sm:p-3 rounded-xl border border-amber-100/50 flex-shrink-0">
                <Clock size={18} />
              </div>
            </div>

            <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-xs font-semibold text-gray-400 block truncate">Half Day / Leave</span>
                <span className="text-xl sm:text-2xl font-extrabold text-violet-600 block tracking-tight">
                  {halfDayCount} Staff
                </span>
                <span className="text-[10px] text-gray-500 font-medium block truncate">
                  Logged half shift today
                </span>
              </div>
              <div className="bg-violet-50 text-violet-600 p-2.5 sm:p-3 rounded-xl border border-violet-100/50 flex-shrink-0">
                <UserX size={18} />
              </div>
            </div>
          </section>

          {/* ATTENDANCE DISTRIBUTION & TRENDS */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Weekly Attendance Rate Trend</h3>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">Current week Monday to Saturday actual rates</p>
                  </div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                    Avg: {weeklyAverage}%
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2 pt-5">
                  {weeklyTrend.map((item, index) => (
                    <div key={index} className="flex flex-col items-center gap-2">
                      <div className="w-full bg-gray-100 h-24 rounded-xl flex items-end p-1 justify-center">
                        <div
                          className="w-full bg-blue-600 rounded-lg transition-all duration-500"
                          style={{ height: `${Math.max(item.rate, 6)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-700">{item.day}</span>
                      <span className="text-[10px] font-semibold text-gray-400">{item.rate}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="pb-4 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900">Today's Shift Distribution</h3>
                  <p className="text-xs text-gray-400 font-medium mt-0.5">Live headcount status</p>
                </div>
                <div className="space-y-3 pt-4">
                  {attendanceDistribution.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-gray-700">{item.name}</span>
                        <span className="text-gray-900 font-bold">{item.count} ({item.percent}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* FILTER PANEL */}
          <section className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by Employee Name, ID, or Designation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-250 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-blue-500 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs">
                <Building2 size={13} className="text-gray-400" />
                <span className="font-semibold text-gray-500">Dept:</span>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {department?.map((dept) => (
                    <option key={dept._id} value={dept.dep_name}>
                      {dept.dep_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs">
                <Filter size={13} className="text-gray-400" />
                <span className="font-semibold text-gray-500">Status:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                  <option value="half_day">Half Day</option>
                </select>
              </div>
            </div>
          </section>

          {/* ATTENDANCE RECORD TABLE */}
          <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Employee ID</th>
                    <th className="py-3.5 px-6">Name</th>
                    <th className="py-3.5 px-6">Department</th>
                    <th className="py-3.5 px-6">Check In</th>
                    <th className="py-3.5 px-6">Check Out</th>
                    <th className="py-3.5 px-6">Duration</th>
                    <th className="py-3.5 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {att_loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-sm font-semibold text-gray-500">
                        Loading attendance records...
                      </td>
                    </tr>
                  ) : filteredAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-sm font-semibold text-gray-400">
                        No attendance records match your search or filter criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedAttendance.map((data) => (
                      <tr key={data._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3.5 px-6">
                          <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
                            {data?.employeeId?.employeeId || '-'}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-2.5">
                            {getProfileImage(data?.employeeId?.userId?.profileImage) ? (
                              <img
                                src={getProfileImage(data.employeeId.userId.profileImage)}
                                alt={data?.employeeId?.userId?.name}
                                className="w-8 h-8 rounded-full object-cover border border-gray-200"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                                {getInitials(data?.employeeId?.userId?.name)}
                              </div>
                            )}
                            <div>
                              <span className="text-sm font-bold text-gray-900 block leading-tight">
                                {data?.employeeId?.userId?.name || 'Staff'}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium">
                                {data?.employeeId?.designation || data?.employeeId?.userId?.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-xs font-semibold text-gray-700">
                          {data?.employeeId?.department?.dep_name || 'General'}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-xs font-bold text-gray-800">
                          {formatTime(data?.checkIn)}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-xs font-bold text-gray-800">
                          {formatTime(data?.checkOut)}
                        </td>
                        <td className="py-3.5 px-6 text-xs font-extrabold text-gray-900">
                          {data?.workingHours || '0.00'} hrs
                        </td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                              data?.status === 'present'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : data?.status === 'late'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : data?.status === 'half_day'
                                ? 'bg-violet-50 text-violet-700 border-violet-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {data?.status || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Integrated Pagination Component */}
            <Pagination
              currentPage={currentPage}
              totalRecords={filteredAttendance.length}
              pageSize={pageSize}
              onPageChange={(page) => setCurrentPage(page)}
              onPageSizeChange={(newSize) => setPageSize(newSize)}
            />
          </section>
        </>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LATE CHECK-IN POLICY & EMPLOYEE TRACKING */}
      {/* ========================================================================= */}
      {activeTab === 'late-policy' && (
        <>
          {/* Policy Overview Card */}
          <section className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-150 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Late Arrival Policy & Shift Configuration
                  </h3>
                  <p className="text-xs text-gray-400 font-medium">
                    Configured rules applied to attendance check-ins across the organization
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsPolicyModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Settings size={14} />
                <span>Configure Policy</span>
              </button>
            </div>

            {/* Configured Thresholds Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
              <div className="p-4 bg-gray-50 border border-gray-200/80 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Expected Check-In
                </span>
                <span className="text-xl font-extrabold text-gray-900 block mt-1 font-mono">
                  {latePolicy?.workStartTime || '09:00'} AM IST
                </span>
                <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
                  Standard shift start
                </span>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200/80 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Grace Arrival Window
                </span>
                <span className="text-xl font-extrabold text-blue-600 block mt-1 font-mono">
                  Up to {latePolicy?.graceCheckInTime || '09:30'} AM
                </span>
                <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
                  Check-ins before this are Present
                </span>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200/80 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Monthly Grace Allowance
                </span>
                <span className="text-xl font-extrabold text-amber-600 block mt-1">
                  {latePolicy?.monthlyGraceLimit ?? 3} Check-ins / mo
                </span>
                <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
                  Allowed before warning / penalty
                </span>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200/80 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Policy Consequence
                </span>
                <span className="text-base font-extrabold text-indigo-700 block mt-1 capitalize">
                  {latePolicy?.penaltyType === 'warning'
                    ? 'Advisory Warning'
                    : latePolicy?.penaltyType?.replace('_', ' ') || 'Warning'}
                </span>
                <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
                  {latePolicy?.penaltyType === 'monetary_deduction' && latePolicy?.penaltyAmount > 0
                    ? `₹${latePolicy.penaltyAmount} per incident exceeding grace`
                    : 'No automatic salary deduction (Advisory Only)'}
                </span>
              </div>
            </div>

            {/* Description note */}
            <div className="mt-4 p-3 bg-blue-50/50 border border-blue-100 rounded-xl flex items-start gap-2.5 text-xs text-gray-700">
              <Sparkles size={16} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-gray-900">Current Rule Summary: </span>
                <span>{latePolicy?.description || 'Employees are allowed up to 3 late check-ins per month without penalty. Subsequent late check-ins trigger an informational warning.'}</span>
              </div>
            </div>
          </section>

          {/* Month & Search Bar for Tracking */}
          <section className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search staff by name or employee ID..."
                value={lateSearch}
                onChange={(e) => setLateSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-250 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-blue-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-gray-500">Tracking Period:</span>
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs">
                <select
                  value={lateMonth}
                  onChange={(e) => setLateMonth(Number(e.target.value))}
                  className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
                >
                  {monthNames.map((name, idx) => (
                    <option key={idx} value={idx + 1}>
                      {name}
                    </option>
                  ))}
                </select>
                <select
                  value={lateYear}
                  onChange={(e) => setLateYear(Number(e.target.value))}
                  className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer border-l border-gray-200 pl-1.5"
                >
                  {[2025, 2026, 2027].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Employee-wise Late Tracking Table */}
          <section className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Employee</th>
                    <th className="py-3.5 px-6">Department</th>
                    <th className="py-3.5 px-6">Present Days</th>
                    <th className="py-3.5 px-6">Late Arrivals</th>
                    <th className="py-3.5 px-6">Grace Remaining</th>
                    <th className="py-3.5 px-6">Policy Status</th>
                    <th className="py-3.5 px-6 text-right">Penalties / Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {filteredLateTracking.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs font-semibold text-gray-400">
                        No late tracking records found for this period.
                      </td>
                    </tr>
                  ) : (
                    paginatedLateTracking.map((item) => {
                      const emp = item.employee;
                      const empName = emp?.userId?.name || 'Staff Member';
                      const empId = emp?.employeeId || 'EMP';
                      const deptName = emp?.department?.dep_name || 'General';
                      const isExceeded = item.lateCount > (latePolicy?.monthlyGraceLimit ?? 3);

                      return (
                        <tr key={emp._id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                                {getInitials(empName)}
                              </div>
                              <div>
                                <span className="text-sm font-bold text-gray-900 block leading-tight">
                                  {empName}
                                </span>
                                <span className="text-[10px] font-mono text-gray-400">
                                  {empId}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-6 text-xs font-semibold text-gray-700">
                            {deptName}
                          </td>

                          <td className="py-4 px-6 text-xs font-extrabold text-emerald-600">
                            {item.presentCount} Days
                          </td>

                          <td className="py-4 px-6">
                            <span
                              className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                                item.lateCount > 0 ? 'bg-amber-50 text-amber-700 font-mono' : 'text-gray-500'
                              }`}
                            >
                              {item.lateCount} Days
                            </span>
                          </td>

                          <td className="py-4 px-6 text-xs font-bold text-gray-700">
                            {item.remainingGrace} of {latePolicy?.monthlyGraceLimit ?? 3}
                          </td>

                          <td className="py-4 px-6">
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                                isExceeded
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {isExceeded ? 'Grace Limit Exceeded' : 'Good Standing'}
                            </span>
                          </td>

                          <td className="py-4 px-6 text-right">
                            {item.penalties && item.penalties.length > 0 ? (
                              <div className="flex items-center justify-end gap-1.5">
                                {item.penalties.map((pen) => (
                                  <span key={pen._id}>
                                    {pen.status === 'Applied' ? (
                                      pen.isDeductedInPayroll ? (
                                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                                          Deducted in Payroll
                                        </span>
                                      ) : (
                                        <button
                                          onClick={() => {
                                            setWaivingPenalty(pen);
                                            setIsWaiveModalOpen(true);
                                          }}
                                          className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-700 text-[11px] font-bold hover:bg-amber-100 transition-colors cursor-pointer"
                                          title="Waive Warning"
                                        >
                                          Waive Notice
                                        </button>
                                      )
                                    ) : (
                                      <span
                                        className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md"
                                        title={pen.waiverReason ? `Reason: ${pen.waiverReason}` : 'Waived'}
                                      >
                                        Waived
                                      </span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 font-medium">None</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={latePage}
              totalRecords={filteredLateTracking.length}
              pageSize={latePageSize}
              onPageChange={(page) => setLatePage(page)}
              onPageSizeChange={(newSize) => setLatePageSize(newSize)}
            />
          </section>
        </>
      )}

      {/* ========================================================================= */}
      {/* CONFIGURE POLICY MODAL */}
      {/* ========================================================================= */}
      {isPolicyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 pb-4 border-b border-gray-150 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Settings size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Configure Late Policy</h3>
                  <p className="text-xs text-gray-400 font-medium">Organization-wide attendance rules</p>
                </div>
              </div>
              <button
                onClick={() => setIsPolicyModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePolicy} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Monthly Grace Allowance (Allowed Late Arrivals)
                </label>
                <input
                  type="number"
                  min="0"
                  max="31"
                  required
                  value={policyForm.monthlyGraceLimit}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, monthlyGraceLimit: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-blue-500"
                />
                <span className="text-[11px] text-gray-400 block mt-1">
                  Number of check-ins between 09:00 and 09:30 allowed without triggering a notice.
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Penalty / Consequence Type
                </label>
                <select
                  value={policyForm.penaltyType}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, penaltyType: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="warning">Informational Warning (Advisory Notice)</option>
                  <option value="leave_deduction">Leave Deduction (Half-day Quota)</option>
                  <option value="attendance_deduction">Attendance Deduction</option>
                  <option value="monetary_deduction">Monetary Deduction</option>
                </select>
              </div>

              {policyForm.penaltyType === 'monetary_deduction' && (
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                    Deduction Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={policyForm.penaltyAmount}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, penaltyAmount: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-bold text-gray-800 outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Policy Description / Notice to Employees
                </label>
                <textarea
                  rows="3"
                  value={policyForm.description}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-medium text-gray-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setIsPolicyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPolicy}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingPolicy ? 'Saving...' : 'Save Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* WAIVE PENALTY MODAL */}
      {/* ========================================================================= */}
      {isWaiveModalOpen && waivingPenalty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 pb-4 border-b border-gray-150 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                  <RotateCcw size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Waive Warning / Penalty</h3>
                  <p className="text-xs text-gray-400 font-medium">Admin exception override</p>
                </div>
              </div>
              <button
                onClick={() => setIsWaiveModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleWaivePenalty} className="p-6 space-y-4">
              <p className="text-xs text-gray-600 leading-relaxed">
                You are waiving the late arrival notice issued on{' '}
                <span className="font-bold text-gray-900">
                  {new Date(waivingPenalty.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </span>
                .
              </p>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Reason for Waiver <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows="3"
                  placeholder="e.g. Medical emergency verified, transportation disruption approved..."
                  value={waiverReason}
                  onChange={(e) => setWaiverReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-medium text-gray-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setIsWaiveModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isWaiving}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isWaiving ? 'Waiving...' : 'Confirm Waiver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceDashboard;
