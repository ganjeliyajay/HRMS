import { Briefcase, User } from 'lucide-react'
import React from 'react'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getMyProfile } from '../../store/employees/EmployeesThunk'

const EmployeeProfile = () => {
    const IMAGE_API = import.meta.env.VITE_API_IMAGE

    const disptach = useDispatch()

    const { singleEmployee } = useSelector(state => state.employee)

    useEffect(() => {
        disptach(getMyProfile()).unwrap()
    }, [disptach])


    return (

        <div className="space-y-6">

            {/* Profile Card Header */}
            <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs">
                {/* Banner backdrop */}
                <div className="h-32 bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-700 relative">
                    <div className="absolute inset-0 bg-grid-white/[0.04] bg-[size:16px_16px]" />
                </div>

                <div className="px-6 md:px-8 pb-6 relative">
                    {/* Portrait Shifted Up */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between -mt-16 gap-4">
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
                            <img
                                src={`${IMAGE_API}/${singleEmployee?.userId?.profileImage}`}
                                alt={singleEmployee?.userId?.name}
                                className="w-28 h-28 rounded-full border-4 border-white object-cover shadow-md z-10"
                            />
                            <div className="pb-1">
                                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 leading-tight">{singleEmployee?.userId?.name}</h2>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full inline-block mt-1">
                                    {singleEmployee?.designation}
                                </span>
                            </div>
                        </div>
                        <div className="pb-1">
                            <button
                                onClick={() => showNotification("Profile edits are handled by the HR Administrator.", "error")}
                                className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-805 bg-gray-800 transition-colors"
                            >
                                Request Info Update
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Professional Work Details Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                        <Briefcase size={16} className="text-blue-600" />
                        <span>Professional Information</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-y-4 pt-4 text-sm font-semibold text-gray-700">
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Employee ID</span>
                            <span className="mt-0.5 text-gray-850 font-mono text-xs">{singleEmployee?.employeeId}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Department</span>
                            <span className="mt-0.5 text-gray-805 text-gray-800">{singleEmployee?.department?.dep_name}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Reporting Manager</span>
                            <span className="mt-0.5 text-gray-805 text-gray-800">{singleEmployee?.manager?.name}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Date of Joining</span>
                            <span className="mt-0.5 text-gray-805 text-gray-800"> {new Date(singleEmployee?.userId?.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Office email</span>
                            <span className="mt-0.5 text-gray-800 text-xs truncate block">{singleEmployee?.userId?.email}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Work Desk</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.workDesk}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Designation</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.designation}</span>
                        </div>
                    </div>
                </div>

                {/* Personal Information Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                        <User size={16} className="text-indigo-600" />
                        <span>Personal Profile Info</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-y-4 pt-4 text-sm font-semibold text-gray-700">
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Date of Birth</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.dob}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Gender</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.gender}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Marital Status</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.maritalStatus}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Phone Number</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.userId?.phone}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">City</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.userId?.city}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">State</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.userId?.state}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Pincode</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.userId?.zip}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Country</span>
                            <span className="mt-0.5 text-gray-808 text-gray-800">{singleEmployee?.userId?.country}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Emergency Contact</span>
                            <span className="mt-0.5 text-gray-800">+91 99999 88888</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Residential Address</span>
                            <span className="mt-0.5 text-gray-800 leading-relaxed font-medium block">{singleEmployee?.userId?.address}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>

    )
}

export default EmployeeProfile