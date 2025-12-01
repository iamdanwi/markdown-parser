"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  language?: string;
  value: string;
}

export function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-md bg-muted border border-border">
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={onCopy}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-background/80 border border-border text-muted-foreground hover:text-foreground transition-all shadow-sm backdrop-blur-sm"
          aria-label="Copy code"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-[85%] leading-[1.45]">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
}
