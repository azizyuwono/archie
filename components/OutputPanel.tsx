"use client";

import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { CopyButton } from "./CopyButton";
import {
    FileText,
    Code2,
    Settings2,
    Sparkles,
    Download,
    Loader2,
    FileCode,
    Wand2,
} from "lucide-react";
import { MarkdownRenderer } from "./shared/MarkdownRenderer";
import { MasterPromptViewer } from "./MasterPromptViewer";
import { TableOfContents } from "./TableOfContents";
import { MoodBoard } from "./MoodBoard";
import { generateScaffold, flattenProject } from "@/lib/scaffolder";
import { useWizard } from "@/contexts/WizardContext";
import { toast } from "@/components/ui/sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { marked } from "marked";


interface OutputPanelProps {
    outputs: {
        prd: string;
        masterPrompt: string;
        cursorRules: string;
    };
    isGenerating?: boolean;
    appName?: string;
}

export function OutputPanel({ outputs, isGenerating, appName }: OutputPanelProps) {
    const [isExporting, setIsExporting] = useState(false);
    const hasContent = outputs.prd || outputs.masterPrompt || outputs.cursorRules;

    // Memoize the markdown content to prevent unnecessary re-renders
    const memoizedPRD = useMemo(() => outputs.prd, [outputs.prd]);
    const memoizedCursorRules = useMemo(() => outputs.cursorRules, [outputs.cursorRules]);
    const memoizedMasterPrompt = useMemo(() => outputs.masterPrompt, [outputs.masterPrompt]);

    /**
     * PDF export with direct download using html2pdf.js
     * Downloads PDF file AND opens preview in new tab
     */
    const handleExportPDF = async () => {
        if (!outputs.prd) return;
        setIsExporting(true);

        try {
            // Configure marked for clean output
            marked.setOptions({
                gfm: true,
                breaks: true,
            });

            const htmlContent = marked.parse(outputs.prd) as string;
            const fileName = `${(appName || "Project").replace(/[^a-zA-Z0-9]/g, "_")}_PRD_${new Date().toISOString().split('T')[0]}.pdf`;



            // Build HTML with modern professional styles
            const printHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${(appName || "Project")} - PRD</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #7c3aed;
            --primary-dark: #5b21b6;
            --primary-light: #a78bfa;
            --text: #1e293b;
            --text-muted: #64748b;
            --bg: #ffffff;
            --bg-subtle: #f8fafc;
            --border: #e2e8f0;
            --radius: 12px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: 15px;
            line-height: 1.7;
            color: var(--text);
            background: var(--bg);
            max-width: 850px;
            margin: 0 auto;
            padding: 32px;
            -webkit-font-smoothing: antialiased;
        }

        /* Header - Modern minimal */
        .doc-header {
            margin-bottom: 40px;
            padding-bottom: 24px;
            border-bottom: 1px solid var(--border);
        }

        .doc-header h1 {
            font-size: 32px;
            font-weight: 700;
            color: var(--text);
            margin: 0 0 12px 0;
            letter-spacing: -0.5px;
        }

        .doc-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 20px;
            font-size: 13px;
            color: var(--text-muted);
        }

        .doc-meta span {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .badge {
            display: inline-flex;
            align-items: center;
            padding: 4px 10px;
            background: linear-gradient(135deg, var(--primary), var(--primary-light));
            color: white;
            font-size: 11px;
            font-weight: 600;
            border-radius: 20px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* Typography */
        h1, h2, h3, h4 {
            color: var(--text);
            font-weight: 600;
            line-height: 1.3;
            margin-top: 32px;
            margin-bottom: 16px;
        }

        h1 { font-size: 26px; }
        h2 { font-size: 22px; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
        h3 { font-size: 18px; color: var(--primary-dark); }
        h4 { font-size: 16px; color: var(--text-muted); }

        p {
            margin: 12px 0;
            color: var(--text);
        }

        /* Lists - Clean and modern */
        ul, ol {
            margin: 16px 0;
            padding-left: 24px;
        }

        li {
            margin: 8px 0;
            padding-left: 4px;
        }

        li::marker {
            color: var(--primary);
        }

        /* Code - Modern styling */
        code {
            font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
            font-size: 13px;
            background: var(--bg-subtle);
            color: var(--primary-dark);
            padding: 3px 8px;
            border-radius: 6px;
            border: 1px solid var(--border);
        }

        pre {
            background: #1e293b;
            color: #e2e8f0;
            border-radius: var(--radius);
            padding: 20px;
            overflow-x: auto;
            margin: 20px 0;
            font-size: 13px;
            line-height: 1.6;
        }

        pre code {
            background: none;
            border: none;
            padding: 0;
            color: inherit;
        }

        /* Tables - Modern design */
        table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0;
            margin: 24px 0;
            border-radius: var(--radius);
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.1);
        }

        th {
            background: var(--primary);
            color: white;
            padding: 14px 16px;
            text-align: left;
            font-weight: 600;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        td {
            padding: 12px 16px;
            border-bottom: 1px solid var(--border);
            font-size: 14px;
        }

        tr:last-child td {
            border-bottom: none;
        }

        tr:nth-child(even) td {
            background: var(--bg-subtle);
        }

        /* Links */
        a {
            color: var(--primary);
            text-decoration: none;
            font-weight: 500;
            transition: color 0.2s;
        }

        a:hover {
            color: var(--primary-dark);
            text-decoration: underline;
        }

        /* Blockquotes */
        blockquote {
            margin: 24px 0;
            padding: 16px 20px;
            background: linear-gradient(to right, var(--bg-subtle), var(--bg));
            border-left: 4px solid var(--primary);
            border-radius: 0 var(--radius) var(--radius) 0;
            font-style: italic;
            color: var(--text-muted);
        }

        blockquote p {
            margin: 0;
        }

        /* Horizontal rules */
        hr {
            border: none;
            height: 1px;
            background: linear-gradient(to right, transparent, var(--border), transparent);
            margin: 40px 0;
        }

        /* Strong/Bold */
        strong {
            font-weight: 600;
            color: var(--text);
        }

        /* Checkboxes */
        input[type="checkbox"] {
            width: 16px;
            height: 16px;
            margin-right: 10px;
            accent-color: var(--primary);
        }

        /* Footer */
        .doc-footer {
            margin-top: 60px;
            padding-top: 24px;
            border-top: 1px solid var(--border);
            text-align: center;
            color: var(--text-muted);
            font-size: 12px;
        }

        /* Print styles */
        @media print {
            @page {
                margin: 1.5cm;
                size: A4;
            }

            body {
                font-size: 11pt;
                max-width: none;
                padding: 0;
            }

            .doc-header {
                margin-bottom: 24pt;
            }

            th {
                background: var(--primary) !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            pre {
                background: #1e293b !important;
                color: #e2e8f0 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            tr:nth-child(even) td {
                background: var(--bg-subtle) !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            blockquote {
                background: var(--bg-subtle) !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            .badge {
                background: var(--primary) !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            h1, h2, h3, h4 { page-break-after: avoid; }
            table, pre, blockquote { page-break-inside: avoid; }
            
            .doc-footer { display: none; }
        }
    </style>
</head>
<body>
    <header class="doc-header">
        <h1>${appName || "Project"}</h1>
        <div class="doc-meta">
            <span class="badge">PRD</span>
            <span>${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
    </header>

    <main class="content">
        ${htmlContent}
    </main>

    <script></script>
</body>
</html>
        `;

            // Open HTML in new window for print/PDF
            const previewWindow = window.open('', '_blank');
            if (!previewWindow) {
                toast.error("Popup blocked. Allow popups and try again");
                setIsExporting(false);
                return;
            }

            previewWindow.document.write(printHTML);
            previewWindow.document.close();

            // Wait for content to load, then trigger print dialog
            previewWindow.onload = () => {
                setTimeout(() => {
                    previewWindow.print();
                }, 300);
            };

            // Also trigger immediately in case onload already fired
            setTimeout(() => {
                if (previewWindow && !previewWindow.closed) {
                    previewWindow.print();
                }
            }, 500);

            toast.success("Print dialog opened. Save as PDF");
        } catch (error) {
            console.error('PDF export error:', error);
            toast.error("Failed to export");
        } finally {
            setIsExporting(false);
        }
    };

    const { formData } = useWizard();

    const handleDownloadScaffold = () => {
        try {
            const project = generateScaffold(appName || "my-app", formData.techStack, formData.vibe);
            const flattened = flattenProject(project);
            const blob = new Blob([JSON.stringify(flattened, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${project.name}-scaffold.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success("Project scaffold generated!");
        } catch (e) {
            toast.error("Failed to generate scaffold");
        }
    };

    return (
        <>
            <Card className="glass-panel overflow-hidden rounded-2xl">
                <CardHeader className="bg-transparent border-b border-zinc-200/50 dark:border-white/10 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-zinc-900 rounded-lg flex items-center justify-center">
                            <Sparkles className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-semibold text-zinc-900 dark:text-white tracking-tight">
                                Your Documentation
                            </CardTitle>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                {hasContent ? "Ready to use" : "Waiting for input"}
                            </p>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-6">
                    {isGenerating ? (
                        <div className="min-h-[400px] flex items-center justify-center">
                            <div className="text-center space-y-4 p-8">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                                    <Sparkles className="h-7 w-7 text-white animate-pulse" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                                        Generating documentation...
                                    </h3>
                                    <p className="text-xs text-zinc-500">
                                        This may take 30-60 seconds
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : !hasContent ? (
                        <div className="min-h-[400px] flex items-center justify-center">
                            <div className="text-center space-y-5 p-8">
                                <div className="w-20 h-20 bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-zinc-800 dark:to-zinc-900 rounded-2xl flex items-center justify-center mx-auto">
                                    <FileCode className="h-10 w-10 text-zinc-400" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                                        No documents yet
                                    </h3>
                                    <p className="text-zinc-500 text-sm max-w-xs">
                                        Fill out the form and generate your first PRD.
                                        We&apos;ll create everything you need to start building.
                                    </p>
                                </div>
                                <div className="flex justify-center gap-2">
                                    <span className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full text-xs font-medium">
                                        PRD
                                    </span>
                                    <span className="px-3 py-1.5 bg-fuchsia-50 dark:bg-fuchsia-900/30 text-fuchsia-600 dark:text-fuchsia-400 rounded-full text-xs font-medium">
                                        Prompt
                                    </span>
                                    <span className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-medium">
                                        Rules
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Tabs defaultValue="prd" className="w-full">
                            <TabsList className="grid w-full grid-cols-4 bg-zinc-100/80 dark:bg-zinc-800/80">
                                <TabsTrigger value="prd">📄 PRD</TabsTrigger>
                                <TabsTrigger value="visuals">🎨 Visuals</TabsTrigger>
                                <TabsTrigger value="prompt">🎯 Master Prompt</TabsTrigger>
                                <TabsTrigger value="cursorrules">⚙️ Cursor Rules</TabsTrigger>
                            </TabsList>

                            <TabsContent value="visuals" className="space-y-3 mt-4 slide-in-bottom">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-medium">
                                        Design tokens and visual direction
                                    </span>
                                </div>
                                <MoodBoard />
                            </TabsContent>

                            <TabsContent value="prd" className="space-y-3 mt-4 slide-in-right">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-medium">
                                        Comprehensive Product Requirements Document
                                    </span>
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={handleDownloadScaffold}
                                            size="sm"
                                            variant="outline"
                                            className="text-xs h-7 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                                        >
                                            <Code2 className="h-3 w-3 mr-1.5" />
                                            Scaffold
                                        </Button>
                                        <Button
                                            onClick={handleExportPDF}
                                            disabled={isExporting || !outputs.prd}
                                            size="sm"
                                            variant="outline"
                                            className="text-xs h-7"
                                        >
                                            {isExporting ? (
                                                <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                                            ) : (
                                                <Download className="h-3 w-3 mr-1.5" />
                                            )}
                                            PDF
                                        </Button>
                                        <CopyButton content={outputs.prd} />
                                    </div>
                                </div>

                                {/* Responsive Grid Layout: Content + ToC */}
                                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
                                    {/* Main PRD Content */}
                                    <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 max-h-[700px] overflow-y-auto shadow-sm">
                                        <MarkdownRenderer content={memoizedPRD} />
                                    </div>

                                    {/* Table of Contents - Desktop (Sticky) */}
                                    <div className="hidden lg:block">
                                        <TableOfContents content={memoizedPRD} />
                                    </div>
                                </div>

                                {/* Table of Contents - Mobile (Floating) */}
                                <div className="lg:hidden">
                                    <TableOfContents content={memoizedPRD} />
                                </div>
                            </TabsContent>

                            <TabsContent value="prompt" className="space-y-3 mt-4 slide-in-right">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-medium">
                                        Sequential prompts - copy each one individually
                                    </span>
                                </div>
                                <div className="max-h-[700px] overflow-y-auto">
                                    <MasterPromptViewer content={memoizedMasterPrompt} />
                                </div>
                            </TabsContent>

                            <TabsContent value="cursorrules" className="space-y-3 mt-4 slide-in-right">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-medium">
                                        Save as .cursorrules in your project root
                                    </span>
                                    <CopyButton content={outputs.cursorRules} />
                                </div>
                                <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 max-h-[700px] overflow-y-auto shadow-sm">
                                    <MarkdownRenderer content={memoizedCursorRules} />
                                </div>
                            </TabsContent>
                        </Tabs>
                    )}
                </CardContent >
            </Card >
        </>
    );
}
