import React, { useEffect, useState } from 'react';
import { CalendarDays, PlusCircle, Clock, CheckCircle2, XCircle, AlertCircle, Calendar } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { applyLeave, cancelLeave, getMyLeaves } from '../../store/leaves/LeaveThunk';

const EmployeeLeaves = () => {
    const dispatch = useDispatch();
    const { myLeaves, leaveBalance, loading } = useSelector((s) => s.leave);

    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        leaveType: 'Casual Leave',
        startDate: '',
        endDate: '',
        reason: ''
    });

    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        dispatch(getMyLeaves());
    }, [dispatch]);

    const handleApply = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await dispatch(applyLeave(formData)).unwrap();
            showNotification('Leave application submitted successfully!');
            setIsApplyModalOpen(false);
            setFormData({ leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' });
            dispatch(getMyLeaves());
        } catch (error) {
            showNotification(error?.message || 'Failed to submit leave', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this pending leave request?')) return;
        try {
            await dispatch(cancelLeave(id)).unwrap();
            showNotification('Leave request cancelled.');
            dispatch(getMyLeaves());
        } catch (error) {
            showNotification(error?.message || 'Failed to cancel leave', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertCircle size={18} className="text-rose-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Leave Center</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">
                        Submit time-off requests, check balances, and monitor approval status.
                    </p>
                </div>
                <button
                    onClick={() => setIsApplyModalOpen(true)}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                >
                    <PlusCircle size={15} />
                    <span>Apply for Leave</span>
                </button>
            </div>

            {/* LEAVE BALANCE SUMMARY */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-semibold text-gray-400 block">Total Annual Quota</span>
                    <span className="text-2xl font-extrabold text-gray-900 block mt-1">{leaveBalance?.total ?? 24} Days</span>
                </div>
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-semibold text-gray-400 block">Remaining Balance</span>
                    <span className="text-2xl font-extrabold text-emerald-600 block mt-1">{leaveBalance?.remaining ?? 24} Days</span>
                </div>
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-semibold text-gray-400 block">Approved / Used</span>
                    <span className="text-2xl font-extrabold text-blue-600 block mt-1">{leaveBalance?.used ?? 0} Days</span>
                </div>
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-semibold text-gray-400 block">Pending Requests</span>
                    <span className="text-2xl font-extrabold text-amber-600 block mt-1">{leaveBalance?.pending ?? 0}</span>
                </div>
            </div>

            {/* LEAVE HISTORY TABLE */}
            <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
                <div className="p-5 border-b border-gray-150 flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900">My Leave Applications History</h3>
                    <span className="text-xs text-gray-400 font-semibold">{myLeaves?.length || 0} Records</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                <th className="py-3.5 px-6">Type</th>
                                <th className="py-3.5 px-6">Dates</th>
                                <th className="py-3.5 px-4">Days</th>
                                <th className="py-3.5 px-6">Reason</th>
                                <th className="py-3.5 px-6">Status</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-150">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-xs text-gray-400">Loading records...</td>
                                </tr>
                            ) : (myLeaves || []).length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-xs text-gray-400">
                                        No leave requests filed yet. Click "Apply for Leave" above.
                                    </td>
                                </tr>
                            ) : (
                                myLeaves.map((l) => {
                                    const startStr = new Date(l.startDate).toLocaleDateString();
                                    const endStr = new Date(l.endDate).toLocaleDateString();
                                    return (
                                        <tr key={l._id} className="hover:bg-gray-50/50">
                                            <td className="py-4 px-6 font-bold text-sm text-gray-900">{l.leaveType}</td>
                                            <td className="py-4 px-6 text-xs text-gray-600 font-semibold">{startStr} to {endStr}</td>
                                            <td className="py-4 px-4 text-xs font-bold text-gray-800">{l.totalDays} d</td>
                                            <td className="py-4 px-6 text-xs text-gray-500 max-w-xs truncate">{l.reason}</td>
                                            <td className="py-4 px-6">
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                                    l.status === 'Approved'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : l.status === 'Pending'
                                                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                            : l.status === 'Cancelled'
                                                                ? 'bg-gray-100 text-gray-600 border-gray-200'
                                                                : 'bg-rose-50 text-rose-700 border-rose-200'
                                                }`}>
                                                    {l.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {l.status === 'Pending' && (
                                                    <button
                                                        onClick={() => handleCancel(l._id)}
                                                        className="text-xs text-rose-600 hover:text-rose-800 font-bold transition-colors cursor-pointer"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* APPLY LEAVE MODAL */}
            {isApplyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-base font-bold text-gray-900">Apply for Leave</h3>
                            <button
                                onClick={() => setIsApplyModalOpen(false)}
                                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                            >
                                <XCircle size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleApply} className="p-6 space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Leave Type
                                </label>
                                <select
                                    value={formData.leaveType}
                                    onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                                >
                                    <option value="Casual Leave">Casual Leave</option>
                                    <option value="Sick Leave">Sick Leave</option>
                                    <option value="Paid Leave">Paid Leave</option>
                                    <option value="Unpaid Leave">Unpaid Leave</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        End Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Reason for Time Off
                                </label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="Briefly state reason for your absence..."
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsApplyModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                                >
                                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeLeaves;
