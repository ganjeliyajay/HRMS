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
    TrendingUp
} from 'lucide-react';
import { getAllAttendance } from '../../../store/attendance/attendanceThunk';
import { getEmployees } from '../../../store/employees/EmployeesThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';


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
    } catch (e) {
        const date = new Date(dateInput);
        const istDate = new Date(date.getTime() + (5.5 * 60 * 60 * 1000));
        return istDate.toISOString().split('T')[0];
    }
};


const getCurrentWeekDates = () => {
    const today = new Date();
    const todayISTStr = toISTDateString(today);
    const [year, month, day] = todayISTStr.split('-').map(Number);

    // Create Date at local midnight matching IST day
    const istToday = new Date(year, month - 1, day);
    const dayOfWeek = istToday.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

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
    } catch (e) {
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

    const { attendance, att_loading, att_error } = useSelector(state => state.attendance);
    const { employees } = useSelector(state => state.employee);
    const { department } = useSelector(state => state.department);

    const [searchQuery, setSearchQuery] = useState('');
    const [filterDept, setFilterDept] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        dispatch(getEmployees()).unwrap();
        dispatch(getDepartment()).unwrap();
        dispatch(getAllAttendance()).unwrap();
    }, [dispatch]);

    // Total employees count
    const totalEmployees = employees?.length || 0;

    // Filter today's attendance records in IST
    const todayISTStr = toISTDateString(new Date())

    const todayAttendance = (attendance || []).filter(att => toISTDateString(att?.date) === todayISTStr)

    //    Present / Late / Half Day count
    const presentCount = todayAttendance.filter(att => att?.status === 'present').length
    const lateCount = todayAttendance.filter(att => att?.status === 'late').length
    const halfDayCount = todayAttendance.filter(att => att?.status === 'half_day').length



    // Absent Count
    const absentCount = Math.max(0, totalEmployees - presentCount - lateCount - halfDayCount)

    // Attendance Rate
    const attendanceRate = totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 100) : 0

    // Punctuality Rate 
    const attendedCount = presentCount + lateCount + halfDayCount
    const punctualityRate = attendedCount > 0 ? Math.round((presentCount / attendedCount) * 100) : 0;

    // Today's distribution data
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
    ]

    // Helper: Weekly attendance rate calculation (current week specific dates)
    const getDayRateForDate = (dayISTStr) => {
        if (totalEmployees === 0) {
            return 0;
        }

        const todayISTStr = toISTDateString(new Date());

        if (dayISTStr > todayISTStr) {
            return 0;
        }

        const dayAttendance = (attendance || []).filter(
            att => toISTDateString(att?.date) === dayISTStr
        );

        const dayAttendedCount = dayAttendance.filter(
            att =>
                att?.status === 'present' ||
                att?.status === 'late' ||
                att?.status === 'half_day'
        ).length;

        return Math.round(
            (dayAttendedCount / totalEmployees) * 100
        );
    };

    // Calculate weeklyTrend representing actual attendance rate for current week's dates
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
    }, [attendance, totalEmployees]);

    // Calculate dynamic average target tracking
    const weeklyAverage = weeklyTrend.length > 0
        ? Math.round(
            weeklyTrend.reduce((sum, item) => sum + item.rate, 0) /
            weeklyTrend.length
        )
        : 0;

    const trackingStatus =
        weeklyAverage >= 90 ? "On Track" : "Below Target";

    // Filtered attendance for the table 
    const filteredAttendance = (attendance || []).filter((att) => {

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

        return (
            matchesDepartment &&
            matchesStatus &&
            matchesSearch
        );
    });

    const currentDateString = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Kolkata'
    });

    // Helper: format duration display
    const formatDuration = (data) => {
        if (data?.workingHours !== undefined && data?.workingHours !== null) {
            const hrs = Math.floor(data.workingHours);
            const mins = Math.round((data.workingHours % 1) * 60);
            return `${hrs}h ${mins}m`;
        }
        if (data?.checkIn) {
            return "In Progress";
        }
        return "-";
    };

    // Helper: resolve profile image url or filename safely
    const getProfileImage = (profileImage) => {
        if (!profileImage) {
            return null;
        }

        const isFullUrl =
            profileImage.startsWith('http://') ||
            profileImage.startsWith('https://') ||
            profileImage.startsWith('data:');

        if (isFullUrl) {
            return profileImage;
        }

        const apiImageBase =
            import.meta.env.VITE_API_IMAGE ||
            import.meta.env.VITE_API?.replace('/api', '') ||
            '';

        return `${apiImageBase}/${profileImage}`;
    };

    const employeeAttendanceList = employees.map((employee) => {

        const attendanceRecord = attendance?.find(
            (att) => att.employeeId?._id === employee._id
        );

        return {
            ...employee,
            attendance: attendanceRecord || null,
            attendanceStatus: attendanceRecord?.status || 'absent'
        };
    });


    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-3.5 sm:p-5 lg:p-6 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

            {/* TOP HEADER */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-gray-200/80 gap-3">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex flex-wrap items-center gap-2">
                        <span>Attendance Dashboard</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                            Attendance Overview
                        </span>
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Today is <span className="font-semibold text-gray-700">{currentDateString}</span>. Review staff punctuality, absences, and average check-in logs.
                    </p>
                </div>
            </header>

            {/* KPI STAT CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 pt-5">

                {/* Stat 1: Attendance Rate */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1 min-w-0 flex-1">
                        <span className="text-xs font-semibold text-gray-400 block truncate">Attendance Rate</span>
                        <span className="text-xl sm:text-2xl font-extrabold text-gray-900 block tracking-tight">
                            {attendanceRate}%
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {presentCount} of {totalEmployees} Active Staff
                        </span>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-2.5 sm:p-3 rounded-xl border border-blue-100/50 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 ml-2">
                        <Calendar size={18} className="sm:w-5 sm:h-5" />
                    </div>
                </div>

                {/* Stat 2: Punctuality Rate */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1 min-w-0 flex-1">
                        <span className="text-xs font-semibold text-gray-400 block truncate">Punctuality Rate</span>
                        <span className="text-xl sm:text-2xl font-extrabold text-emerald-600 block tracking-tight">
                            {punctualityRate}%
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {presentCount} out of {presentCount + lateCount + halfDayCount}
                        </span>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-2.5 sm:p-3 rounded-xl border border-emerald-100/50 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 ml-2">
                        <Clock size={18} className="sm:w-5 sm:h-5" />
                    </div>
                </div>

                {/* Stat 3: Late Employees */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1 min-w-0 flex-1">
                        <span className="text-xs font-semibold text-gray-400 block truncate">
                            Late Employees
                        </span>
                        <span className="text-xl sm:text-2xl font-extrabold text-amber-600 block tracking-tight">
                            {lateCount} Staff
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {lateCount} arrived late today
                        </span>
                    </div>
                    <div className="bg-rose-50 text-rose-600 p-2.5 sm:p-3 rounded-xl border border-rose-100/50 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 ml-2">
                        <Clock size={18} className="sm:w-5 sm:h-5" />
                    </div>
                </div>

                {/* Stat 4: Half Day */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1 min-w-0 flex-1">
                        <span className="text-xs font-semibold text-gray-400 block truncate">Half Day</span>
                        <span className="text-xl sm:text-2xl font-extrabold text-violet-600 block tracking-tight">
                            {halfDayCount} Staff
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {halfDayCount} on half day today
                        </span>
                    </div>
                    <div className="bg-violet-50 text-violet-600 p-2.5 sm:p-3 rounded-xl border border-violet-100/50 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 ml-2">
                        <UserX size={18} className="sm:w-5 sm:h-5" />
                    </div>
                </div>
            </section>

            {/* VISUAL CHARTS & BREAKDOWNS ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-5">

                {/* Weekly Attendance Rate Chart */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-100 gap-2">
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-gray-900">Weekly Attendance Rate</h3>
                                <p className="text-[10px] sm:text-xs text-gray-400 font-medium mt-0.5">Corporate attendance rate across Monday-Saturday cycle</p>
                            </div>
                            <span className="self-start sm:self-center text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                                Target 90%
                            </span>
                        </div>

                        {/* Custom Animated Bar Chart */}
                        <div className="mt-8 relative px-1 sm:px-3">
                            <div className="flex justify-between sm:justify-around items-end h-32 sm:h-36 border-b border-gray-100 relative">
                                {/* Horizontal Target Line */}
                                <div className="absolute left-0 right-0 border-t border-dashed border-emerald-400/50 top-[10%] pointer-events-none">
                                    <span className="absolute right-2 -top-2 text-[8px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded">
                                        Target 90%
                                    </span>
                                </div>

                                {weeklyTrend.map((data, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col items-center flex-1 max-w-[40px] sm:max-w-[48px] group cursor-pointer h-full justify-end relative mx-1"
                                    >
                                        {/* Tooltip */}
                                        <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-1.5 bg-gray-900 text-white text-[8px] sm:text-[9px] font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded transition-opacity duration-200 shadow-md z-10 whitespace-nowrap">
                                            {data.rate}%
                                        </div>

                                        {/* Bar */}
                                        <div
                                            className={`w-full rounded-t-md sm:rounded-t-lg transition-all duration-500 ease-out ${data.rate >= 90
                                                ? "bg-gradient-to-t from-emerald-500 to-teal-400"
                                                : data.rate >= 85
                                                    ? "bg-gradient-to-t from-blue-500 to-indigo-400"
                                                    : "bg-gradient-to-t from-amber-500 to-orange-400"
                                                }`}
                                            style={{
                                                height: `${Math.max(data.rate, 4)}%`
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Days Label Row */}
                            <div className="flex justify-between sm:justify-around mt-2">
                                {weeklyTrend.map((data, index) => (
                                    <div key={index} className="flex-1 max-w-[40px] sm:max-w-[48px] text-center mx-1">
                                        <span className="text-[10px] font-bold text-gray-400">
                                            {data.day}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex flex-wrap items-center justify-between text-[10px] font-semibold text-gray-400 uppercase tracking-wide border-t border-gray-50 mt-4 gap-2">
                        <span>Weekly attendance tracking (Avg: {weeklyAverage}%)</span>
                        <span className={trackingStatus === "On Track" ? "text-emerald-500 flex items-center gap-0.5" : "text-amber-500 flex items-center gap-0.5"}>
                            <TrendingUp size={12} />
                            <span>{trackingStatus}</span>
                        </span>
                    </div>
                </div >

                {/* Status breakdown distribution panel */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between" >
                    <div>
                        <div className="pb-4 border-b border-gray-100">
                            <h3 className="text-sm sm:text-base font-bold text-gray-900">Today's Distribution</h3>
                            <p className="text-[10px] sm:text-xs text-gray-400 font-medium mt-0.5">Headcount allocation by active status</p>
                        </div>

                        <div className="mt-6 space-y-4">
                            {attendanceDistribution.map((item, idx) => (
                                <div key={idx} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs font-semibold gap-2">
                                        <span className="text-gray-700 flex items-center gap-1.5 flex-1 min-w-0">
                                            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.color}`} />
                                            <span className="truncate">{item.name}</span>
                                        </span>
                                        <span className="text-gray-900 font-bold ml-2 whitespace-nowrap text-right">{item.count} Staff ({item.percent}%)</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${item.color} rounded-full`}
                                            style={{ width: `${item.percent}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 mt-4 flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                        <Sparkles size={12} className="text-amber-500" />
                        <span>Attendance status overview</span>
                    </div>
                </div >

            </section >

            {/* FILTER PANEL */}
            <section className="pt-5" >
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">

                    {/* Search Field */}
                    <div className="relative w-full md:max-w-xs lg:max-w-sm">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search Name, ID, Designation..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all placeholder-gray-400 text-gray-800 font-medium"
                        />
                    </div>

                    {/* Quick filter dropdowns */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">

                        {/* Department Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1 flex-shrink-0">
                                <Building2 size={12} />
                                <span>Dept:</span>
                            </span>
                            <select
                                value={filterDept}
                                onChange={(e) => setFilterDept(e.target.value)}
                                className="w-full sm:w-auto px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 cursor-pointer"
                            >
                                <option value="all">All Departments</option>
                                {department?.map((dept) => (
                                    <option key={dept._id} value={dept.dep_name}>{dept.dep_name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1 flex-shrink-0">
                                <Filter size={12} />
                                <span>Status:</span>
                            </span>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full sm:w-auto px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 cursor-pointer"
                            >
                                <option value="all">All Statuses</option>
                                <option value="present">Present</option>
                                <option value="late">Late</option>
                                <option value="absent">Absent</option>
                                <option value="half_day">Half Day</option>
                            </select>
                        </div>

                    </div>

                </div>
            </section >

            {/* ATTENDANCE RECORD TABLE */}
            <section className="pt-5" >
                <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left border-collapse min-w-[800px] sm:min-w-[900px]">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                    <th className="py-4 px-6">Employee ID</th>
                                    <th className="py-4 px-6">Name</th>
                                    <th className="py-4 px-6">Department</th>
                                    <th className="py-4 px-6">Check In</th>
                                    <th className="py-4 px-6">Check Out</th>
                                    <th className="py-4 px-6">Duration</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6 text-right w-36">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-150/60">
                                {att_loading ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm font-semibold text-gray-500">
                                            <div className="flex flex-col items-center justify-center gap-2 animate-pulse">
                                                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                                <span>Loading attendance records...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : att_error ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm font-semibold text-red-500">
                                            Failed to load attendance records.
                                        </td>
                                    </tr>
                                ) : filteredAttendance.length > 0 ? (
                                    filteredAttendance.map((data) => (
                                        <tr className="hover:bg-gray-50/70 transition-all duration-200" key={data._id}>

                                            {/* ID */}
                                            <td className="py-3.5 px-6">
                                                <span className="text-xs font-bold font-mono text-gray-500 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                                                    {data?.employeeId?.employeeId || "-"}
                                                </span>
                                            </td>

                                            {/* Employee Profile */}
                                            <td className="py-3.5 px-6">
                                                <div className="flex items-center gap-3">
                                                    {getProfileImage(data?.employeeId?.userId?.profileImage) ? (
                                                        <img
                                                            src={getProfileImage(data.employeeId.userId.profileImage)}
                                                            alt={data?.employeeId?.userId?.name || "Employee"}
                                                            className="w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                                                            {getInitials(data?.employeeId?.userId?.name)}
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-sm font-bold text-gray-900 leading-snug">{data?.employeeId?.userId?.name || "-"}</span>
                                                        <span className="text-[11px] text-gray-400 font-semibold leading-none mt-1">{data?.employeeId?.userId?.email || "-"}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Department */}
                                            <td className="py-3.5 px-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                        <Building2 size={14} />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-700">{data?.employeeId?.department?.dep_name || "-"}</span>
                                                </div>
                                            </td>

                                            {/* Check In */}
                                            <td className="py-3.5 px-6 text-sm font-bold text-gray-800">
                                                {formatTime(data?.checkIn)}
                                            </td>

                                            {/* Check Out */}
                                            <td className="py-3.5 px-6 text-sm font-bold text-gray-800">
                                                {formatTime(data?.checkOut)}
                                            </td>

                                            {/* Duration */}
                                            <td className="py-3.5 px-6 text-sm font-semibold text-gray-500">
                                                {formatDuration(data)}
                                            </td>

                                            {/* Status Badge */}
                                            <td className="py-3.5 px-6">
                                                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${data?.status === 'present' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : data?.status === 'absent' ? 'bg-rose-50 text-rose-700 border-rose-100' : data?.status === 'late' ? 'bg-amber-50 text-amber-700 border-amber-100' : data?.status === 'half_day' ? 'bg-violet-50 text-violet-700 border-violet-100' : 'bg-gray-50 text-gray-700 border-gray-100'}`}>
                                                    {data?.status === 'present' ? "Present" : data?.status === 'absent' ? 'Absent' : data?.status === 'late' ? 'Late' : data?.status === 'half_day' ? 'Half Day' : 'Unknown'}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3.5 px-6 text-right">
                                                <button
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-400 bg-gray-50 border border-gray-200 rounded-xl cursor-not-allowed opacity-60"
                                                    title="Log punch (Functionality coming soon)"
                                                    disabled
                                                >
                                                    <Edit3 size={12} />
                                                    <span>Log punch</span>
                                                </button>
                                            </td>

                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-sm font-semibold text-gray-400">
                                            No attendance records found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section >

        </div >
    );
};

export default AttendanceDashboard;
