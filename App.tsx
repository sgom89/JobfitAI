
import React, { useState, useCallback } from 'react';
import type { AnalyzerResult, AuditResult, AgentName, ConfirmedEdit } from './types';
import { JobFitAnalyzerResult, FinalAuditResult, AuditStatus } from './types';
import { runJobFitAnalyzer, runCoverLetterCraft, runCvOptimizer, runFinalAuditor } from './services/geminiService';
import Header from './components/Header';
import InputSection from './components/InputSection';
import ResultsSection from './components/ResultsSection';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set the worker source for pdf.js to prevent errors.
// This must be done once, and it points to the worker script provided by the esm.sh CDN.
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.5.136/build/pdf.worker.mjs';


const App: React.FC = () => {
    const [cvText, setCvText] = useState<string>('');
    const [cvFileName, setCvFileName] = useState<string | null>(null);
    const [isParsing, setIsParsing] = useState<boolean>(false);
    
    const [jobDescription, setJobDescription] = useState<string>('');
    const [supportingDocText, setSupportingDocText] = useState<string>('');
    const [supportingDocFileName, setSupportingDocFileName] = useState<string | null>(null);
    const [isParsingSupportingDoc, setIsParsingSupportingDoc] = useState<boolean>(false);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isRefining, setIsRefining] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [analyzerResult, setAnalyzerResult] = useState<AnalyzerResult | null>(null);
    const [coverLetter, setCoverLetter] = useState<string | null>(null);
    const [optimizedCv, setOptimizedCv] = useState<string | null>(null);
    const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
    const [confirmedEdits, setConfirmedEdits] = useState<ConfirmedEdit[] | null>(null);

    const [agentLoadingStatus, setAgentLoadingStatus] = useState<Record<AgentName, boolean>>({
        analyzer: false,
        coverLetter: false,
        cvOptimizer: false,
        auditor: false,
    });
    
    const handleRemoveCv = () => {
        setCvFileName(null);
        setCvText('');
    };

    const handleRemoveSupportingDoc = () => {
        setSupportingDocFileName(null);
        setSupportingDocText('');
    };
    
    const parseFileToText = async (file: File): Promise<string> => {
        let text = '';
        const fileType = file.type;
        const fileName = file.name.toLowerCase();

        if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
            const arrayBuffer = await file.arrayBuffer();
            const doc = await pdfjsLib.getDocument(arrayBuffer).promise;
            const numPages = doc.numPages;
            const pageTexts = [];
            for (let i = 1; i <= numPages; i++) {
                const page = await doc.getPage(i);
                const content = await page.getTextContent();
                const pageText = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
                pageTexts.push(pageText);
            }
            text = pageTexts.join('\n\n');
        } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileName.endsWith('.docx')) {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            text = result.value;
        } else if (fileName.endsWith('.doc')) {
             throw new Error("Sorry, classic .doc files are not supported. Please save as .docx or .pdf and try again.");
        } else {
            throw new Error("Unsupported file type. Please upload a .pdf or .docx file.");
        }
        return text;
    };


    const handleCvFileUpload = async (file: File | null) => {
        if (!file) {
            handleRemoveCv();
            return;
        }

        setIsParsing(true);
        setError(null);
        setCvText('');
        setCvFileName(null);
        
        try {
            const text = await parseFileToText(file);
            if (text) {
                setCvText(text);
                setCvFileName(file.name);
            }
        } catch (e) {
            const message = e instanceof Error ? e.message : "Could not read the CV file. It might be corrupted or in an unsupported format.";
            console.error("Error parsing file:", e);
            setError(message);
            handleRemoveCv();
        } finally {
            setIsParsing(false);
        }
    };

    const handleSupportingDocFileUpload = async (file: File | null) => {
        if (!file) {
            handleRemoveSupportingDoc();
            return;
        }

        setIsParsingSupportingDoc(true);
        setError(null);
        setSupportingDocText('');
        setSupportingDocFileName(null);
        
        try {
            const text = await parseFileToText(file);
            if (text) {
                setSupportingDocText(text);
                setSupportingDocFileName(file.name);
            }
        } catch (e) {
            const message = e instanceof Error ? e.message : "Could not read the supporting document. It might be corrupted or in an unsupported format.";
            console.error("Error parsing supporting document:", e);
            setError(message);
            handleRemoveSupportingDoc();
        } finally {
            setIsParsingSupportingDoc(false);
        }
    };


    const handleAnalyze = useCallback(async () => {
        if (!cvText || !jobDescription) {
            setError("Please upload your CV and paste the job description.");
            return;
        }
        
        const combinedJobDescription = [
            jobDescription,
            supportingDocText ? `\n\n--- SUPPORTING DOCUMENT ---\n\n${supportingDocText}` : ''
        ].join('');

        setIsLoading(true);
        setError(null);
        setAnalyzerResult(null);
        setCoverLetter(null);
        setOptimizedCv(null);
        setAuditResult(null);
        setConfirmedEdits(null);

        try {
            // Agent 1: JobFit Analyzer
            setAgentLoadingStatus({ analyzer: true, coverLetter: false, cvOptimizer: false, auditor: false });
            const analyzerOutput = await runJobFitAnalyzer(cvText, combinedJobDescription);
            const parsedAnalyzerResult = JobFitAnalyzerResult.parse(analyzerOutput);
            setAnalyzerResult(parsedAnalyzerResult);
            setAgentLoadingStatus({ analyzer: false, coverLetter: true, cvOptimizer: true, auditor: false });

            // Agents 2 & 3: Cover Letter and CV Optimizer (run in parallel)
            const [coverLetterOutput, cvOptimizerOutput] = await Promise.all([
                runCoverLetterCraft(cvText, combinedJobDescription, JSON.stringify(parsedAnalyzerResult)),
                runCvOptimizer(cvText, combinedJobDescription, JSON.stringify(parsedAnalyzerResult))
            ]);
            setCoverLetter(coverLetterOutput);
            setOptimizedCv(cvOptimizerOutput);
            setAgentLoadingStatus({ analyzer: false, coverLetter: false, cvOptimizer: false, auditor: true });

            // Agent 4: Final Auditor
            if (coverLetterOutput && cvOptimizerOutput) {
                const auditorOutput = await runFinalAuditor(cvOptimizerOutput, coverLetterOutput, combinedJobDescription, JSON.stringify(parsedAnalyzerResult));
                const parsedAuditResult = FinalAuditResult.parse(auditorOutput);
                setAuditResult(parsedAuditResult);
                
                if (parsedAuditResult.status === AuditStatus.Refinement && parsedAuditResult.requiredEdits.length > 0) {
                    setConfirmedEdits(
                        parsedAuditResult.requiredEdits.map(edit => ({ text: edit, confirmed: false }))
                    );
                }
            }

        } catch (e) {
            console.error(e);
            setError("An error occurred while communicating with the AI. Please check your API key and try again.");
        } finally {
            setIsLoading(false);
            setAgentLoadingStatus({ analyzer: false, coverLetter: false, cvOptimizer: false, auditor: false });
        }
    }, [cvText, jobDescription, supportingDocText]);

    const handleConfirmedEditChange = (index: number, confirmed: boolean) => {
        setConfirmedEdits(prev => {
            if (!prev) return null;
            const newEdits = [...prev];
            newEdits[index] = { ...newEdits[index], confirmed };
            return newEdits;
        });
    };

    const handleRegenerateDocuments = useCallback(async () => {
        if (!confirmedEdits || !analyzerResult || !cvText || !jobDescription) {
            setError("Cannot perform refinement. Initial analysis data is missing.");
            return;
        }

        setIsRefining(true);
        setError(null);

        const userFeedback = confirmedEdits
            .filter(edit => edit.confirmed)
            .map(edit => `- ${edit.text}`)
            .join('\n');
        
        if (!userFeedback) {
            setError("Please select at least one change to incorporate.");
            setIsRefining(false);
            return;
        }
        
        const combinedJobDescription = [
            jobDescription,
            supportingDocText ? `\n\n--- SUPPORTING DOCUMENT ---\n\n${supportingDocText}` : ''
        ].join('');

        try {
            setAgentLoadingStatus({ analyzer: false, coverLetter: true, cvOptimizer: true, auditor: false });

            // Re-run agents 2 & 3 with user feedback
            const [newCoverLetter, newOptimizedCv] = await Promise.all([
                runCoverLetterCraft(cvText, combinedJobDescription, JSON.stringify(analyzerResult), userFeedback),
                runCvOptimizer(cvText, combinedJobDescription, JSON.stringify(analyzerResult), userFeedback)
            ]);
            
            setCoverLetter(newCoverLetter);
            setOptimizedCv(newOptimizedCv);
            
            // Clear the audit and refinement UI as it's now been actioned
            setAuditResult(prev => prev ? {...prev, summary: "Documents updated based on your feedback."} : null);
            setConfirmedEdits(null);

        } catch (e) {
            console.error(e);
            setError("An error occurred during refinement. Please try again.");
        } finally {
            setIsRefining(false);
            setAgentLoadingStatus({ analyzer: false, coverLetter: false, cvOptimizer: false, auditor: false });
        }
    }, [analyzerResult, confirmedEdits, cvText, jobDescription, supportingDocText]);

    return (
        <div className="min-h-screen bg-slate-100/50 text-slate-800">
            <Header />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-4">
                        <InputSection
                            cvText={cvText}
                            setCvText={setCvText}
                            jobDescription={jobDescription}
                            setJobDescription={setJobDescription}
                            onAnalyze={handleAnalyze}
                            isLoading={isLoading || isRefining}
                            isRefining={isRefining}
                            error={error}
                            cvFileName={cvFileName}
                            onCvUpload={handleCvFileUpload}
                            onCvRemove={handleRemoveCv}
                            isParsing={isParsing}
                            supportingDocFileName={supportingDocFileName}
                            onSupportingDocUpload={handleSupportingDocFileUpload}
                            onSupportingDocRemove={handleRemoveSupportingDoc}
                            isParsingSupportingDoc={isParsingSupportingDoc}
                        />
                    </div>
                    <div className="lg:col-span-8">
                        <ResultsSection
                            agentLoadingStatus={agentLoadingStatus}
                            analyzerResult={analyzerResult}
                            coverLetter={coverLetter}
                            optimizedCv={optimizedCv}
                            auditResult={auditResult}
                            confirmedEdits={confirmedEdits}
                            onConfirmEdit={handleConfirmedEditChange}
                            onRegenerate={handleRegenerateDocuments}
                            isRefining={isRefining}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
