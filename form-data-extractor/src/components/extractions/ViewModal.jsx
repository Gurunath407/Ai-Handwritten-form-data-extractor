import React, { useState } from 'react';
import JsonView from '../results/JsonView';
import TableView from '../results/TableView';

const ViewModal = ({ isOpen, data, onClose }) => {
    const [viewMode, setViewMode] = useState('json');

    if (!isOpen || !data) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-800">Extraction Details</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                        &times;
                    </button>
                </div>
                <div className="p-4 flex space-x-2 border-b">
                    <button
                        onClick={() => setViewMode('json')}
                        className={`px-4 py-2 rounded-lg font-medium ${viewMode === 'json' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                    >
                        JSON View
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-4 py-2 rounded-lg font-medium ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                    >
                        Table View
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 max-h-[60vh]">
                    {viewMode === 'json' ? (
                        <JsonView data={data} />
                    ) : (
                        <TableView document={data} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewModal;
