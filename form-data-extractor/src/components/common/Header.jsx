import React from 'react';

const Header = () => {
    return (
        <header className="sticky top-0 z-50 bg-white shadow-lg border-b-4 border-indigo-500">
            <div className="container mx-auto px-6 py-4">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    📋 Form Data Extractor
                </h1>
            </div>
        </header>
    );
};

export default Header;
