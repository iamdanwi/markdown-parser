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

        if (line.trim() === '') {
            i++;
            continue;
        }

        if (line.trim().startsWith('```')) {
            const indent = line.indexOf('```');
            const language = line.trim().slice(3).trim();
            let codeContent = '';
            i++;

            while (i < lines.length) {
                const currentLine = lines[i];
                if (currentLine.trim().startsWith('```')) {
                    i++;
                    break;
                }
                codeContent += (currentLine.slice(indent) || currentLine) + '\n';
                i++;
            }

            root.children?.push({
                type: 'code-block',
                language,
                value: codeContent.trim(),
            });
            continue;
        }

        if (line.match(/^(\-{3,}|\*{3,}|\_{3,})$/)) {
            root.children?.push({ type: 'horizontal-rule' });
            i++;
            continue;
        }

        if (line.startsWith('>')) {
            const blockquoteNode: ASTNode = {
                type: 'blockquote',
                children: [],
            };

            while (i < lines.length && lines[i].startsWith('>')) {
                const content = lines[i].slice(1).trim();
                blockquoteNode.children?.push({
                    type: 'paragraph',
                    children: parseInline(content),
                });
                i++;
            }
            root.children?.push(blockquoteNode);
            continue;
        }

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

        const listMatch = line.match(/^(\s*)([\*\-]|\d+\.)\s+(.+)/);
        if (listMatch) {
            const isOrdered = /^\d+\./.test(listMatch[2]);
            const listNode: ASTNode = {
                type: 'list',
                ordered: isOrdered,
                children: [],
            };

            while (i < lines.length) {
                const currentLine = lines[i];
                const itemMatch = currentLine.match(/^(\s*)([\*\-]|\d+\.)\s+(.+)/);

                if (itemMatch) {
                    const content = itemMatch[3];
                    const taskMatch = content.match(/^\[([ xX])\]\s+(.+)/);

                    let itemContent = (taskMatch ? taskMatch[2] : content) + '\n';
                    let j = i + 1;
                    while (j < lines.length) {
                        const nextLine = lines[j];
                        if (nextLine.match(/^(\s*)([\*\-]|\d+\.)\s+/)) break;

                        if (nextLine.match(/^(#{1,6})\s+/)) break;

                        itemContent += nextLine + '\n';
                        j++;
                    }

                    const itemAST = parseMarkdown(itemContent);

                    listNode.children?.push({
                        type: taskMatch ? 'task-list-item' : 'list-item',
                        checked: taskMatch ? taskMatch[1] !== ' ' : undefined,
                        children: itemAST.children,
                    });

                    i = j;
                } else {
                    break;
                }
            }
            root.children?.push(listNode);
            continue;
        }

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
        if (text[i] === '`') {
            const end = text.indexOf('`', i + 1);
            if (end !== -1) {
                if (i > 0 && text.slice(0, i).length > 0) {
                    nodes.push({
                        type: 'text',
                        value: text.slice(0, i),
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

        if (text[i] === '!' && text[i + 1] === '[') {
            const closeBracket = text.indexOf(']', i);
            if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
                const closeParen = text.indexOf(')', closeBracket);
                if (closeParen !== -1) {
                    const alt = text.slice(i + 2, closeBracket);
                    const src = text.slice(closeBracket + 2, closeParen);

                    nodes.push({
                        type: 'image',
                        alt,
                        src,
                    });
                    i = closeParen + 1;
                    continue;
                }
            }
        }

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

        if (text.slice(i, i + 2) === '~~') {
            const end = text.indexOf('~~', i + 2);
            if (end !== -1) {
                nodes.push({
                    type: 'strikethrough',
                    children: parseInline(text.slice(i + 2, end)),
                });
                i = end + 2;
                continue;
            }
        }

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

        let textEnd = i;
        while (textEnd < text.length) {
            const char = text[textEnd];
            if (char === '`' || char === '[' || char === '!' || (char === '*' && text[textEnd + 1] === '*') || char === '*') {
                break;
            }
            if (text.slice(textEnd, textEnd + 2) === '**') break;
            if (text.slice(textEnd, textEnd + 2) === '~~') break;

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
