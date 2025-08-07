import React from 'react';
import Spinner from './Spinner';
import type { IconProps } from './Icon';

interface AgentCardProps {
    title: string;
    icon: React.ReactElement<IconProps>;
    isLoading: boolean;
    children: React.ReactNode;
}

const AgentCard: React.FC<AgentCardProps> = ({ title, icon, isLoading, children }) => {
    const hasContent = React.Children.count(children) > 0;

    if (!isLoading && !hasContent) {
        return null; // Don't render the card if there's no loading or content
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200/50 transition-all duration-300 ease-in-out">
            <div className="flex items-center space-x-3 mb-4">
                <div className="text-blue-600">{React.cloneElement(icon, { className: "w-6 h-6" })}</div>
                <h3 className="text-lg font-bold text-slate-800">{title}</h3>
            </div>
            {isLoading ? (
                <div className="flex items-center justify-center py-10">
                    <Spinner className="w-8 h-8 text-blue-600" />
                    <span className="ml-3 text-slate-500">Agent is working...</span>
                </div>
            ) : (
                <div className="prose prose-sm max-w-none prose-slate">
                    {children}
                </div>
            )}
        </div>
    );
};

export default AgentCard;