import React, { useEffect, useState } from 'react';
import {
    Clock,
    Calendar,
    Activity,
    AlertCircle,
    CheckCircle2,
    Clock3,
    AlertTriangle,
    XCircle,
    Play,
    Square,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { checkIn, checkOut, getMyAttendance, getMyLateSummary } from '../../store/attendance/AttendanceThunk';
import Pagination from '../../components/common/Pagination';

const EmployeeAttendance = () => {

    const { myAttendance, att_loading, myLateSummary } = useSelector(state => state.attendance);
    const dispatch = useDispatch();
    const [currentTime, setCurrentTime] = useState(new Date());

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const getISTDateKey = (dateInput) => {
        if (!dateInput) return '';
        const parsed = new Date(dateInput);
        if (isNaN(parsed.getTime())) return '';
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(parsed);
    };

    const today = getISTDateKey(new Date());

    const todayRecord = (myAttendance || []).find((record) => {
        return getISTDateKey(record.date) === today;
    });

    useEffect(() => {
        dispatch(getMyAttendance());
        dispatch(getMyLateSummary());
    }, [dispatch]);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date())
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    const getWorkingTime = (checkIn) => {
        if (!checkIn || !todayRecord) {
            return "00:00:00";
        }

        const start = new Date(checkIn);

        if (isNaN(start.getTime())) {
            return "00:00:00";
        }

        const end = todayRecord.checkOut
            ? new Date(todayRecord.checkOut)
            : currentTime;

        if (isNaN(end.getTime())) {
            return "00:00:00";
        }

        const diff = Math.max(0, end - start);

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor(
            (diff % (1000 * 60 * 60)) / (1000 * 60)
        );
        const seconds = Math.floor(
            (diff % (1000 * 60)) / 1000
        );

        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    };



    // Calculated status values representing today's shift
    const todayStatus = todayRecord?.status || 'not_marked';
    const todayInTime = todayRecord?.checkIn || null;
    const todayOutTime = todayRecord?.checkOut || null;
    const todayWorkingHours = todayRecord?.workingHours ?? '0.00';

    const hasCheckedIn = !!todayRecord;
    const hasCheckedOut = !!todayRecord?.checkOut;

    // Helper config for status rendering (backend stores lowercase values)
    const getStatusConfig = (status) => {
        const normalized = typeof status === 'string' ? status.toLowerCase().trim() : '';
        switch (normalized) {
            case "present":
                return {
                    icon: CheckCircle2,
                    text: "Present",
                    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
                };

            case "late":
                return {
                    icon: Clock3,
                    text: "Late",
                    color: "bg-amber-50 text-amber-700 border-amber-100",
                };

            case "half_day":
            case "half day":
                return {
                    icon: AlertTriangle,
                    text: "Half Day",
                    color: "bg-orange-50 text-orange-700 border-orange-100",
                };

            case "absent":
                return {
                    icon: XCircle,
                    text: "Absent",
                    color: "bg-rose-50 text-rose-700 border-rose-100",
                };

            default:
                return {
                    icon: Clock3,
                    text: "Not Checked In",
                    color: "bg-gray-50 text-gray-500 border-gray-200",
                };
        }
    };

    const formatTime = (date) => {
        if (!date) return "--";
        const parsed = new Date(date);
        if (isNaN(parsed.getTime())) return "--";

        return parsed.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    const formatDate = (date) => {
        if (!date) return "--";
        const parsed = new Date(date);
        if (isNaN(parsed.getTime())) return "--";

        return parsed.toLocaleDateString("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };



    const handleCheckIn = async () => {
        try {
            await dispatch(checkIn()).unwrap()
            await dispatch(getMyAttendance()).unwrap()
        } catch {
            // error handled by Redux state
        }
    }
    const handleCheckOut = async () => {
        try {
            await dispatch(checkOut()).unwrap()
            await dispatch(getMyAttendance()).unwrap()
        } catch {
            // error handled by Redux state
        }
    }

    const currentStatusConfig = getStatusConfig(todayStatus || 'Absent');
    const StatusIcon = currentStatusConfig.icon;
    const paginatedAttendance = (myAttendance || []).slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto w-full selection:bg-indigo-600 selection:text-white">
            {/* Top Page Header */}
            <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4 mb-6">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>My Attendance</span>
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-indigo-100">
                            Shift Log
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Record your attendance details and review shift records.
                    </p>
                </div>
            </header>

            {/* Main Grid: Shift Widget & Companion Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                {/* Today's Attendance Widget Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between relative overflow-hidden lg:col-span-2">
                    <div>
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <Activity size={18} className="text-indigo-600 animate-pulse" />
                                <h3 className="text-base font-extrabold text-gray-900">Today's Attendance</h3>
                            </div>
                            <span className="text-xs font-mono font-bold text-gray-700 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                                {getWorkingTime(todayRecord?.checkIn)}
                            </span>
                        </div>

                        {/* Status Information List */}
                        <div className="py-6 space-y-4 max-w-md">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Status</span>
                                <span className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${currentStatusConfig.color}`}>
                                    <StatusIcon size={14} />
                                    <span>{currentStatusConfig.text}</span>
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Check In</span>
                                <span className="text-sm font-mono font-bold text-gray-800 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                    {formatTime(todayInTime) || '--'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Check Out</span>
                                <span className="text-sm font-mono font-bold text-gray-800 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                    {formatTime(todayOutTime) || '--'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Working Hours</span>
                                <span className="text-sm font-mono font-bold text-gray-800 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                                    {todayWorkingHours || '00:00'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-5">
                        <button
                            onClick={handleCheckIn}
                            disabled={hasCheckedIn || att_loading}
                            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-2xs border ${hasCheckedIn || att_loading ? 'bg-gray-300 border-gray-400 cursor-not-allowed' : 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700 hover:scale-[1.01] cursor-pointer'}`}
                        >
                            <Play size={16} className="fill-current" />
                            <span>{att_loading ? "Checking In..." : "Check In"}</span>
                        </button>

                        <button
                            onClick={handleCheckOut}
                            disabled={!hasCheckedIn || hasCheckedOut || att_loading}
                            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-2xs border ${!hasCheckedIn || hasCheckedOut || att_loading
                                ? 'bg-gray-300 border-gray-400 cursor-not-allowed'
                                : 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700 hover:scale-[1.01] cursor-pointer'
                                }`}
                        >
                            <Square size={16} className="fill-current" />
                            <span>{att_loading ? "Checking Out..." : "Check Out"}</span>
                        </button>
                    </div>
                </div>

                {/* Shift Policy & Late Punctuality Companion Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                <Clock size={16} className="text-indigo-600" />
                                <span>Punctuality & Grace Status</span>
                            </h3>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                (myLateSummary?.lateCount ?? 0) > (myLateSummary?.allowedGraceLimit ?? 3)
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                                {myLateSummary?.penaltyStatus || 'Good Standing'}
                            </span>
                        </div>

                        {/* Late Stats Grid */}
                        <div className="grid grid-cols-3 gap-2 py-3">
                            <div className="p-2.5 bg-gray-50 rounded-xl text-center border border-gray-150">
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Late Count</span>
                                <span className="text-lg font-extrabold text-gray-900 block mt-0.5">{myLateSummary?.lateCount ?? 0}</span>
                            </div>
                            <div className="p-2.5 bg-gray-50 rounded-xl text-center border border-gray-150">
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Grace Limit</span>
                                <span className="text-lg font-extrabold text-blue-600 block mt-0.5">{myLateSummary?.allowedGraceLimit ?? 3}</span>
                            </div>
                            <div className="p-2.5 bg-gray-50 rounded-xl text-center border border-gray-150">
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Grace Left</span>
                                <span className="text-lg font-extrabold text-emerald-600 block mt-0.5">{myLateSummary?.remainingGrace ?? 3}</span>
                            </div>
                        </div>

                        <ul className="text-xs font-semibold text-gray-500 space-y-2 pt-2">
                            <li className="flex items-start gap-2">
                                <span className="text-emerald-500 mt-0.5">•</span>
                                <span>Standard full shift target is <strong>9.00 working hours</strong>.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-amber-500 mt-0.5">•</span>
                                <span>Up to <strong>{myLateSummary?.allowedGraceLimit ?? 3} late check-ins</strong> are permitted monthly under grace policy.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-indigo-500 mt-0.5">•</span>
                                <span>Subsequent late check-ins issue an <strong>informational warning</strong> without automatic monetary deductions.</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mt-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-start gap-2.5">
                        <AlertCircle size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
                        <span className="text-[10px] text-indigo-700 font-bold leading-normal">
                            Always execute Check Out before departing to log your shift accurately.
                        </span>
                    </div>
                </div>
            </div>

            {/* Attendance History Section */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs overflow-hidden flex flex-col w-full">
                <div className="flex items-center justify-between pb-5 border-b border-gray-100 mb-4">
                    <div>
                        <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                            <Calendar size={18} className="text-indigo-600" />
                            <span>Attendance History</span>
                        </h3>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">Logs of your past check-in and check-out intervals</p>
                    </div>
                </div>

                {/* Scrollable Responsive Table container */}
                <div className="overflow-x-auto -mx-6">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <th className="py-3 px-6">Date</th>
                                <th className="py-3 px-6">In</th>
                                <th className="py-3 px-6">Out</th>
                                <th className="py-3 px-6">Hours</th>
                                <th className="py-3 px-6">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100/80">
                            {myAttendance.length > 0 ? (paginatedAttendance.map((record, index) => {
                                const statusConfig = getStatusConfig(record.status);
                                const StatusIcon = statusConfig.icon;

                                return (
                                    <tr key={index} className="hover:bg-gray-50/30 transition-colors">
                                        <td className="py-3.5 px-6 font-semibold text-gray-800 text-sm">
                                            {formatDate(record.date)}
                                        </td>
                                        <td className="py-3.5 px-6 text-xs font-mono font-bold text-gray-700">
                                            {formatTime(record.checkIn)}
                                        </td>
                                        <td className="py-3.5 px-6 text-xs font-mono font-bold text-gray-700">
                                            {formatTime(record.checkOut)}
                                        </td>
                                        <td className="py-3.5 px-6 text-sm text-gray-650 font-mono font-bold">
                                            {record.workingHours ?? "0.00"}
                                        </td>
                                        <td className="py-3.5 px-6 text-sm font-mono font-bold">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${statusConfig.color}`}>
                                                <StatusIcon size={14} />
                                                <span>{statusConfig.text}</span>
                                            </span>
                                        </td>

                                    </tr>
                                );
                            })) : (<tr>
                                <td colSpan="5" className="py-3.5 px-6 bg-transparent mt-20 mb-20 text-center text-sm text-gray-650 font-mono font-bold">
                                    No attendance records found.
                                </td>
                            </tr>)}
                        </tbody>
                    </table>
                </div>

                {/* Integrated Pagination Component */}
                <Pagination
                    currentPage={currentPage}
                    totalRecords={(myAttendance || []).length}
                    pageSize={pageSize}
                    onPageChange={(page) => setCurrentPage(page)}
                    onPageSizeChange={(newSize) => setPageSize(newSize)}
                    pageSizeOptions={[5, 10, 20]}
                />
            </div>
            
        </div >
        
    );
};

export default EmployeeAttendance;