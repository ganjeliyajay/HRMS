import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Users,
    Building2,
    CalendarCheck,
    CalendarDays,
    Wallet,
    BriefcaseBusiness,
    FolderKanban,
    BarChart3,
    PieChart,
    FileText,
    Megaphone,
    Settings,
    CircleHelp,
    LogOut,
    Search,
    Menu,
    X,
    ChevronRight,
    Command,
    Building,
    Calendar,
    AlertTriangle
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../store/auth/AuthThunk';
import UserAvatar from '../common/UserAvatar';

const AdminSidebar = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [isOpen, setIsOpen] = useState(false);

    const { user } = useSelector(s => s.auth);

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsSearchOpen(false);
                setIsOpen(false);
            }
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin-dashboard' },
        { name: 'Employees', icon: Users, path: '/admin-dashboard/employees' },
        { name: 'Departments', icon: Building2, path: '/admin-dashboard/departments' },
        { name: 'Attendance', icon: CalendarCheck, path: '/admin-dashboard/attendance' },
        { name: 'Late Penalties', icon: AlertTriangle, path: '/admin-dashboard/late-penalties' },
        { name: 'Leaves', icon: CalendarDays, path: '/admin-dashboard/leaves' },
        { name: 'Holidays', icon: Calendar, path: '/admin-dashboard/holidays' },
        { name: 'Salary', icon: Wallet, path: '/admin-dashboard/salary' },
        { name: 'Reports', icon: PieChart, path: '/admin-dashboard/reports' },
        { name: 'Announcements', icon: Megaphone, path: '/admin-dashboard/announcements' },
    ];

    const isItemActive = (item) => {
        const path = location.pathname;
        if (item.path === '/admin-dashboard') {
            return path === '/admin-dashboard' || path === '/admin-dashboard/';
        }
        if (item.path === '/admin-dashboard/employees') {
            return path.startsWith('/admin-dashboard/employees') || path.startsWith('/admin-dashboard/add-employees');
        }
        if (item.path === '/admin-dashboard/departments') {
            return path.startsWith('/admin-dashboard/departments') || path.startsWith('/admin-dashboard/add-department') || path.startsWith('/admin-dashboard/edit-department');
        }
        return path.startsWith(item.path);
    };

    const SidebarContent = ({ isMobile = false }) => {
        return (
            <div className="flex flex-col h-full bg-white border-r border-gray-200 text-gray-700 select-none shadow-sm">
                <div className="p-6 pb-3 flex items-center justify-between relative">
                    <div className="flex items-center space-x-3">
                        <img
                            src="/hems-logo.svg"
                            alt="HEMS HRMS Logo"
                            className="w-10 h-10 rounded-xl shadow-xs shrink-0"
                        />

                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-900 tracking-tight leading-tight">HEMS HRMS</span>
                            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Admin Workspace</span>
                        </div>
                    </div>

                    {isMobile && (
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 absolute right-4 top-6 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="px-4 py-3">
                    <button
                        onClick={() => {
                            setIsSearchOpen(true);
                            if (isMobile) setIsOpen(false);
                        }}
                        className="flex items-center justify-between w-full px-3.5 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-400 text-sm transition-all duration-200 hover:scale-[1.01] cursor-pointer group"
                    >
                        <div className="flex items-center space-x-2.5">
                            <Search size={16} className="text-gray-400 group-hover:text-gray-500 transition-colors duration-200" />
                            <span className="text-gray-500 font-normal">Search...</span>
                        </div>
                        <kbd className="inline-flex items-center h-5 select-none pointer-events-none px-1.5 font-mono text-[9px] font-semibold text-gray-400 bg-white border border-gray-200 rounded-md">
                            ⌘K
                        </kbd>
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = isItemActive(item);

                        return (
                            <NavLink
                                to={item.path}
                                key={item.name}
                                onClick={() => {
                                    if (isMobile) setIsOpen(false);
                                }}
                                className={`relative flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl transition-all duration-200 group outline-none focus:ring-1 focus:ring-gray-200 ${isActive
                                    ? 'bg-blue-600 text-white font-medium shadow-sm shadow-blue-600/10 scale-[1.01]'
                                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 hover:scale-[1.01]'
                                    }`}
                            >
                                {isActive && (
                                    <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full" />
                                )}

                                <div className="flex items-center space-x-3">
                                    <Icon
                                        size={18}
                                        className={`transition-colors duration-200 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'
                                            }`}
                                    />
                                    <span className="text-sm font-medium tracking-wide">{item.name}</span>
                                </div>

                                {item.badge && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold transition-all duration-200 ${item.badge === 'New'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] font-bold'
                                        : item.badge === '•'
                                            ? isActive
                                                ? 'bg-white w-2 h-2 rounded-full p-0 flex items-center justify-center text-[0px]'
                                                : 'bg-blue-600 w-2 h-2 rounded-full p-0 flex items-center justify-center text-[0px]'
                                            : isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                                        }`}>
                                        {item.badge !== '•' && item.badge}
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="h-px bg-gray-200 mx-4" />

                <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-2xl p-3.5">
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <UserAvatar
                                    src={user?.profileImage}
                                    name={user?.name || "Admin"}
                                    fallbackImageUrl="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80"
                                    className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                />
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                            </div>

                            <div className="flex flex-col min-w-0">
                                <span className="text-sm font-semibold text-gray-900 truncate leading-tight">{user?.name || 'Administrator'}</span>
                                <span className="text-[11px] text-gray-500 font-medium truncate mt-0.5">Super Admin</span>
                            </div>
                        </div>

                        <div className="flex items-center space-x-1 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-bold text-emerald-700 uppercase tracking-wider">Online</span>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <button
                            onClick={() => dispatch(logout())}
                            className="flex items-center space-x-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-gray-700 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 hover:scale-[1.01] group outline-none cursor-pointer"
                        >
                            <LogOut size={18} className="text-gray-500 group-hover:text-red-600 transition-colors" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-col space-y-0.5 border-t border-gray-100">
                    <span className="text-[9px] text-gray-400">&copy; {new Date().getFullYear()} HR Management System</span>
                </div>
            </div>
        );
    };

    return (
        <>
            <header className="md:hidden flex items-center justify-between w-full h-16 px-4 bg-white border-b border-gray-200 fixed top-0 left-0 z-30 select-none shadow-sm">
                <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm">
                        M
                    </div>
                    <span className="text-sm font-bold text-gray-950 tracking-tight">HR Management</span>
                </div>

                <button
                    onClick={() => setIsOpen(true)}
                    className="p-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:text-gray-900 transition-all duration-200 hover:bg-gray-100"
                >
                    <Menu size={20} />
                </button>
            </header>

            <aside className="hidden md:flex flex-col w-[280px] h-full flex-shrink-0 z-20 border-r border-gray-200 bg-white">
                <SidebarContent />
            </aside>
            <div
                className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                <div
                    onClick={() => setIsOpen(false)}
                    className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                />
                <div
                    className={`absolute top-0 left-0 bottom-0 w-[280px] z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                >
                    <SidebarContent isMobile={true} />
                </div>
            </div>

            <div
                className={`fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 transition-all duration-300 ${isSearchOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                <div
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute inset-0 bg-black/35 backdrop-blur-xs"
                />
                <div
                    className={`relative w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden transition-all duration-300 transform ${isSearchOpen ? 'scale-100 translate-y-0' : 'scale-95 -translate-y-4'
                        }`}
                >
                    <div className="relative flex items-center border-b border-gray-150 px-4 py-3.5">
                        <Search className="h-5 w-5 text-gray-400 mr-3" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search pages (Employees, Attendance, Leaves, Reports...)"
                            className="flex-1 bg-transparent border-0 text-gray-900 text-sm placeholder-gray-400 outline-none focus:ring-0 w-full"
                            autoFocus={isSearchOpen}
                        />
                        <button
                            onClick={() => setIsSearchOpen(false)}
                            className="text-[10px] font-bold text-gray-500 hover:text-gray-900 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded-md transition-colors cursor-pointer"
                        >
                            ESC
                        </button>
                    </div>

                    <div className="p-3 max-h-[320px] overflow-y-auto space-y-1 bg-white">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">Navigation Links</span>
                        {[
                            { name: 'Dashboard Overview', path: '/admin-dashboard', icon: LayoutDashboard },
                            { name: 'Employee Directory', path: '/admin-dashboard/employees', icon: Users },
                            { name: 'Add New Employee', path: '/admin-dashboard/add-employees', icon: Users },
                            { name: 'Department Management', path: '/admin-dashboard/departments', icon: Building2 },
                            { name: 'Add New Department', path: '/admin-dashboard/add-department', icon: Building2 },
                            { name: 'Attendance Dashboard', path: '/admin-dashboard/attendance', icon: CalendarCheck },
                            { name: 'Late Penalties Management', path: '/admin-dashboard/late-penalties', icon: AlertTriangle },
                            { name: 'Leave Management', path: '/admin-dashboard/leaves', icon: CalendarDays },
                            { name: 'Holiday Management', path: '/admin-dashboard/holidays', icon: Calendar },
                            { name: 'Salary Management', path: '/admin-dashboard/salary', icon: Wallet },
                            { name: 'Reports & Analytics', path: '/admin-dashboard/reports', icon: PieChart },
                            { name: 'Announcements Board', path: '/admin-dashboard/announcements', icon: Megaphone },
                        ]
                            .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map((item) => (
                                <button
                                    key={item.name}
                                    onClick={() => {
                                        navigate(item.path);
                                        setIsSearchOpen(false);
                                    }}
                                    className="flex items-center justify-between w-full px-2.5 py-2 rounded-lg text-sm text-gray-700 hover:text-gray-950 hover:bg-gray-50 transition-all text-left group cursor-pointer"
                                >
                                    <div className="flex items-center space-x-2.5">
                                        <item.icon size={16} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                                        <span>{item.name}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-gray-400 group-hover:text-gray-600" />
                                </button>
                            ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminSidebar;