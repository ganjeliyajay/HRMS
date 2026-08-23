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
    Briefcase,
    Cake,
    Heart,
    UserCheck,
    CheckCircle2,
    Sparkles,
    ArrowLeft
} from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { getEmployee } from '../../../store/employees/EmployeesThunk'

const ViewEmloyee = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const API = import.meta.env.VITE_API_IMAGE
    const dispatch = useDispatch()

    // Try to lookup employee in Redux store
    const { emp_loading, singleEmployee } = useSelector((state) => state.employee || { employees: [] })

    useEffect(() => {
        dispatch(getEmployee(id)).unwrap()
    }, [dispatch, id])

    const [activeTab, setActiveTab] = useState('overview')

    if (emp_loading) {
        return (<p>Loading...</p>)
    }
    const handleClose = () => {
        navigate('/admin-dashboard/employees')
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Overlay */}
            <div
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-xs transition-opacity duration-300"
                onClick={handleClose}
            />

            {/* Modal Card Container */}
            <div className="relative w-full max-w-xl bg-white border border-gray-150 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">

                {/* Visual Header Banner */}
                <div className="h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-950 relative">
                    <div className="absolute inset-0 bg-grid-white/[0.06] bg-[size:12px_12px]" />

                    {/* Back navigation button */}
                    <button
                        onClick={handleClose}
                        className="absolute top-4 left-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors flex items-center gap-1.5 text-xs font-bold backdrop-blur-xs cursor-pointer"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    {/* Close modal button */}
                    <button
                        onClick={handleClose}
                        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all hover:rotate-90 duration-300 cursor-pointer backdrop-blur-xs"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Profile Avatar & Header Info */}
                <div className="px-6 pb-4 relative -mt-12 flex flex-col sm:flex-row sm:items-end gap-4">
                    <div className="relative flex-shrink-0">
                        <img
                            src={
                                singleEmployee?.userId?.profileImage
                                    ? `${API}/${singleEmployee.userId.profileImage}`
                                    : "/default-avatar.png"
                            }
                            alt={singleEmployee?.userId?.name}
                            className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-lg bg-gray-100"
                        />
                        {/* <span className={`absolute bottom-1 right-1 w-5 h-5 border-4 border-white rounded-full ${
                            selectedEmployee.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`} /> */}
                    </div>

                    <div className="pb-1 space-y-1">
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-extrabold text-gray-900 leading-tight">
                                {singleEmployee?.userId?.name}
                            </h3>
                            <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Sparkles size={10} />
                                {singleEmployee?.userId?.role}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 font-semibold">
                            {singleEmployee?.department?.dep_name} Department
                        </p>
                    </div>
                </div>

                {/* Tab Selectors */}
                <div className="flex border-b border-gray-100 px-6 mt-4">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`flex-1 pb-3 text-xs font-bold transition-all relative border-b-2 text-center cursor-pointer ${activeTab === 'overview'
                            ? 'text-blue-600 border-blue-600'
                            : 'text-gray-400 border-transparent hover:text-gray-600'
                            }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('work')}
                        className={`flex-1 pb-3 text-xs font-bold transition-all relative border-b-2 text-center cursor-pointer ${activeTab === 'work'
                            ? 'text-blue-600 border-blue-600'
                            : 'text-gray-400 border-transparent hover:text-gray-600'
                            }`}
                    >
                        Employment & Finance
                    </button>
                </div>

                {/* Tab Contents */}
                <div className="p-6 overflow-y-auto max-h-[350px]">
                    {activeTab === 'overview' ? (
                        /* OVERVIEW TAB */
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-255">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                        <Mail size={16} />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Email Address</span>
                                        <span className="text-xs font-semibold text-gray-700 truncate block">{singleEmployee?.userId?.email}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                        <Phone size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Contact Phone</span>
                                        <span className="text-xs font-semibold text-gray-700 block">{singleEmployee?.userId?.phone || 'N/A'}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                        <Cake size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Date of Birth</span>
                                        <span className="text-xs font-semibold text-gray-700 block">
                                            {singleEmployee?.dob ? new Date(singleEmployee?.dob).toLocaleDateString('en-GB') : 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-pink-50 rounded-lg text-pink-600">
                                        <Heart size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Marital Status</span>
                                        <span className="text-xs font-semibold text-gray-700 block">{singleEmployee?.maritalStatus || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Full width Address */}
                            <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-start gap-3">
                                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 flex-shrink-0">
                                    <MapPin size={16} />
                                </div>
                                <div>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Residential Address</span>
                                    <span className="text-xs font-semibold text-gray-700 leading-relaxed block mt-0.5">
                                        {singleEmployee?.userId?.address || 'No registered address'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* WORK & FINANCE TAB */
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-255">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
                                        <Shield size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Employee ID</span>
                                        <span className="text-xs font-bold font-mono text-gray-800">{singleEmployee?.employeeId}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-sky-50 rounded-lg text-sky-600">
                                        <Building2 size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Allocated Dept</span>
                                        <span className="text-xs font-semibold text-gray-700">{singleEmployee?.department?.dep_name}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                        <Calendar size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Date of Joining</span>
                                        <span className="text-xs font-semibold text-gray-700">
                                            {singleEmployee?.createAt ? new Date(singleEmployee?.createAt).toLocaleDateString('en-GB') : 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                                        <Coins size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Salary Bracket</span>
                                        <span className="text-xs font-bold text-emerald-600">₹{Number(singleEmployee?.salary).toLocaleString("en-IN")}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-violet-50 rounded-lg text-violet-600">
                                        <User size={16} />
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Reporting Manager</span>
                                        <span className="text-xs font-semibold text-gray-700">{singleEmployee?.manager || 'N/A'}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100/60 flex items-center gap-3">
                                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                        <UserCheck size={16} />
                                    </div>
                                    {/* <div>
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Status</span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${singleEmployee.status === 'Active'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                            : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                            {singleEmployee.status}
                                        </span>
                                    </div> */}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Action Buttons */}
                <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
                    <button
                        onClick={() => showNotification(`Opening salary records for ${singleEmployee?.userId?.name}`)}
                        className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/10 hover:shadow-lg transition-all hover:scale-[1.01] cursor-pointer text-center"
                    >
                        Manage Salary
                    </button>
                    <button
                        onClick={() => showNotification(`Retrieving attendance records for ${singleEmployee?.userId?.name}`)}
                        className="flex-1 py-2.5 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 shadow-sm transition-all hover:scale-[1.01] cursor-pointer text-center"
                    >
                        Attendance Card
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ViewEmloyee  