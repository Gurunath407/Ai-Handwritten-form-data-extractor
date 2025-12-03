import React from 'react';
import ProgressBar from '../common/ProgressBar';

const ProcessingStatus = ({ messages, progress, isProcessing, messagesContainerRef }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Processing Status</h2>
            <div
                ref={messagesContainerRef}
                className="mb-6 max-h-64 overflow-y-auto space-y-2"
                style={{ scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9' }}
            >
                {messages.map((msg) => (
                    <div key={msg.id} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                            <p className="text-sm text-gray-700">{msg.text}</p>
                            <p className="text-xs text-gray-500">{msg.timestamp}</p>
                        </div>
                    </div>
                ))}
            </div>
            <ProgressBar progress={progress} isProcessing={isProcessing} />
        </div>
    );
};

export default ProcessingStatus;
