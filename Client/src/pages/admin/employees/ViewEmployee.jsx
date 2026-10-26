import React, { useEffect, useState } from 'react';
import {
    X,
    Mail,
    Phone,
    Calendar,
    Building2,
    Coins,
    MapPin,
    User,
    Shield,
    Cake,
    Heart,
    UserCheck,
    Sparkles,
    ArrowLeft,
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getEmployee } from '../../../store/employees/EmployeesThunk';

const ViewEmloyee = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API = import.meta.env.VITE_API_IMAGE;
    const dispatch = useDispatch();

    const { emp_loading, singleEmployee } = useSelector(
        (state) => state.employee || {}
    );

    const [activeTab, setActiveTab] = useState('overview');
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        if (id) {
            dispatch(getEmployee(id));
        }
    }, [dispatch, id]);

    // Reset the avatar fallback when switching to another employee/image.
    useEffect(() => {
        setImageError(false);
    }, [id, singleEmployee?.userId?.profileImage]);

    const handleClose = () => {
        navigate('/admin-dashboard/employees');
    };

    const employeeName = singleEmployee?.userId?.name?.trim() || 'Employee';
    const employeeInitial = employeeName.charAt(0).toUpperCase();
    const profileImage = singleEmployee?.userId?.profileImage;
    const imageSrc =
        profileImage && API
            ? `${API.replace(/\/$/, '')}/${profileImage.replace(/^\//, '')}`
            : profileImage || '';

    const formatDate = (value) => {
        if (!value) return 'N/A';

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return 'N/A';

        return date.toLocaleDateString('en-GB');
    };

    const formatSalary = (value) => {
        if (value === null || value === undefined || value === '') return 'N/A';

        const amount = Number(value);
        if (!Number.isFinite(amount)) return 'N/A';

        return amount.toLocaleString('en-IN');
    };

    if (emp_loading) {
        return <p className="p-6 text-sm font-medium text-gray-600">Loading employee...</p>;
    }

    if (!singleEmployee) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-gray-900/60" onClick={handleClose} />
                <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                    <h2 className="text-lg font-bold text-gray-900">Employee not found</h2>
                    <p className="mt-2 text-sm text-gray-500">
                        Employee details could not be loaded. Please try again.
                    </p>
                    <button
                        onClick={handleClose}
                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Back to Employees
                    </button>
                </div>
            </div>
        );
    }

    const InfoCard = ({ icon: Icon, iconClass, label, children }) => (
        <div className="flex items-center gap-3 rounded-xl border border-gray-100/60 bg-gray-50/50 p-3">
            <div className={`rounded-lg p-2 ${iconClass}`}>
                <Icon size={16} />
            </div>
            <div className="min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">
                    {label}
                </span>
                <span className="block text-xs font-semibold text-gray-700">
                    {children}
                </span>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <div
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-xs transition-opacity duration-300"
                onClick={handleClose}
            />

            {/* Modal card */}
            <div className="relative flex max-h-[95vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-gray-150 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                {/* Header banner */}
                <div className="relative h-32 flex-shrink-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-950">
                    <div className="absolute inset-0 bg-grid-white/[0.06] bg-[size:12px_12px]" />

                    <button
                        onClick={handleClose}
                        className="absolute left-4 top-4 flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 p-2 text-xs font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    <button
                        onClick={handleClose}
                        aria-label="Close employee details"
                        className="absolute right-4 top-4 cursor-pointer rounded-full bg-white/10 p-2 text-white backdrop-blur-xs transition-all duration-300 hover:rotate-90 hover:bg-white/20"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Profile avatar and employee details */}
                <div className="relative -mt-12 flex flex-shrink-0 flex-col gap-4 px-6 pb-4 sm:flex-row sm:items-end">
                    <div className="relative flex-shrink-0">
                        {imageSrc && !imageError ? (
                            <img
                                src={imageSrc}
                                alt={employeeName}
                                onError={() => setImageError(true)}
                                className="h-24 w-24 rounded-full border-4 border-white bg-gray-100 object-cover shadow-lg"
                            />
                        ) : (
                            <div
                                aria-label={`${employeeName} avatar`}
                                className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 shadow-lg"
                            >
                                {employeeInitial}
                            </div>
                        )}
                    </div>

                    <div className="space-y-1 pb-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-extrabold leading-tight text-gray-900">
                                {employeeName}
                            </h3>
                            {singleEmployee?.userId?.role && (
                                <span className="flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-blue-700">
                                    <Sparkles size={10} />
                                    {singleEmployee.userId.role}
                                </span>
                            )}
                        </div>
                        <p className="text-xs font-semibold text-gray-400">
                            {singleEmployee?.department?.dep_name || 'No department'} Department
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mt-4 flex flex-shrink-0 border-b border-gray-100 px-6">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`relative flex-1 cursor-pointer border-b-2 pb-3 text-center text-xs font-bold transition-all ${
                            activeTab === 'overview'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('work')}
                        className={`relative flex-1 cursor-pointer border-b-2 pb-3 text-center text-xs font-bold transition-all ${
                            activeTab === 'work'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        Employment &amp; Finance
                    </button>
                </div>

                {/* Tab content */}
                <div className="max-h-[350px] overflow-y-auto p-6">
                    {activeTab === 'overview' ? (
                        <div className="animate-in slide-in-from-bottom-2 space-y-4 fade-in duration-200">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <InfoCard icon={Mail} iconClass="bg-blue-50 text-blue-600" label="Email Address">
                                    <span className="truncate">{singleEmployee?.userId?.email || 'N/A'}</span>
                                </InfoCard>

                                <InfoCard icon={Phone} iconClass="bg-indigo-50 text-indigo-600" label="Contact Phone">
                                    {singleEmployee?.userId?.phone || 'N/A'}
                                </InfoCard>

                                <InfoCard icon={Cake} iconClass="bg-purple-50 text-purple-600" label="Date of Birth">
                                    {formatDate(singleEmployee?.dob)}
                                </InfoCard>

                                <InfoCard icon={Heart} iconClass="bg-pink-50 text-pink-600" label="Marital Status">
                                    {singleEmployee?.maritalStatus || 'N/A'}
                                </InfoCard>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-gray-100/60 bg-gray-50/50 p-3">
                                <div className="flex-shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                    <MapPin size={16} />
                                </div>
                                <div className="min-w-0">
                                    <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">
                                        Residential Address
                                    </span>
                                    <span className="mt-0.5 block text-xs font-semibold leading-relaxed text-gray-700">
                                        {singleEmployee?.userId?.address || 'No registered address'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in slide-in-from-bottom-2 space-y-4 fade-in duration-200">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <InfoCard icon={Shield} iconClass="bg-teal-50 text-teal-600" label="Employee ID">
                                    <span className="font-mono">{singleEmployee?.employeeId || 'N/A'}</span>
                                </InfoCard>

                                <InfoCard icon={Building2} iconClass="bg-sky-50 text-sky-600" label="Allocated Dept">
                                    {singleEmployee?.department?.dep_name || 'N/A'}
                                </InfoCard>

                                <InfoCard icon={Calendar} iconClass="bg-amber-50 text-amber-600" label="Date of Joining">
                                    {formatDate(
                                        singleEmployee?.dateOfJoining ||
                                        singleEmployee?.joiningDate ||
                                        singleEmployee?.createdAt ||
                                        singleEmployee?.createAt
                                    )}
                                </InfoCard>

                                <InfoCard icon={Coins} iconClass="bg-rose-50 text-rose-600" label="Salary Bracket">
                                    <span className="font-bold text-emerald-600">
                                        ₹{formatSalary(singleEmployee?.salary)}
                                    </span>
                                </InfoCard>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <InfoCard icon={User} iconClass="bg-violet-50 text-violet-600" label="Reporting Manager">
                                    {singleEmployee?.manager || 'N/A'}
                                </InfoCard>

                                <InfoCard icon={UserCheck} iconClass="bg-emerald-50 text-emerald-600" label="Employment Status">
                                    {singleEmployee?.status || 'N/A'}
                                </InfoCard>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer actions */}
                <div className="flex flex-shrink-0 gap-3 border-t border-gray-100 bg-gray-50 p-6">
                    <button
                        onClick={() => navigate('/admin-dashboard/salary')}
                        className="flex-1 cursor-pointer rounded-xl bg-blue-600 py-2.5 text-center text-xs font-bold text-white shadow-md shadow-blue-500/10 transition-all hover:scale-[1.01] hover:bg-blue-700 hover:shadow-lg"
                    >
                        Manage Salary
                    </button>
                    <button
                        onClick={() => navigate('/admin-dashboard/attendance')}
                        className="flex-1 cursor-pointer rounded-xl border border-gray-200 bg-white py-2.5 text-center text-xs font-bold text-gray-700 shadow-sm transition-all hover:scale-[1.01] hover:bg-gray-50"
                    >
                        Attendance Card
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewEmloyee;
