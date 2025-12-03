import React from 'react';

const ExtractionsList = ({
    extractions,
    loadingExtractions,
    onRefresh,
    onDeleteAll,
    onView,
    onEdit,
    onDelete
}) => {
    return (
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">Manage All Extractions</h2>
                <div className="flex space-x-2">
                    <button
                        onClick={onDeleteAll}
                        disabled={loadingExtractions}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
                    >
                        Delete All
                    </button>
                    <button
                        onClick={onRefresh}
                        disabled={loadingExtractions}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {loadingExtractions ? 'Loading...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {loadingExtractions ? (
                <p className="text-center py-4 text-gray-600">Loading extractions...</p>
            ) : extractions.length === 0 ? (
                <p className="text-center py-4 text-gray-500">No extractions found.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white border border-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 border text-left">ID</th>
                                <th className="px-4 py-2 border text-left">Run ID</th>
                                <th className="px-4 py-2 border text-left">Doc Type</th>
                                <th className="px-4 py-2 border text-left">Created</th>
                                <th className="px-4 py-2 border text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {extractions.map((ex) => (
                                <tr key={ex.id} className="border-t hover:bg-gray-50">
                                    <td className="px-4 py-2 border">{ex.id}</td>
                                    <td className="px-4 py-2 border font-mono text-sm">{ex.runId}</td>
                                    <td className="px-4 py-2 border">{ex.documentType || '—'}</td>
                                    <td className="px-4 py-2 border">{new Date(ex.createdAt).toLocaleString()}</td>
                                    <td className="px-4 py-2 border space-x-2">
                                        <button
                                            onClick={() => onView(ex)}
                                            className="text-green-600 hover:text-green-800 font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => onEdit(ex)}
                                            className="text-indigo-600 hover:text-indigo-800 font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => onDelete(ex.id)}
                                            className="text-red-600 hover:text-red-800 font-medium"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ExtractionsList;
