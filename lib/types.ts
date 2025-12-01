export type NodeType = 'root' | 'heading' | 'paragraph' | 'text' | 'bold' | 'italic' | 'link' | 'code-inline' | 'code-block' | 'list' | 'list-item';

export interface ASTNode {
    type: NodeType;
    value?: string;
    children?: ASTNode[];
    level?: number;
    language?: string;
    href?: string;
}
