import { ASTNode } from './types';

export function parseMarkdown(markdown: string): ASTNode {
    const lines = markdown.split(/\r?\n/);
    const root: ASTNode = {
        type: 'root',
        children: [],
    };

    let i = 0;
    while (i < lines.length) {
        const line = lines[i];

        // Skip empty lines
        if (line.trim() === '') {
            i++;
            continue;
        }

        // Code Blocks
        if (line.startsWith('```')) {
            const language = line.slice(3).trim();
            let codeContent = '';
            i++;

            while (i < lines.length && !lines[i].startsWith('```')) {
                codeContent += lines[i] + '\n';
                i++;
            }
            // Skip closing fence
            if (i < lines.length) i++;

            root.children?.push({
                type: 'code-block',
                language,
                value: codeContent.trim(),
            });
            continue;
        }

        // Headings
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
            root.children?.push({
                type: 'heading',
                level: headingMatch[1].length,
                children: parseInline(headingMatch[2]),
            });
            i++;
            continue;
        }

        // Lists (Unordered)
        if (line.match(/^[\*\-]\s+(.+)/)) {
            const listNode: ASTNode = {
                type: 'list',
                children: [],
            };

            while (i < lines.length) {
                const listMatch = lines[i].match(/^[\*\-]\s+(.+)/);
                if (!listMatch) break;

                listNode.children?.push({
                    type: 'list-item',
                    children: parseInline(listMatch[1]),
                });
                i++;
            }
            root.children?.push(listNode);
            continue;
        }

        // Default to Paragraph
        root.children?.push({
            type: 'paragraph',
            children: parseInline(line),
        });
        i++;
    }

    return root;
}

function parseInline(text: string): ASTNode[] {
    const nodes: ASTNode[] = [];
    let i = 0;

    while (i < text.length) {
        // Inline Code `code`
        if (text[i] === '`') {
            const end = text.indexOf('`', i + 1);
            if (end !== -1) {
                if (i > 0) {
                    nodes.push({
                        type: 'text',
                        value: text.slice(i, end),
                    });
                }

                nodes.push({
                    type: 'code-inline',
                    value: text.slice(i + 1, end),
                });
                i = end + 1;
                continue;
            }
        }

        // Links [text](url)
        if (text[i] === '[') {
            const closeBracket = text.indexOf(']', i);
            if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
                const closeParen = text.indexOf(')', closeBracket);
                if (closeParen !== -1) {
                    const linkText = text.slice(i + 1, closeBracket);
                    const href = text.slice(closeBracket + 2, closeParen);

                    nodes.push({
                        type: 'link',
                        href,
                        children: parseInline(linkText),
                    });
                    i = closeParen + 1;
                    continue;
                }
            }
        }

        // Bold **
        if (text.slice(i, i + 2) === '**') {
            const end = text.indexOf('**', i + 2);
            if (end !== -1) {
                nodes.push({
                    type: 'bold',
                    children: parseInline(text.slice(i + 2, end)),
                });
                i = end + 2;
                continue;
            }
        }

        // Italic *
        if (text[i] === '*') {
            const end = text.indexOf('*', i + 1);
            if (end !== -1 && text[end + 1] !== '*') {
                nodes.push({
                    type: 'italic',
                    children: parseInline(text.slice(i + 1, end)),
                });
                i = end + 1;
                continue;
            }
        }

        // Text
        let textEnd = i;
        while (textEnd < text.length) {
            const char = text[textEnd];
            if (char === '`' || char === '[' || (char === '*' && text[textEnd + 1] === '*') || char === '*') {
                break;
            }
            if (text.slice(textEnd, textEnd + 2) === '**') break;

            textEnd++;
        }

        if (textEnd > i) {
            nodes.push({
                type: 'text',
                value: text.slice(i, textEnd),
            });
            i = textEnd;
        } else {
            nodes.push({
                type: 'text',
                value: text[i],
            });
            i++;
        }
    }

    return nodes;
}
