
import React, { useRef } from 'react';
import { SparklesIcon, UploadIcon, CheckCircleIcon, XCircleIcon } from './Icon';
import Spinner from './Spinner';

interface InputSectionProps {
    cvText: string;
    setCvText: (text: string) => void;
    jobDescription: string;
    setJobDescription: (text: string) => void;
    onAnalyze: () => void;
    isLoading: boolean;
    isRefining: boolean;
    error: string | null;
    cvFileName: string | null;
    onCvUpload: (file: File) => void;
    onCvRemove: () => void;
    isParsing: boolean;
    supportingDocFileName: string | null;
    onSupportingDocUpload: (file: File) => void;
    onSupportingDocRemove: () => void;
    isParsingSupportingDoc: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({
    cvText,
    jobDescription,
    setJobDescription,
    onAnalyze,
    isLoading,
    isRefining,
    error,
    cvFileName,
    onCvUpload,
    onCvRemove,
    isParsing,
    supportingDocFileName,
    onSupportingDocUpload,
    onSupportingDocRemove,
    isParsingSupportingDoc,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const supportingDocFileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onCvUpload(e.target.files[0]);
        }
        e.target.value = '';
    };

    const handleSupportingDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onSupportingDocUpload(e.target.files[0]);
        }
        e.target.value = '';
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const triggerSupportingDocFileSelect = () => {
        supportingDocFileInputRef.current?.click();
    };

    const isButtonDisabled = isLoading || !cvText || !jobDescription || isParsing || isParsingSupportingDoc;

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg space-y-6 sticky top-8">
            <h2 className="text-xl font-bold text-slate-800">Your Application Details</h2>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Upload your CV/Resume
                    </label>
                    <div className="mt-1">
                         {isParsing ? (
                            <div className="flex items-center justify-center p-3 bg-slate-100 rounded-lg">
                                <Spinner className="w-5 h-5 text-blue-600" />
                                <span className="ml-2 text-sm text-slate-600">Parsing your CV...</span>
                            </div>
                        ) : cvFileName ? (
                            <div className="flex items-center p-3 pl-4 bg-green-50 border border-green-200 rounded-lg">
                                <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0" />
                                <span className="ml-2 text-sm font-medium text-green-800 truncate" title={cvFileName}>{cvFileName}</span>
                                <button
                                    onClick={onCvRemove}
                                    className="ml-auto p-1 rounded-full hover:bg-green-100 disabled:opacity-50"
                                    disabled={isLoading}
                                    aria-label="Remove file"
                                >
                                    <XCircleIcon className="w-5 h-5 text-green-700 hover:text-green-900" />
                                </button>
                            </div>
                        ) : (
                             <>
                                <button
                                    type="button"
                                    onClick={triggerFileSelect}
                                    className="w-full flex justify-center items-center px-4 py-3 border border-dashed border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={isLoading}
                                >
                                    <UploadIcon className="w-5 h-5 mr-2 text-slate-500" />
                                    Select File (.pdf, .docx)
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    id="cv-upload"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    disabled={isLoading}
                                />
                            </>
                        )}
                    </div>
                </div>
                <div>
                    <label htmlFor="job-description" className="block text-sm font-medium text-slate-700 mb-1">
                        Paste the Job Description
                    </label>
                    <textarea
                        id="job-description"
                        rows={8}
                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow text-sm"
                        placeholder="Paste the job description you are applying for..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Upload Supporting Document (Optional)
                    </label>
                     <p className="text-xs text-slate-500 mb-2">Add a document with extra context, like a company values page or project brief.</p>
                    <div className="mt-1">
                         {isParsingSupportingDoc ? (
                            <div className="flex items-center justify-center p-3 bg-slate-100 rounded-lg">
                                <Spinner className="w-5 h-5 text-blue-600" />
                                <span className="ml-2 text-sm text-slate-600">Parsing document...</span>
                            </div>
                        ) : supportingDocFileName ? (
                            <div className="flex items-center p-3 pl-4 bg-green-50 border border-green-200 rounded-lg">
                                <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0" />
                                <span className="ml-2 text-sm font-medium text-green-800 truncate" title={supportingDocFileName}>{supportingDocFileName}</span>
                                <button
                                    onClick={onSupportingDocRemove}
                                    className="ml-auto p-1 rounded-full hover:bg-green-100 disabled:opacity-50"
                                    disabled={isLoading}
                                    aria-label="Remove file"
                                >
                                    <XCircleIcon className="w-5 h-5 text-green-700 hover:text-green-900" />
                                </button>
                            </div>
                        ) : (
                             <>
                                <button
                                    type="button"
                                    onClick={triggerSupportingDocFileSelect}
                                    className="w-full flex justify-center items-center px-4 py-3 border border-dashed border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={isLoading}
                                >
                                    <UploadIcon className="w-5 h-5 mr-2 text-slate-500" />
                                    Select File (.pdf, .docx)
                                </button>
                                <input
                                    ref={supportingDocFileInputRef}
                                    type="file"
                                    className="hidden"
                                    onChange={handleSupportingDocFileChange}
                                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    disabled={isLoading}
                                />
                            </>
                        )}
                    </div>
                </div>
            </div>
            {error && <p className="text-sm text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}
            <button
                onClick={onAnalyze}
                disabled={isButtonDisabled}
                className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 ease-in-out shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
                {isLoading ? (
                    <>
                        <Spinner className="w-5 h-5 mr-2" />
                        {isRefining ? 'Refining...' : 'Analyzing...'}
                    </>
                ) : (
                    <>
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        Analyze Application
                    </>
                )}
            </button>
        </div>
    );
};

export default InputSection;
