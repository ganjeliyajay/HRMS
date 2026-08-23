import { AlertTriangle } from "lucide-react";

const DeleteModal = ({ isOpen, title, message, onConfirm, onCancel, loading = false, }) => {

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-xs"
                onClick={onCancel}
            />

            <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden p-6 flex flex-col gap-4 text-center">

                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 mx-auto">
                    <AlertTriangle size={24} />
                </div>

                <div className="space-y-1">
                    <h3 className="text-lg font-bold text-gray-900">
                        {title}
                    </h3>

                    <p className="text-sm text-gray-500">
                        {message}
                    </p>
                </div>

                <div className="flex gap-3 mt-2">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 transition cursor-pointer"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default DeleteModal;