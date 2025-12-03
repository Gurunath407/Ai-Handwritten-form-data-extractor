import React from 'react';

const EditModal = ({ isOpen, extraction, editData, setEditData, onSave, onClose }) => {
    if (!isOpen || !extraction) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Edit Extraction #{extraction.id}</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                            <input
                                type="text"
                                value={editData.documentType || ''}
                                onChange={(e) => setEditData({ ...editData, documentType: e.target.value })}
                                className="w-full p-2 border rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Run ID</label>
                            <input
                                type="text"
                                value={editData.runId || ''}
                                onChange={(e) => setEditData({ ...editData, runId: e.target.value })}
                                className="w-full p-2 border rounded font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Result JSON</label>
                            <textarea
                                rows="12"
                                value={editData.resultJson || ''}
                                onChange={(e) => setEditData({ ...editData, resultJson: e.target.value })}
                                className="w-full p-2 border rounded font-mono text-sm"
                                style={{
                                    fontFamily: 'monospace',
                                    textAlign: 'left',
                                    direction: 'ltr',
                                    whiteSpace: 'pre-wrap',
                                    overflowWrap: 'break-word',
                                    lineHeight: '1.4',
                                    fontSize: '13px'
                                }}
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg font-medium hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSave}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditModal;
