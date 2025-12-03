import React from 'react';

const JsonView = ({ data }) => {
    return (
        <pre className="text-sm text-gray-800 text-left font-mono whitespace-pre overflow-x-auto">
            {JSON.stringify(data, null, 2)}
        </pre>
    );
};

export default JsonView;
