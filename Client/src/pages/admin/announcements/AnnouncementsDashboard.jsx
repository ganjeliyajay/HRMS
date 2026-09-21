import React, { useState, useEffect } from 'react';
import {
    Megaphone,
    PlusCircle,
    Trash2,
    Edit3,
    Search,
    Filter,
    Users,
    Shield,
    Globe,
    AlertCircle,
    CheckCircle2,
    X
} from 'lucide-react';
import API from '../../../services/axios';

const AnnouncementsDashboard = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [audienceFilter, setAudienceFilter] = useState('All');
    const [toast, setToast] = useState(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: 'General',
        targetAudience: 'all'
    });
    const [submitting, setSubmitting] = useState(false);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchAnnouncements = React.useCallback(async () => {
        setLoading(true);
        try {
            const res = await API.get('announcements');
            if (res.data?.announcements) {
                setAnnouncements(res.data.announcements);
            }
        } catch (err) {
            showToast(err.message || 'Failed to fetch announcements', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData({ title: '', content: '', category: 'General', targetAudience: 'all' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (ann) => {
        setEditingId(ann._id);
        setFormData({
            title: ann.title || '',
            content: ann.content || '',
            category: ann.category || 'General',
            targetAudience: ann.targetAudience || 'all'
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingId) {
                await API.put(`announcements/${editingId}`, formData);
                showToast('Announcement updated successfully');
            } else {
                await API.post('announcements', formData);
                showToast('Announcement published successfully');
            }
            setIsModalOpen(false);
            fetchAnnouncements();
        } catch (err) {
            showToast(err.message || 'Failed to save announcement', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this announcement?')) return;
        try {
            await API.delete(`announcements/${id}`);
            showToast('Announcement deleted successfully');
            fetchAnnouncements();
        } catch (err) {
            showToast(err.message || 'Failed to delete announcement', 'error');
        }
    };

    const filtered = announcements.filter((ann) => {
        const matchesAudience = audienceFilter === 'All' || ann.targetAudience === audienceFilter;
        const matchesSearch =
            ann.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ann.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ann.category?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesAudience && matchesSearch;
    });

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto">
            {/* Toast notification */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-800 animate-fade-in">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertCircle size={18} className="text-rose-400" />
                    )}
                    <span className="text-xs font-medium">{toast.message}</span>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Announcements</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">
                        Broadcast organization-wide news, employee notices, or executive memos.
                    </p>
                </div>

                <button
                    onClick={handleOpenCreate}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                >
                    <PlusCircle size={15} />
                    <span>Create Announcement</span>
                </button>
            </div>

            {/* Filter and Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-6">
                <div className="relative flex-1 max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search announcements..."
                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500 text-gray-900 shadow-2xs"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-gray-400" />
                    <select
                        value={audienceFilter}
                        onChange={(e) => setAudienceFilter(e.target.value)}
                        className="bg-white border border-gray-200 rounded-xl text-xs px-3 py-2 text-gray-700 outline-none shadow-2xs cursor-pointer"
                    >
                        <option value="All">All Audiences</option>
                        <option value="all">Public (Everyone)</option>
                        <option value="employees">Employees Only</option>
                        <option value="admin">Admin Only</option>
                    </select>
                </div>
            </div>

            {/* Announcements Grid */}
            {loading ? (
                <div className="flex justify-center p-12 text-gray-400">
                    <span className="text-xs font-medium">Loading announcements...</span>
                </div>
            ) : !filtered.length ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-xs">
                    <Megaphone size={36} className="text-gray-300 mx-auto mb-2" />
                    <h3 className="text-sm font-bold text-gray-800">No announcements found</h3>
                    <p className="text-xs text-gray-400 mt-1">Publish a notice or adjust your search criteria</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((ann) => (
                        <div
                            key={ann._id}
                            className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                                        {ann.category || 'General'}
                                    </span>

                                    <span
                                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                            ann.targetAudience === 'admin'
                                                ? 'bg-purple-50 text-purple-700 border border-purple-100'
                                                : ann.targetAudience === 'employees'
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                                        }`}
                                    >
                                        {ann.targetAudience === 'admin' ? (
                                            <Shield size={10} />
                                        ) : ann.targetAudience === 'employees' ? (
                                            <Users size={10} />
                                        ) : (
                                            <Globe size={10} />
                                        )}
                                        <span className="capitalize">{ann.targetAudience}</span>
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-gray-900 leading-snug mb-2">{ann.title}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">{ann.content}</p>
                            </div>

                            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                                <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleOpenEdit(ann)}
                                        className="p-1.5 hover:bg-gray-100 text-gray-500 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                                        title="Edit"
                                    >
                                        <Edit3 size={14} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(ann._id)}
                                        className="p-1.5 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                                        title="Delete"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal: Create / Edit Announcement */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
                    <div className="relative w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-gray-150">
                            <h3 className="text-base font-bold text-gray-900">
                                {editingId ? 'Edit Announcement' : 'New Announcement'}
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g. Annual Company Offsite 2026"
                                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                                    <input
                                        type="text"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        placeholder="General, Event, Notice"
                                        className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Target Audience</label>
                                    <select
                                        value={formData.targetAudience}
                                        onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                                        className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500 bg-white"
                                    >
                                        <option value="all">Everyone (All)</option>
                                        <option value="employees">Employees Only</option>
                                        <option value="admin">Admin Only</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Message Content</label>
                                <textarea
                                    required
                                    rows={5}
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Write your announcement details here..."
                                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500 resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                >
                                    {submitting ? 'Saving...' : editingId ? 'Update' : 'Publish'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnnouncementsDashboard;
