import React from 'react';
import { ASTNode } from './types';
import { CodeBlock } from '@/components/code-block';

export function renderAST(node: ASTNode, key: string = 'root'): React.ReactNode {
  switch (node.type) {
    case 'root':
      return (
        <div key={key} className="space-y-4">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </div>
      );
    case 'heading':
      const Tag = `h${node.level}` as React.ElementType;
      return (
        <Tag key={key} className="font-bold text-foreground mt-6 mb-2 scroll-m-20 tracking-tight">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </Tag>
      );
    case 'paragraph':
      return (
        <p key={key} className="leading-7 text-foreground/90 [&:not(:first-child)]:mt-6">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </p>
      );
    case 'bold':
      return (
        <strong key={key} className="font-bold text-foreground">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </strong>
      );
    case 'italic':
      return (
        <em key={key} className="italic text-foreground">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </em>
      );
    case 'link':
      return (
        <a key={key} href={node.href} className="font-medium text-primary underline underline-offset-4 hover:text-primary/80" target="_blank" rel="noreferrer">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </a>
      );
    case 'code-inline':
      return (
        <code key={key} className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold text-foreground">
          {node.value}
        </code>
      );
    case 'code-block':
      return (
        <CodeBlock 
          key={key} 
          language={node.language} 
          value={node.value || ''} 
        />
      );
    case 'list':
      return (
        <ul key={key} className="my-6 ml-6 list-disc [&>li]:mt-2">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </ul>
      );
    case 'list-item':
      return (
        <li key={key}>
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </li>
      );
    case 'text':
      return <span key={key}>{node.value}</span>;
    default:
      return null;
  }
}
