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

const DEPARTMENTS = ['Technology', 'Creative & Design', 'Marketing & Sales', 'Operations'];
const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Unpaid Leave'];

const INITIAL_LEAVE_RECORDS = [
    {
        _id: 'leave-1',
        employeeId: 'EMP-20260002',
        name: 'Samantha Vance',
        email: 'samantha.v@company.com',
        role: 'employee',
        designation: 'Lead UI/UX Designer',
        department: 'Creative & Design',
        profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256',
        leaveType: 'Casual Leave',
        startDate: '2026-07-15',
        endDate: '2026-07-16',
        days: 2,
        reason: 'Family gathering/celebration in hometown requiring travel.',
        status: 'Pending',
        adminComment: ''
    },
    {
        _id: 'leave-2',
        employeeId: 'EMP-20260005',
        name: 'David Kim',
        email: 'david.kim@company.com',
        role: 'employee',
        designation: 'Ops Specialist',
        department: 'Operations',
        profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Casual Leave',
        startDate: '2026-07-18',
        endDate: '2026-07-19',
        days: 2,
        reason: 'Urgent personal work and bank registration formalities.',
        status: 'Pending',
        adminComment: ''
    },
    {
        _id: 'leave-3',
        employeeId: 'EMP-20260006',
        name: 'Aisha Patel',
        email: 'aisha.p@company.com',
        role: 'employee',
        designation: 'Junior Designer',
        department: 'Creative & Design',
        profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Unpaid Leave',
        startDate: '2026-07-25',
        endDate: '2026-08-05',
        days: 11,
        reason: 'Preparation and study leave for academic exams.',
        status: 'Pending',
        adminComment: ''
    },
    {
        _id: 'leave-4',
        employeeId: 'EMP-20260001',
        name: 'Alexander Wright',
        email: 'alex.wright@company.com',
        role: 'admin',
        designation: 'Lead Architect',
        department: 'Technology',
        profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Sick Leave',
        startDate: '2026-07-10',
        endDate: '2026-07-12',
        days: 3,
        reason: 'Wisdom tooth extraction surgery and recovery time.',
        status: 'Approved',
        adminComment: 'Rest well. Get doctor certificate on return.'
    },
    {
        _id: 'leave-5',
        employeeId: 'EMP-20260003',
        name: 'Marcus Thorne',
        email: 'm.thorne@company.com',
        role: 'employee',
        designation: 'Growth Manager',
        department: 'Marketing & Sales',
        profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Paid Leave',
        startDate: '2026-07-20',
        endDate: '2026-07-24',
        days: 5,
        reason: 'Pre-planned travel/vacation with family.',
        status: 'Approved',
        adminComment: 'Approved. Task handovers completed.'
    },
    {
        _id: 'leave-6',
        employeeId: 'EMP-20260004',
        name: 'Elena Rostova',
        email: 'e.rostova@company.com',
        role: 'employee',
        designation: 'Frontend Engineer',
        department: 'Technology',
        profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Sick Leave',
        startDate: '2026-07-05',
        endDate: '2026-07-05',
        days: 1,
        reason: 'High fever and viral infection check.',
        status: 'Approved',
        adminComment: 'Take care and recover.'
    },
    {
        _id: 'leave-7',
        employeeId: 'EMP-20260007',
        name: 'Chloe Dubois',
        email: 'chloe.d@company.com',
        role: 'employee',
        designation: 'Logistics Lead',
        department: 'Operations',
        profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        leaveType: 'Casual Leave',
        startDate: '2026-07-02',
        endDate: '2026-07-03',
        days: 2,
        reason: 'Shifting to a new apartment layout in Bangalore.',
        status: 'Rejected',
        adminComment: 'Operation crisis during these dates. Please coordinate.'
    }
];

const LeavesDashboard = () => {
    // Local list state
    const [leaveList, setLeaveList] = useState(INITIAL_LEAVE_RECORDS);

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

    // Trigger toast notification
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Calculate core metrics
    const totalRequests = leaveList.length;
    const pendingRequests = leaveList.filter(r => r.status === 'Pending').length;
    const approvedRequests = leaveList.filter(r => r.status === 'Approved').length;
    const rejectedRequests = leaveList.filter(r => r.status === 'Rejected').length;

    // Category breakdown calculations
    let countSick = 0;
    let countCasual = 0;
    let countPaid = 0;
    let countUnpaid = 0;

    leaveList.forEach(r => {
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
    const filteredRecords = leaveList.filter(rec => {
        const matchesSearch =
            rec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            rec.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            rec.designation.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDept = selectedDept === 'All' || rec.department === selectedDept;
        const matchesStatus = selectedStatus === 'All' || rec.status === selectedStatus;
        const matchesType = selectedType === 'All' || rec.leaveType === selectedType;

        return matchesSearch && matchesDept && matchesStatus && matchesType;
    });

    // Format dates nicely
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    // Open review modal
    const handleReviewClick = (record) => {
        setReviewingRecord(record);
        setComment(record.adminComment || '');
        setIsReviewModalOpen(true);
    };

    // Process leave decision (Approve/Reject)
    const handleProcessDecision = (status) => {
        setLeaveList(prev => prev.map(rec => {
            if (rec._id === reviewingRecord._id) {
                return {
                    ...rec,
                    status: status,
                    adminComment: comment
                };
            }
            return rec;
        }));

        showNotification(`Leave request for ${reviewingRecord.name} was ${status.toLowerCase()}!`);
        setIsReviewModalOpen(false);
        setReviewingRecord(null);
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
            
            {/* TOAST FEEDBACK */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    <CheckCircle2 size={18} className="text-emerald-400" />
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* HEADER */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>Leaves & Absences</span>
                        <span className="bg-purple-100 text-purple-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                            Interactive Mock
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Track company leave logs, categorize sick/casual allocations, and review pending employee requests.
                    </p>
                </div>
            </header>

            {/* KPI STAT CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                
                {/* Total requests */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Total Leave Requests</span>
                        <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
                            {totalRequests} Requests
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">All logs recorded</span>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100/50 group-hover:scale-105 transition-transform duration-300">
                        <CalendarDays size={20} />
                    </div>
                </div>

                {/* Pending */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Pending Reviews</span>
                        <span className="text-2xl font-extrabold text-amber-600 block tracking-tight flex items-center gap-1.5">
                            <span>{pendingRequests}</span>
                            {pendingRequests > 0 && (
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse border border-white" />
                            )}
                        </span>
                        <span className="text-[10px] text-gray-550 text-gray-400 font-bold block uppercase mt-0.5 animate-pulse">
                            Needs Decision
                        </span>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Clock size={20} />
                    </div>
                </div>

                {/* Approved */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Approved Leaves</span>
                        <span className="text-2xl font-extrabold text-emerald-600 block tracking-tight">
                            {approvedRequests} Requests
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">Validated successfully</span>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl border border-emerald-100/50 group-hover:scale-105 transition-transform duration-300">
                        <CheckCircle2 size={20} />
                    </div>
                </div>

                {/* Rejected */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Rejected Requests</span>
                        <span className="text-2xl font-extrabold text-rose-600 block tracking-tight">
                            {rejectedRequests} Requests
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">Declined or rescheduled</span>
                    </div>
                    <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100/50 group-hover:scale-105 transition-transform duration-300">
                        <XCircle size={20} />
                    </div>
                </div>

            </section>

            {/* LEAVE TYPE DISTRIBUTION */}
            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <div className="pb-4 border-b border-gray-100">
                        <h3 className="text-base font-bold text-gray-900">Leaves Allocation Distribution</h3>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">Summary of leave logs by category type</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                        {categoryRatios.map((item, index) => (
                            <div key={index} className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                                    <span>{item.name}</span>
                                    <span className={`${item.textClass} font-bold`}>{item.count} ({item.percent}%)</span>
                                </div>
                                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-500`}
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
                                {DEPARTMENTS.map((dept, i) => (
                                    <option key={i} value={dept}>{dept}</option>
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
                            <tbody className="divide-y divide-gray-150/60">
                                {filteredRecords.length > 0 ? (
                                    filteredRecords.map((rec) => (
                                        <tr key={rec._id} className="hover:bg-gray-55/10 transition-all duration-200">
                                            
                                            {/* ID */}
                                            <td className="py-3.5 px-6">
                                                <span className="text-xs font-bold font-mono text-gray-500 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                                                    {rec.employeeId}
                                                </span>
                                            </td>

                                            {/* Employee details */}
                                            <td className="py-3.5 px-6">
                                                <div className="flex items-center gap-3">
                                                    {rec.profileImage ? (
                                                        <img
                                                            src={rec.profileImage}
                                                            alt={rec.name}
                                                            className="w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
                                                            {rec.name.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-sm font-bold text-gray-900 leading-snug">{rec.name}</span>
                                                        <span className="text-[11px] text-gray-400 font-semibold leading-none mt-1">{rec.email}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Department */}
                                            <td className="py-3.5 px-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                        <Building2 size={14} />
                                                    </div>
                                                    <span className="text-sm font-semibold text-gray-700">{rec.department}</span>
                                                </div>
                                            </td>

                                            {/* Type */}
                                            <td className="py-3.5 px-6 text-sm font-bold text-gray-750 text-gray-700">
                                                {rec.leaveType}
                                            </td>

                                            {/* Dates */}
                                            <td className="py-3.5 px-6 text-xs text-gray-800 font-bold">
                                                <span>{formatDate(rec.startDate)}</span>
                                                <span className="text-gray-400 mx-1.5">to</span>
                                                <span>{formatDate(rec.endDate)}</span>
                                            </td>

                                            {/* Total days */}
                                            <td className="py-3.5 px-6 text-sm font-extrabold text-gray-900">
                                                {rec.days} {rec.days === 1 ? 'day' : 'days'}
                                            </td>

                                            {/* Status Badge */}
                                            <td className="py-3.5 px-6">
                                                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                                                    rec.status === 'Pending'
                                                        ? 'bg-amber-50 text-amber-700 border-amber-100'
                                                        : rec.status === 'Approved'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        : 'bg-rose-50 text-rose-700 border-rose-100'
                                                }`}>
                                                    {rec.status}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3.5 px-6 text-right">
                                                {rec.status === 'Pending' ? (
                                                    <button
                                                        onClick={() => handleReviewClick(rec)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-xl transition-all outline-none cursor-pointer hover:scale-[1.01]"
                                                    >
                                                        <FileText size={12} />
                                                        <span>Review</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleReviewClick(rec)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 bg-gray-50 border border-gray-200 rounded-xl transition-all outline-none cursor-pointer"
                                                    >
                                                        <span>Details</span>
                                                    </button>
                                                )}
                                            </td>

                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="py-12 text-center text-sm font-medium text-gray-400">
                                            No leave requests matched your search criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* LEAVE DECISION MODAL */}
            {isReviewModalOpen && reviewingRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    
                    {/* Backdrop */}
                    <div
                        onClick={() => setIsReviewModalOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
                    />

                    {/* Modal Panel */}
                    <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-md border border-gray-200 rounded-3xl p-6 shadow-2xl overflow-hidden transition-all duration-300 transform scale-100 animate-in zoom-in-95">
                        
                        {/* Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <h3 className="text-base font-bold text-gray-900">
                                {reviewingRecord.status === 'Pending' ? 'Review Leave Request' : 'Leave Details'}
                            </h3>
                            <button
                                onClick={() => setIsReviewModalOpen(false)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Employee Card */}
                        <div className="mt-4 flex items-center gap-3.5 bg-gray-50 border border-gray-150 rounded-2xl p-3.5">
                            {reviewingRecord.profileImage ? (
                                <img
                                    src={reviewingRecord.profileImage}
                                    alt={reviewingRecord.name}
                                    className="w-11 h-11 rounded-full object-cover border border-gray-200"
                                />
                            ) : (
                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
                                    {reviewingRecord.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className="text-sm font-bold text-gray-900 leading-snug">{reviewingRecord.name}</span>
                                <span className="text-[11px] text-gray-400 font-bold tracking-wide uppercase mt-0.5">
                                    {reviewingRecord.designation} • {reviewingRecord.employeeId}
                                </span>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="mt-4 space-y-3.5">
                            
                            {/* Summary Metrics row */}
                            <div className="grid grid-cols-2 gap-3.5">
                                <div className="bg-gray-50 border border-gray-150 rounded-xl p-2.5">
                                    <span className="text-[10px] text-gray-400 uppercase tracking-wide block font-semibold">Leave Category</span>
                                    <span className="text-xs font-bold text-gray-900 block mt-0.5">{reviewingRecord.leaveType}</span>
                                </div>
                                <div className="bg-gray-50 border border-gray-150 rounded-xl p-2.5">
                                    <span className="text-[10px] text-gray-400 uppercase tracking-wide block font-semibold">Leave Days</span>
                                    <span className="text-xs font-bold text-gray-900 block mt-0.5">{reviewingRecord.days} Days</span>
                                </div>
                            </div>

                            {/* Dates row */}
                            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3 flex items-center justify-between text-xs">
                                <div>
                                    <span className="text-[9px] text-gray-400 uppercase tracking-wide font-bold block">From Date</span>
                                    <span className="font-bold text-gray-800 mt-0.5 block">{formatDate(reviewingRecord.startDate)}</span>
                                </div>
                                <ArrowUpRight size={14} className="text-gray-400 rotate-45" />
                                <div className="text-right">
                                    <span className="text-[9px] text-gray-400 uppercase tracking-wide font-bold block">To Date</span>
                                    <span className="font-bold text-gray-800 mt-0.5 block">{formatDate(reviewingRecord.endDate)}</span>
                                </div>
                            </div>

                            {/* Reason details */}
                            <div className="space-y-1">
                                <span className="text-[10px] text-gray-450 text-gray-400 uppercase tracking-wider block font-bold">Reason Description</span>
                                <div className="bg-gray-50 border border-gray-150 rounded-xl p-3 text-xs text-gray-700 leading-relaxed font-semibold italic">
                                    "{reviewingRecord.reason}"
                                </div>
                            </div>

                            {/* Admin Comment field */}
                            {reviewingRecord.status === 'Pending' ? (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] text-gray-450 text-gray-400 uppercase tracking-wider block font-bold">
                                        Administrator Comments / Remarks
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="Add check-in remarks (optional)..."
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all resize-none"
                                    />
                                </div>
                            ) : (
                                reviewingRecord.adminComment && (
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-gray-450 text-gray-400 uppercase tracking-wider block font-bold">Admin Remarks</span>
                                        <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-3 text-xs text-gray-800 leading-relaxed font-semibold">
                                            {reviewingRecord.adminComment}
                                        </div>
                                    </div>
                                )
                            )}

                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 pt-5 border-t border-gray-100 mt-5">
                            <button
                                type="button"
                                onClick={() => setIsReviewModalOpen(false)}
                                className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-650 hover:bg-gray-50 transition-colors"
                            >
                                Close
                            </button>

                            {reviewingRecord.status === 'Pending' && (
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleProcessDecision('Rejected')}
                                        className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold transition-all hover:bg-rose-100 hover:scale-[1.01] flex items-center gap-1"
                                    >
                                        <XCircle size={13} />
                                        <span>Reject</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleProcessDecision('Approved')}
                                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all hover:scale-[1.01] flex items-center gap-1"
                                    >
                                        <CheckCircle2 size={13} />
                                        <span>Approve</span>
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
};

export default LeavesDashboard;