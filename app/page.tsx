"use client";
import { useState, useEffect, useRef } from "react";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ModeToggle } from "@/components/mode-toggle";
import { parseMarkdown } from "@/lib/parser";
import { renderAST } from "@/lib/renderer";
import { ASTNode } from "@/lib/types";

export default function Home() {
    const [input, setInput] = useState(`This is a [Next.js](https://nextjs.org) project bootstrapped with [\`create-next-app\`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

\`\`\`bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying \`app/page.tsx\`. The page auto-updates as you edit the file.

This project uses [\`next/font\`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.`);
    const [parsed, setParsed] = useState<ASTNode | null>(null);
    const [activeTab, setActiveTab] = useState<'preview' | 'ast'>('preview');

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const isScrolling = useRef(false);

    const handleScroll = (source: 'textarea' | 'preview') => {
        const sourceEl = source === 'textarea' ? textareaRef.current : previewRef.current;
        const targetEl = source === 'textarea' ? previewRef.current : textareaRef.current;

        if (!sourceEl || !targetEl) return;

        if (isScrolling.current) return;
        isScrolling.current = true;

        const percentage = sourceEl.scrollTop / (sourceEl.scrollHeight - sourceEl.clientHeight);
        targetEl.scrollTop = percentage * (targetEl.scrollHeight - targetEl.clientHeight);

        setTimeout(() => {
            isScrolling.current = false;
        }, 50);
    };

    const handleParse = () => {
        const ast = parseMarkdown(input);
        setParsed(ast);
    };

    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const handleDownloadPDF = async () => {
        if (!parsed) return;
        
        try {
            setIsGeneratingPdf(true);
            const { pdf } = await import('@react-pdf/renderer');
            const { MarkdownPDF } = await import('@/lib/pdf-renderer');
            
            const blob = await pdf(<MarkdownPDF ast={parsed} />).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'markdown-preview.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    useEffect(() => {
        handleParse();
    }, [input]);

    return (
        <main className="flex h-screen w-full flex-col bg-background">
            <header className="flex items-center justify-between border-b px-6 py-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                        CP
                    </div>
                    <h1 className="text-lg font-semibold tracking-tight">Custom Markdown Parser</h1>
                </div>
                <div className="flex items-center gap-2">
                    <ModeToggle />
                    <Button 
                        onClick={handleDownloadPDF} 
                        size="sm" 
                        variant="default"
                        disabled={isGeneratingPdf}
                    >
                        {isGeneratingPdf ? (
                            <>
                                <span className="mr-2 h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                Generating...
                            </>
                        ) : (
                            'Download PDF'
                        )}
                    </Button>
                </div>
            </header>

            <div className="flex-1 overflow-hidden">
                <ResizablePanelGroup direction="horizontal" className="h-full w-full">
                    <ResizablePanel defaultSize={50} minSize={30} className="flex flex-col">
                        <div className="border-b px-4 py-2 text-xs font-medium text-muted-foreground bg-muted/30">
                            MARKDOWN INPUT
                        </div>
                        <Textarea
                            ref={textareaRef}
                            onScroll={() => handleScroll('textarea')}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className="flex-1 w-full resize-none border-0 p-6 font-mono text-sm leading-relaxed focus-visible:ring-0 rounded-none field-sizing-fixed"
                            placeholder="# Enter markdown here..."
                        />
                    </ResizablePanel>
                    
                    <ResizableHandle withHandle />
                    
                    <ResizablePanel defaultSize={50} minSize={30} className="flex flex-col bg-muted/10">
                        <div className="flex items-center justify-between border-b px-2 bg-muted/30">
                            <div className="flex">
                                <button
                                    onClick={() => setActiveTab('preview')}
                                    className={`px-4 py-2 text-xs font-medium transition-colors ${
                                        activeTab === 'preview' 
                                            ? 'border-b-2 border-primary text-foreground' 
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    PREVIEW
                                </button>
                                <button
                                    onClick={() => setActiveTab('ast')}
                                    className={`px-4 py-2 text-xs font-medium transition-colors ${
                                        activeTab === 'ast' 
                                            ? 'border-b-2 border-primary text-foreground' 
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    AST (JSON)
                                </button>
                            </div>
                        </div>

                        <div 
                            ref={previewRef}
                            onScroll={() => handleScroll('preview')}
                            className="flex-1 overflow-auto p-8 bg-background"
                        >
                            {activeTab === 'preview' && parsed && (
                                <div id="pdf-content" className="max-w-[900px] mx-auto text-[16px] leading-[1.5] text-foreground">
                                    {renderAST(parsed)}
                                </div>
                            )}
                            {activeTab === 'ast' && (
                                <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap">
                                    {JSON.stringify(parsed, null, 2)}
                                </pre>
                            )}
                        </div>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
        </main>
    );
} 