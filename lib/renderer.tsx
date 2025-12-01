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
      const headingClasses = {
        1: "text-3xl font-semibold mt-6 mb-4 pb-2 border-b border-border",
        2: "text-2xl font-semibold mt-6 mb-4 pb-2 border-b border-border",
        3: "text-xl font-semibold mt-6 mb-4",
        4: "text-base font-semibold mt-6 mb-4",
        5: "text-sm font-semibold mt-6 mb-4",
        6: "text-xs font-semibold mt-6 mb-4 text-muted-foreground",
      };
      return (
        <Tag key={key} className={`${headingClasses[node.level as keyof typeof headingClasses]} scroll-m-20 tracking-tight`}>
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </Tag>
      );
    case 'paragraph':
      return (
        <p key={key} className="leading-7 [&:not(:first-child)]:mt-4 mb-4">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </p>
      );
    case 'bold':
      return (
        <strong key={key} className="font-semibold text-foreground">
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
        <a key={key} href={node.href} className="text-primary hover:underline decoration-primary underline-offset-2" target="_blank" rel="noreferrer">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </a>
      );
    case 'code-inline':
      return (
        <code key={key} className="relative rounded-md bg-muted px-[0.4em] py-[0.2em] font-mono text-[85%] font-normal text-foreground">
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
    case 'horizontal-rule':
      return <hr key={key} className="my-6 h-[0.25em] bg-border border-0" />;
    case 'blockquote':
      return (
        <blockquote key={key} className="my-4 border-l-[0.25em] border-border pl-4 text-muted-foreground">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </blockquote>
      );
    case 'image':
      return (
        <img 
          key={key} 
          src={node.src} 
          alt={node.alt} 
          className="rounded-md border border-border my-6 max-w-full h-auto" 
        />
      );
    case 'strikethrough':
      return (
        <del key={key} className="line-through text-muted-foreground">
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </del>
      );
    case 'task-list-item':
      return (
        <li key={key} className="flex items-start gap-2 my-1">
          <input 
            type="checkbox" 
            checked={node.checked} 
            readOnly 
            className="mt-1.5 h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <span className="text-foreground">
            {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
          </span>
        </li>
      );
    case 'list':
      const ListTag = node.ordered ? 'ol' : 'ul';
      const listClasses = node.ordered 
        ? "my-6 ml-6 list-decimal [&>li]:mt-2" 
        : "my-6 ml-6 list-disc [&>li]:mt-2";
        
      return (
        <ListTag key={key} className={listClasses}>
          {node.children?.map((child, index) => renderAST(child, `${key}-${index}`))}
        </ListTag>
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
