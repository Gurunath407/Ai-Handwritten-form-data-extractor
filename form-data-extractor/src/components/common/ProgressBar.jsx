import React from 'react';

const ProgressBar = ({ progress, isProcessing }) => {
    if (!isProcessing) return null;

    return (
        <div className="mb-6">
            <style jsx>{`
        .progress-container {
          width: 100%;
          height: 12px;
          border-radius: 100px;
          overflow: hidden;
          background-color: #e5e7eb;
          position: relative;
          backface-visibility: hidden;
        }

        .progress-inner {
          background-image: linear-gradient(
            to right,
            #00cdac, #00c2c9, #00b4e3, #00a2f1,
            #008cef, #0088eb, #0085e6, #0081e2,
            #0090de, #009bd2, #00a3c1, #02aab0
          );
          height: 100%;
          transform-origin: left;
          animation: progress 2s infinite;
        }

        @keyframes progress {
          0% {
            transform: scaleX(0.1) translateX(-10%);
          }
          100% {
            transform: scaleX(0.8) translateX(150%);
          }
        }
      `}</style>

            <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{progress}%</span>
            </div>
            <div className="progress-container">
                <div className="progress-inner"></div>
            </div>
        </div>
    );
};

export default ProgressBar;
