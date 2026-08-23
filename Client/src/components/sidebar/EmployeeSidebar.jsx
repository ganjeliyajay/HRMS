import React from 'react';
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
import { NavLink } from 'react-router-dom';
import { logout } from '../../store/auth/AuthThunk';
import { useDispatch } from 'react-redux';

const EmployeeSidebar = ({
    activeTab,
    setActiveTab,
    currentUser,
    isSidebarOpen,
    setIsSidebarOpen,
    isSearchOpen,
    setIsSearchOpen
}) => {
    // Menu navigation structure mapping to tab keys
    const menuItems = [
        { name: 'Dashboard', key: 'dashboard', icon: LayoutDashboard },
        { name: 'My Profile', key: 'profile', icon: User },
        { name: 'Apply Leave', key: 'leaves', icon: CalendarDays },
        { name: 'Attendance Log', key: 'attendance', icon: Clock },
        { name: 'Payslips', key: 'payslips', icon: Wallet },
    ];

    const dispatch = useDispatch()

    return (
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

                {/* Close button for mobile views */}
                {isSidebarOpen && (
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 md:hidden"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* 2. STATS OVERVIEW WIDGETS (2 DUMMY DATA CARDS SIDE-BY-SIDE) */}
            <div className="p-4 pb-3 bg-gray-50/50 border-b border-gray-100">
                <div className="grid grid-cols-2 gap-2">
                    {/* Stat Card 1: Leave Balance */}
                    <div className="bg-white border border-gray-200 rounded-xl p-2.5 shadow-xs">
                        <div className="flex items-center space-x-1.5 text-blue-600 mb-1">
                            <CalendarCheck size={12} />
                            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Leaves Left</span>
                        </div>
                        <div className="flex items-baseline space-x-0.5">
                            <span className="text-sm font-extrabold text-gray-900">16</span>
                            <span className="text-[9px] text-gray-400 font-medium">/24d</span>
                        </div>
                    </div>

                    {/* Stat Card 2: Average Hours */}
                    <div className="bg-white border border-gray-200 rounded-xl p-2.5 shadow-xs">
                        <div className="flex items-center space-x-1.5 text-emerald-600 mb-1">
                            <Clock size={12} />
                            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Attendance</span>
                        </div>
                        <div className="flex items-baseline space-x-0.5">
                            <span className="text-sm font-extrabold text-gray-900">98.2%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. SEARCH BAR INITIATOR */}
            <div className="px-4 py-2 mt-2">
                <button
                    onClick={() => setIsSearchOpen(true)}
                    className="flex items-center justify-between w-full px-3 py-1.5 bg-gray-50 hover:bg-gray-100/70 border border-gray-250/60 border-gray-200 rounded-xl text-gray-400 text-xs transition-colors outline-none"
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
                            to={item.key === 'dashboard' ? '/employee-dashboard' : `/employee-dashboard/${item.key}`}
                            onClick={() => {
                                if (isSidebarOpen) setIsSidebarOpen(false);
                            }}
                            className={`flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl transition-all duration-150 group text-left outline-none
                            
                              `}
                        >
                            <div className="flex items-center space-x-3">
                                <Icon
                                    size={18}
                                    className={`transition-colors duration-150 `}
                                />
                                <span className="text-sm tracking-wide">{item.name}</span>
                            </div>
                            <ChevronRight
                                size={14}
                                className={`transition-transform duration-150`}
                            />
                        </NavLink>
                    );
                })}
            </nav>

            {/* 5. FOOTER USER PROFILE CARD */}
            <div className="p-4 border-t border-gray-150 bg-gray-50/50">
                <div className="flex items-center gap-3 p-1">
                    <img
                        src={currentUser?.avatar}
                        alt={currentUser?.name}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-gray-900 truncate leading-tight">{currentUser?.name}</span>
                        <span className="text-[10px] text-gray-400 truncate mt-0.5">{currentUser?.designation}</span>
                    </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5 mt-3">
                    <button
                        onClick={() => {
                            setActiveTab('profile');
                            if (isSidebarOpen) setIsSidebarOpen(false);
                        }}
                        className="col-span-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white hover:bg-gray-55 hover:text-gray-950 flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                    >
                        <Settings size={14} className="text-gray-400" />
                        <span>Settings</span>
                    </button>

                    <button
                        onClick={() => dispatch(logout())}
                        className="py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-150 flex items-center justify-center transition-colors shadow-2xs"
                        title="Logout"

                    >
                        <LogOut size={14} className="text-gray-400 hover:text-red-600" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmployeeSidebar;