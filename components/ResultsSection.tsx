import React from 'react';
import type { AnalyzerResult, AuditResult, AgentName, ConfirmedEdit } from '../types';
import { AuditStatus } from '../types';
import AgentCard from './AgentCard';
import Spinner from './Spinner';
import { SparklesIcon, ClipboardIcon, CheckCircleIcon, WrenchIcon, DocumentTextIcon, LightBulbIcon, ChartBarIcon } from './Icon';

interface ResultsSectionProps {
    agentLoadingStatus: Record<AgentName, boolean>;
    analyzerResult: AnalyzerResult | null;
    coverLetter: string | null;
    optimizedCv: string | null;
    auditResult: AuditResult | null;
    confirmedEdits: ConfirmedEdit[] | null;
    onConfirmEdit: (index: number, confirmed: boolean) => void;
    onRegenerate: () => void;
    isRefining: boolean;
}

const ResultsSection: React.FC<ResultsSectionProps> = ({
    agentLoadingStatus,
    analyzerResult,
    coverLetter,
    optimizedCv,
    auditResult,
    confirmedEdits,
    onConfirmEdit,
    onRegenerate,
    isRefining,
}) => {
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const hasResults = analyzerResult || coverLetter || optimizedCv || auditResult;
    const isLoading = Object.values(agentLoadingStatus).some(Boolean);

    return (
        <div className="space-y-8">
            {!hasResults && !isLoading && (
                 <div className="text-center p-12 bg-white rounded-xl shadow-lg border border-dashed border-slate-300">
                    <ChartBarIcon className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-2 text-lg font-medium text-slate-900">Ready to Analyze</h3>
                    <p className="mt-1 text-sm text-slate-500">Your application analysis will appear here.</p>
                </div>
            )}
           
            <AgentCard title="Agent 1: JobFit Analyzer" icon={<ChartBarIcon />} isLoading={agentLoadingStatus.analyzer}>
                {analyzerResult && <AnalyzerContent result={analyzerResult} />}
            </AgentCard>

            <AgentCard title="Agent 2: Cover Letter Craft" icon={<DocumentTextIcon />} isLoading={agentLoadingStatus.coverLetter}>
                {coverLetter && <TextContent text={coverLetter} onCopy={() => copyToClipboard(coverLetter)} />}
            </AgentCard>

            <AgentCard title="Agent 3: CV Optimizer" icon={<DocumentTextIcon />} isLoading={agentLoadingStatus.cvOptimizer}>
                {optimizedCv && <TextContent text={optimizedCv} onCopy={() => copyToClipboard(optimizedCv)} />}
            </AgentCard>

            <AgentCard title="Agent 4: Final Review & Alignment Auditor" icon={<LightBulbIcon />} isLoading={agentLoadingStatus.auditor}>
                {auditResult && (
                    <AuditorContent 
                        result={auditResult} 
                        confirmedEdits={confirmedEdits}
                        onConfirmEdit={onConfirmEdit}
                        onRegenerate={onRegenerate}
                        isRefining={isRefining}
                    />
                )}
            </AgentCard>
        </div>
    );
};

const AnalyzerContent: React.FC<{ result: AnalyzerResult }> = ({ result }) => (
    <div className="space-y-4 text-sm">
        <div className={`p-3 rounded-lg font-semibold ${result.successPrediction === 'Likely to Succeed' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
            Prediction: {result.successPrediction} (Confidence: {result.confidencePercentage}%)
        </div>
        <div>
            <h4 className="font-semibold text-slate-700">Summary:</h4>
            <p className="text-slate-600">{result.summaryEvaluation}</p>
        </div>
        <div>
            <h4 className="font-semibold text-slate-700">Key Matches:</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
                {result.keyMatches.map((match, i) => <li key={i}>{match}</li>)}
            </ul>
        </div>
        <div>
            <h4 className="font-semibold text-slate-700">Gaps & Recommendations:</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
                {result.gaps.map((gap, i) => <li key={i}>{gap}</li>)}
            </ul>
        </div>
    </div>
);

const TextContent: React.FC<{ text: string; onCopy: () => void }> = ({ text, onCopy }) => (
    <div className="relative">
        <button onClick={onCopy} className="absolute top-2 right-2 p-1.5 bg-slate-200/50 hover:bg-slate-300/70 rounded-md text-slate-600 hover:text-slate-800 transition">
            <ClipboardIcon className="w-4 h-4"/>
        </button>
        <pre className="whitespace-pre-wrap bg-slate-100/50 p-4 rounded-lg font-sans text-sm text-slate-700">{text}</pre>
    </div>
);

interface AuditorContentProps {
    result: AuditResult;
    confirmedEdits: ConfirmedEdit[] | null;
    onConfirmEdit: (index: number, confirmed: boolean) => void;
    onRegenerate: () => void;
    isRefining: boolean;
}

const AuditorContent: React.FC<AuditorContentProps> = ({ result, confirmedEdits, onConfirmEdit, onRegenerate, isRefining }) => {
    const isPerfect = result.status === AuditStatus.Perfect;
    const canRegenerate = confirmedEdits?.some(e => e.confirmed) ?? false;

    return (
        <div className="space-y-4 text-sm">
            <div className={`flex items-center space-x-3 p-3 rounded-lg font-semibold border ${isPerfect ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
                {isPerfect ? <CheckCircleIcon className="w-6 h-6" /> : <WrenchIcon className="w-6 h-6" />}
                <span>Status: {result.status}</span>
            </div>
             <div>
                <h4 className="font-semibold text-slate-700">Alignment Summary:</h4>
                <p className="text-slate-600">{result.summary}</p>
            </div>
            {result.requiredEdits && result.requiredEdits.length > 0 && (
                <div>
                    <h4 className="font-semibold text-slate-700">Required Edits:</h4>
                     {!confirmedEdits ? (
                        <ul className="list-disc list-inside space-y-1 text-slate-600">
                            {result.requiredEdits.map((edit, i) => <li key={i}>✏️ {edit}</li>)}
                        </ul>
                    ) : (
                        <div className="mt-4 p-4 bg-blue-50/50 border border-blue-200 rounded-lg">
                            <h5 className="font-bold text-slate-800">Confirm Suggestions</h5>
                            <p className="text-slate-600 mb-3">Check the box for any skills or experiences you have. The AI will then regenerate your documents to include them.</p>
                            <div className="space-y-3">
                                {confirmedEdits.map((edit, i) => (
                                     <label key={i} className="flex items-start p-3 bg-white rounded-md border border-slate-200 hover:border-blue-400 cursor-pointer transition">
                                        <input 
                                            type="checkbox"
                                            checked={edit.confirmed}
                                            onChange={(e) => onConfirmEdit(i, e.target.checked)}
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                                            disabled={isRefining}
                                        />
                                        <span className="ml-3 text-sm text-slate-700">{edit.text}</span>
                                    </label>
                                ))}
                            </div>
                             <button
                                onClick={onRegenerate}
                                disabled={isRefining || !canRegenerate}
                                className="w-full mt-4 flex items-center justify-center bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all"
                            >
                                {isRefining ? (
                                    <>
                                        <Spinner className="w-5 h-5 mr-2" />
                                        Refining...
                                    </>
                                ) : (
                                    <>
                                        <SparklesIcon className="w-5 h-5 mr-2" />
                                        Regenerate with Feedback
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            )}
             {result.proTip && (
                <div>
                    <h4 className="font-semibold text-slate-700">Pro Tip:</h4>
                    <p className="text-slate-600">💡 {result.proTip}</p>
                </div>
            )}
        </div>
    );
};

export default ResultsSection;