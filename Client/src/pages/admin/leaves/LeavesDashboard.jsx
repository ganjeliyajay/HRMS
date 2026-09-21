import React, { useEffect, useState } from 'react';
import {
    CalendarDays,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    FileText,
    Building2,
    User,
    X,
    AlertCircle,
    Check,
    Briefcase,
    Sparkles,
    Calendar,
    ArrowUpRight
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { approveLeave, getAllLeaves, rejectLeave } from '../../../store/leaves/LeaveThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';

const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Unpaid Leave'];

const LeavesDashboard = () => {
    const dispatch = useDispatch();
    const API = import.meta.env.VITE_API_IMAGE;

    const { leaves, loading } = useSelector((s) => s.leave);
    const { department } = useSelector((s) => s.department || { department: [] });

    // Search and filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [selectedType, setSelectedType] = useState('All');
    const [toast, setToast] = useState(null);

    // Modal state for review
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [reviewingRecord, setReviewingRecord] = useState(null);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        dispatch(getAllLeaves());
        dispatch(getDepartment());
    }, [dispatch]);

    // Trigger toast notification
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Calculate core metrics
    const totalRequests = leaves?.length || 0;
    const pendingRequests = leaves?.filter(r => r.status === 'Pending').length || 0;
    const approvedRequests = leaves?.filter(r => r.status === 'Approved').length || 0;
    const rejectedRequests = leaves?.filter(r => r.status === 'Rejected').length || 0;

    // Category breakdown calculations
    let countSick = 0;
    let countCasual = 0;
    let countPaid = 0;
    let countUnpaid = 0;

    leaves?.forEach(r => {
        if (r.leaveType === 'Sick Leave') countSick++;
        else if (r.leaveType === 'Casual Leave') countCasual++;
        else if (r.leaveType === 'Paid Leave') countPaid++;
        else if (r.leaveType === 'Unpaid Leave') countUnpaid++;
    });

    const totalCategories = (countSick + countCasual + countPaid + countUnpaid) || 1;
    const categoryRatios = [
        { name: 'Sick Leave', count: countSick, percent: Math.round((countSick / totalCategories) * 100), color: 'from-rose-500 to-red-600', textClass: 'text-rose-600' },
        { name: 'Casual Leave', count: countCasual, percent: Math.round((countCasual / totalCategories) * 100), color: 'from-amber-500 to-orange-600', textClass: 'text-amber-600' },
        { name: 'Paid Leave', count: countPaid, percent: Math.round((countPaid / totalCategories) * 100), color: 'from-blue-500 to-indigo-600', textClass: 'text-blue-600' },
        { name: 'Unpaid Leave', count: countUnpaid, percent: Math.round((countUnpaid / totalCategories) * 100), color: 'from-purple-500 to-pink-600', textClass: 'text-purple-600' }
    ];

    // Filter table list
    const filteredRecords = (leaves || []).filter(rec => {
        const empName = rec.employeeId?.userId?.name || rec.name || '';
        const empId = rec.employeeId?.employeeId || rec.employeeId || '';
        const empDesig = rec.employeeId?.designation || rec.designation || '';
        const deptName = rec.employeeId?.department?.dep_name || rec.department || '';

        const matchesSearch =
            empName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            empDesig.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDept = selectedDept === 'All' || deptName === selectedDept;
        const matchesStatus = selectedStatus === 'All' || rec.status === selectedStatus;
        const matchesType = selectedType === 'All' || rec.leaveType === selectedType;

        return matchesSearch && matchesDept && matchesStatus && matchesType;
    });

    // Format dates nicely
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    // Open review modal
    const handleReviewClick = (record) => {
        setReviewingRecord(record);
        setComment(record.adminComment || '');
        setIsReviewModalOpen(true);
    };

    // Process leave decision (Approve/Reject)
    const handleProcessDecision = async (decisionStatus) => {
        if (!reviewingRecord) return;
        setIsSubmitting(true);
        try {
            if (decisionStatus === 'Approved') {
                await dispatch(approveLeave({ id: reviewingRecord._id, adminComment: comment })).unwrap();
            } else {
                await dispatch(rejectLeave({ id: reviewingRecord._id, adminComment: comment })).unwrap();
            }

            showNotification(`Leave request for ${reviewingRecord.employeeId?.userId?.name || 'Employee'} marked as ${decisionStatus.toLowerCase()}!`);
            setIsReviewModalOpen(false);
            setReviewingRecord(null);
            dispatch(getAllLeaves());
        } catch (error) {
            showNotification(error?.message || 'Failed to update leave status', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getProfileImage = (profileImage) => {
        if (!profileImage) return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';
        if (profileImage.startsWith('http') || profileImage.startsWith('data:')) return profileImage;
        return `${API}/${profileImage}`;
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
            
            {/* TOAST FEEDBACK */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertCircle size={18} className="text-red-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* HEADER */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>Leave Management</span>
                        <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-blue-100">
                            HR Portal
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Authorize, track, and monitor employee time-off requests with real-time balance calculations.
                    </p>
                </div>
            </header>

            {/* CORE METRICS SUMMARY CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                
                {/* Metric 1 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Total Requests</span>
                        <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">{totalRequests}</span>
                        <span className="text-[10px] text-gray-500 font-medium block">All Recorded Filings</span>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100/50 group-hover:scale-105 transition-transform duration-300">
                        <CalendarDays size={20} />
                    </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Pending Review</span>
                        <span className="text-2xl font-extrabold text-amber-600 block tracking-tight">{pendingRequests}</span>
                        <span className="text-[10px] text-amber-700 font-medium block">Action Required</span>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Clock size={20} />
                    </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Approved</span>
                        <span className="text-2xl font-extrabold text-emerald-600 block tracking-tight">{approvedRequests}</span>
                        <span className="text-[10px] text-emerald-700 font-medium block">Authorized Absences</span>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl border border-emerald-100/50 group-hover:scale-105 transition-transform duration-300">
                        <CheckCircle2 size={20} />
                    </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Rejected</span>
                        <span className="text-2xl font-extrabold text-rose-600 block tracking-tight">{rejectedRequests}</span>
                        <span className="text-[10px] text-rose-700 font-medium block">Declined Inquiries</span>
                    </div>
                    <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100/50 group-hover:scale-105 transition-transform duration-300">
                        <XCircle size={20} />
                    </div>
                </div>

            </section>

            {/* LEAVE TYPE DISTRIBUTION SUMMARY */}
            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">Leave Distribution By Category</h3>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">Ratio of time-off applications categorized across active channels</p>
                        </div>
                        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                            {totalRequests} Total Inquiries
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-5">
                        {categoryRatios.map((item, idx) => (
                            <div key={idx} className="space-y-2">
                                <div className="flex justify-between items-center text-xs font-bold">
                                    <span className="text-gray-700">{item.name}</span>
                                    <span className={item.textClass}>{item.count} ({item.percent}%)</span>
                                </div>
                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                                        style={{ width: `${item.percent}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SEARCH AND FILTERS */}
            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
                    
                    {/* Search Field */}
                    <div className="relative w-full md:max-w-sm">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search Name, Employee ID, Designation..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all placeholder-gray-400 text-gray-800 font-medium"
                        />
                    </div>

                    {/* Filter selectors */}
                    <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full md:w-auto">
                        
                        {/* Department Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                <Building2 size={12} />
                                <span>Dept:</span>
                            </span>
                            <select
                                value={selectedDept}
                                onChange={(e) => setSelectedDept(e.target.value)}
                                className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                            >
                                <option value="All">All Departments</option>
                                {(department || []).map((dept) => (
                                    <option key={dept._id} value={dept.dep_name}>{dept.dep_name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Leave Type Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Type:</span>
                            </span>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                            >
                                <option value="All">All Categories</option>
                                {LEAVE_TYPES.map((type, i) => (
                                    <option key={i} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                <Filter size={12} />
                                <span>Status:</span>
                            </span>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                    </div>

                </div>
            </section>

            {/* LEAVES LEDGER TABLE */}
            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left border-collapse min-w-[1000px]">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                    <th className="py-4 px-6">Employee ID</th>
                                    <th className="py-4 px-6">Name</th>
                                    <th className="py-4 px-6">Department</th>
                                    <th className="py-4 px-6">Type</th>
                                    <th className="py-4 px-6">Dates Requested</th>
                                    <th className="py-4 px-6">Days</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6 text-right w-36">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-150">
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="py-12 text-center text-sm text-gray-500 font-medium">
                                            Loading leave records...
                                        </td>
                                    </tr>
                                ) : filteredRecords.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="py-12 text-center text-sm text-gray-400 font-medium">
                                            No leave filings found matching the current search & filters.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRecords.map((rec) => {
                                        const empName = rec.employeeId?.userId?.name || rec.name || 'Unknown';
                                        const empId = rec.employeeId?.employeeId || rec.employeeId || 'N/A';
                                        const empEmail = rec.employeeId?.userId?.email || rec.email || '';
                                        const empDesig = rec.employeeId?.designation || rec.designation || '';
                                        const deptName = rec.employeeId?.department?.dep_name || rec.department || 'General';
                                        const avatar = rec.employeeId?.userId?.profileImage;

                                        return (
                                            <tr key={rec._id} className="hover:bg-gray-50/50 transition-colors">
                                                
                                                {/* ID */}
                                                <td className="py-4 px-6">
                                                    <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/60">
                                                        {empId}
                                                    </span>
                                                </td>

                                                {/* Employee details */}
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={getProfileImage(avatar)}
                                                            alt={empName}
                                                            className="w-9 h-9 rounded-full object-cover border border-gray-200 shrink-0"
                                                        />
                                                        <div className="flex flex-col min-w-0">
                                                            <span className="text-sm font-bold text-gray-900 truncate leading-tight">
                                                                {empName}
                                                            </span>
                                                            <span className="text-xs text-gray-400 truncate mt-0.5">
                                                                {empDesig || empEmail}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Department */}
                                                <td className="py-4 px-6">
                                                    <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                                                        {deptName}
                                                    </span>
                                                </td>

                                                {/* Type */}
                                                <td className="py-4 px-6">
                                                    <span className="text-xs font-bold text-gray-800">
                                                        {rec.leaveType}
                                                    </span>
                                                </td>

                                                {/* Dates */}
                                                <td className="py-4 px-6">
                                                    <div className="text-xs font-semibold text-gray-700 leading-snug">
                                                        {formatDate(rec.startDate)} — {formatDate(rec.endDate)}
                                                    </div>
                                                </td>

                                                {/* Days */}
                                                <td className="py-4 px-6">
                                                    <span className="text-xs font-extrabold text-gray-900">
                                                        {rec.totalDays || rec.days || 1} d
                                                    </span>
                                                </td>

                                                {/* Status Badge */}
                                                <td className="py-4 px-6">
                                                    <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border ${
                                                        rec.status === 'Approved'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                                            : rec.status === 'Pending'
                                                                ? 'bg-amber-50 text-amber-700 border-amber-200/80'
                                                                : rec.status === 'Cancelled'
                                                                    ? 'bg-gray-100 text-gray-600 border-gray-200'
                                                                    : 'bg-rose-50 text-rose-700 border-rose-200/80'
                                                    }`}>
                                                        {rec.status}
                                                    </span>
                                                </td>

                                                {/* Action */}
                                                <td className="py-4 px-6 text-right">
                                                    <button
                                                        onClick={() => handleReviewClick(rec)}
                                                        className="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 transition-all hover:scale-105 shadow-2xs cursor-pointer"
                                                    >
                                                        Review
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* REVIEW DECISION MODAL */}
            {isReviewModalOpen && reviewingRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden scale-100 animate-in zoom-in-95 duration-150">
                        
                        {/* Header */}
                        <div className="p-6 pb-4 border-b border-gray-150 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">Leave Decision Review</h3>
                                    <p className="text-xs text-gray-400 font-medium">Verify credentials & approve/reject application</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsReviewModalOpen(false)}
                                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-5">
                            
                            {/* Staff snapshot */}
                            <div className="flex items-center gap-3.5 p-3.5 bg-gray-50 rounded-xl border border-gray-150">
                                <img
                                    src={getProfileImage(reviewingRecord.employeeId?.userId?.profileImage)}
                                    alt={reviewingRecord.employeeId?.userId?.name || 'Staff'}
                                    className="w-11 h-11 rounded-full object-cover border border-gray-200"
                                />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-gray-900 truncate">
                                        {reviewingRecord.employeeId?.userId?.name || reviewingRecord.name}
                                    </h4>
                                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                        <span className="font-mono">{reviewingRecord.employeeId?.employeeId || reviewingRecord.employeeId}</span>
                                        <span>•</span>
                                        <span>{reviewingRecord.employeeId?.department?.dep_name || reviewingRecord.department}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Details grid */}
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div className="p-3 bg-gray-50/60 rounded-xl border border-gray-150">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Category</span>
                                    <span className="font-bold text-gray-800 text-sm mt-0.5 block">{reviewingRecord.leaveType}</span>
                                </div>
                                <div className="p-3 bg-gray-50/60 rounded-xl border border-gray-150">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Days</span>
                                    <span className="font-bold text-gray-800 text-sm mt-0.5 block">{reviewingRecord.totalDays || reviewingRecord.days} d</span>
                                </div>
                            </div>

                            {/* Timeline badge */}
                            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
                                <span className="font-bold text-blue-900">Period Duration</span>
                                <span className="font-semibold text-blue-700">
                                    {formatDate(reviewingRecord.startDate)} to {formatDate(reviewingRecord.endDate)}
                                </span>
                            </div>

                            {/* Reason box */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                    Employee Provided Justification
                                </label>
                                <div className="p-3 bg-gray-55 rounded-xl border border-gray-150 text-xs text-gray-700 leading-relaxed italic">
                                    "{reviewingRecord.reason}"
                                </div>
                            </div>

                            {/* Admin Comment Input */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                    Administrative Response Comment (Optional)
                                </label>
                                <textarea
                                    rows="2"
                                    placeholder="Leave feedback or handover conditions for the employee..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all font-medium text-gray-800"
                                />
                            </div>

                        </div>

                        {/* Modal Action Buttons */}
                        <div className="p-6 pt-3 border-t border-gray-150 flex gap-3">
                            <button
                                disabled={isSubmitting}
                                onClick={() => handleProcessDecision('Rejected')}
                                className="flex-1 py-2.5 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <XCircle size={15} />
                                <span>Reject Request</span>
                            </button>

                            <button
                                disabled={isSubmitting}
                                onClick={() => handleProcessDecision('Approved')}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
                            >
                                <Check size={15} />
                                <span>{isSubmitting ? 'Processing...' : 'Approve Request'}</span>
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default LeavesDashboard;