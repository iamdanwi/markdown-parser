export type NodeType = 'root' | 'heading' | 'paragraph' | 'text' | 'bold' | 'italic' | 'strikethrough' | 'link' | 'image' | 'code-inline' | 'code-block' | 'list' | 'list-item' | 'task-list-item' | 'blockquote' | 'horizontal-rule';

export interface ASTNode {
    type: NodeType;
    value?: string;
    children?: ASTNode[];
    level?: number;
    language?: string;
    href?: string;
    src?: string;
    alt?: string;
    checked?: boolean;
    ordered?: boolean;
}
