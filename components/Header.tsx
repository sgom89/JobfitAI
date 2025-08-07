
import React from 'react';
import { SparklesIcon } from './Icon';

const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center space-x-3">
                    <SparklesIcon className="w-8 h-8 text-blue-600" />
                    <h1 className="text-2xl font-bold text-slate-900">
                        JobFit AI
                    </h1>
                </div>
                <p className="text-slate-500 mt-1">Your 4-agent AI assistant for crafting the perfect job application.</p>
            </div>
        </header>
    );
};

export default Header;
