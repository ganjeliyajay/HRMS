import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    User,
    CalendarDays,
    CalendarCheck,
    Wallet,
    Settings,
    LogOut,
    Search,
    X,
    ChevronRight,
    Clock
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../../store/auth/AuthThunk';
import { useDispatch, useSelector } from 'react-redux';
import { getEmployeeDashboard } from '../../store/dashboard/DashboardThunk';

const EmployeeSidebar = ({
    isSidebarOpen,
    setIsSidebarOpen
}) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { user } = useSelector((s) => s.auth);
    const { employeeStats } = useSelector((s) => s.dashboard);

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!employeeStats) {
            dispatch(getEmployeeDashboard());
        }
    }, [dispatch, employeeStats]);

    const menuItems = [
        { name: 'Dashboard', key: 'dashboard', path: '/employee-dashboard', icon: LayoutDashboard },
        { name: 'My Profile', key: 'profile', path: '/employee-dashboard/profile', icon: User },
        { name: 'Apply Leave', key: 'leaves', path: '/employee-dashboard/leaves', icon: CalendarDays },
        { name: 'Attendance Log', key: 'attendance', path: '/employee-dashboard/attendance', icon: Clock },
        { name: 'Payslips', key: 'payslips', path: '/employee-dashboard/payslips', icon: Wallet },
    ];

    const remainingLeaves = employeeStats?.leaveBalance?.remaining ?? 24;
    const totalLeaves = employeeStats?.leaveBalance?.total ?? 24;
    const loggedHours = employeeStats?.loggedHoursThisMonth !== undefined
        ? `${employeeStats.loggedHoursThisMonth}h`
        : '0h';

    const avatarUrl = user?.profileImage
        ? (user.profileImage.startsWith('http') ? user.profileImage : `${import.meta.env.VITE_API_IMAGE || 'http://localhost:4040/uploads'}/${user.profileImage}`)
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';

    const filteredItems = menuItems.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <>
            <div className="flex flex-col h-full bg-white border-r border-gray-200 text-gray-700 select-none shadow-xs">
                {/* 1. BRANDING HEADER */}
                <div className="p-5 pb-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-base shadow-sm">
                            H
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-900 leading-tight">HEMS Portal</span>
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Employee Hub</span>
                        </div>
                    </div>

                    {isSidebarOpen && (
                        <button
                            onClick={() => setIsSidebarOpen && setIsSidebarOpen(false)}
                            className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 md:hidden cursor-pointer"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                {/* 2. STATS OVERVIEW WIDGETS (REAL DATA FROM DASHBOARD API) */}
                <div className="p-4 pb-3 bg-gray-50/50 border-b border-gray-100">
                    <div className="grid grid-cols-2 gap-2">
                        {/* Stat Card 1: Real Leave Balance */}
                        <div className="bg-white border border-gray-200 rounded-xl p-2.5 shadow-xs">
                            <div className="flex items-center space-x-1.5 text-blue-600 mb-1">
                                <CalendarCheck size={12} />
                                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Leaves Left</span>
                            </div>
                            <div className="flex items-baseline space-x-0.5">
                                <span className="text-sm font-extrabold text-gray-900">{remainingLeaves}</span>
                                <span className="text-[9px] text-gray-400 font-medium">/{totalLeaves}d</span>
                            </div>
                        </div>

                        {/* Stat Card 2: Real Monthly Logged Hours */}
                        <div className="bg-white border border-gray-200 rounded-xl p-2.5 shadow-xs">
                            <div className="flex items-center space-x-1.5 text-emerald-600 mb-1">
                                <Clock size={12} />
                                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Hours (Mo)</span>
                            </div>
                            <div className="flex items-baseline space-x-0.5">
                                <span className="text-sm font-extrabold text-gray-900">{loggedHours}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. SEARCH BAR INITIATOR */}
                <div className="px-4 py-2 mt-2">
                    <button
                        onClick={() => setIsSearchOpen(true)}
                        className="flex items-center justify-between w-full px-3 py-1.5 bg-gray-50 hover:bg-gray-100/70 border border-gray-200 rounded-xl text-gray-400 text-xs transition-colors outline-none cursor-pointer"
                    >
                        <div className="flex items-center space-x-2">
                            <Search size={14} className="text-gray-400" />
                            <span className="text-gray-500 text-[11px]">Search workspace...</span>
                        </div>
                        <kbd className="inline-flex items-center px-1 font-mono text-[8px] font-semibold text-gray-400 bg-white border border-gray-200 rounded shadow-2xs">
                            ⌘K
                        </kbd>
                    </button>
                </div>

                {/* 4. NAVIGATION LINKS */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-250 scrollbar-track-transparent">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.key}
                                to={item.path}
                                onClick={() => {
                                    if (isSidebarOpen && setIsSidebarOpen) setIsSidebarOpen(false);
                                }}
                                className={({ isActive }) => `flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl transition-all duration-150 group text-left outline-none ${
                                    isActive
                                        ? 'bg-blue-600 text-white font-medium shadow-xs'
                                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                                }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <Icon size={18} />
                                    <span className="text-sm tracking-wide">{item.name}</span>
                                </div>
                                <ChevronRight size={14} className="opacity-60 group-hover:opacity-100" />
                            </NavLink>
                        );
                    })}
                </nav>

                {/* 5. FOOTER USER PROFILE CARD */}
                <div className="p-4 border-t border-gray-150 bg-gray-50/50">
                    <div className="flex items-center gap-3 p-1">
                        <img
                            src={avatarUrl}
                            alt={user?.name || 'User'}
                            className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                        <div className="flex flex-col min-w-0">
                            <span className="text-sm font-bold text-gray-900 truncate leading-tight">{user?.name || 'Employee'}</span>
                            <span className="text-[10px] text-gray-400 truncate mt-0.5">{employeeStats?.employee?.designation || 'Staff Member'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 mt-3">
                        <NavLink
                            to="/employee-dashboard/profile"
                            onClick={() => {
                                if (isSidebarOpen && setIsSidebarOpen) setIsSidebarOpen(false);
                            }}
                            className="col-span-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white hover:bg-gray-50 hover:text-gray-950 flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                        >
                            <Settings size={14} className="text-gray-400" />
                            <span>My Profile</span>
                        </NavLink>

                        <button
                            onClick={() => dispatch(logout())}
                            className="py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-150 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                            title="Logout"
                        >
                            <LogOut size={14} className="text-gray-400 hover:text-red-600" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick search modal */}
            {isSearchOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-black/40 backdrop-blur-xs">
                    <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                        <div className="flex items-center border-b border-gray-200 px-4 py-3">
                            <Search className="h-4 w-4 text-gray-400 mr-2.5" />
                            <input
                                type="text"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search pages..."
                                className="flex-1 text-sm bg-transparent outline-none text-gray-900"
                            />
                            <button
                                onClick={() => setIsSearchOpen(false)}
                                className="text-[10px] font-bold bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded text-gray-500 hover:text-gray-800"
                            >
                                ESC
                            </button>
                        </div>
                        <div className="p-2 max-h-60 overflow-y-auto space-y-1">
                            {filteredItems.map(item => (
                                <button
                                    key={item.key}
                                    onClick={() => {
                                        navigate(item.path);
                                        setIsSearchOpen(false);
                                    }}
                                    className="w-full flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-xl text-sm text-gray-700 text-left transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <item.icon size={16} className="text-gray-400" />
                                        <span>{item.name}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-gray-400" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default EmployeeSidebar;