import React from 'react';

const ImageUpload = ({ image, previewUrl, onImageUpload, onExtract, onCancel, isProcessing, fileInputRef }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Upload & Process</h2>
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onImageUpload}
                    className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none"
                />
            </div>
            {previewUrl && (
                <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-700 mb-2">Preview</h3>
                    <img src={previewUrl} alt="Preview" className="max-w-full h-48 object-contain border rounded-lg" />
                </div>
            )}
            <div className="flex space-x-4">
                <button
                    onClick={onExtract}
                    disabled={!image || isProcessing}
                    className={`flex-1 text-white py-3 px-6 rounded-lg font-medium relative overflow-hidden
            ${isProcessing
                            ? 'bg-indigo-600 cursor-wait'
                            : 'bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                >
                    {isProcessing ? (
                        <>
                            Processing
                            <span className="ml-1 inline-block animate-bounce">.</span>
                            <span className="ml-1 inline-block animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
                            <span className="ml-1 inline-block animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
                        </>
                    ) : 'Extract'}
                </button>
                <button
                    onClick={onCancel}
                    className="flex-1 bg-gray-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-600 transition-colors"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};

export default ImageUpload;
