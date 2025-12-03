import React from 'react';
import JsonView from './JsonView';
import TableView from './TableView';

const ExtractionResults = ({ extractionData, viewMode, setViewMode, onDownload }) => {
    return (
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">Extraction Results</h2>
                <div className="flex space-x-2">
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
                    <button
                        onClick={() => onDownload('json')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
                    >
                        Download JSON
                    </button>
                </div>
            </div>
            <div className="border rounded-lg p-4 max-h-96 overflow-x-auto">
                {viewMode === 'json' ? (
                    <JsonView data={extractionData} />
                ) : (
                    <TableView document={extractionData} />
                )}
            </div>
        </div>
    );
};

export default ExtractionResults;
