import React from 'react';
import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import { ASTNode } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 12,
    lineHeight: 1.5,
    backgroundColor: '#0d1117',
    color: '#c9d1d9',
  },
  h1: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#30363d',
    paddingBottom: 8,
  },
  h2: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#30363d',
    paddingBottom: 6,
  },
  h3: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  h4: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 8,
  },
  h5: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 6,
  },
  h6: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 6,
    color: '#8b949e',
  },
  paragraph: {
    marginBottom: 10,
    textAlign: 'justify',
  },
  bold: {
    fontWeight: 'bold',
  },
  italic: {
    fontStyle: 'italic',
  },
  strikethrough: {
    textDecoration: 'line-through',
    color: '#8b949e',
  },
  link: {
    color: '#58a6ff',
    textDecoration: 'none',
  },
  codeInline: {
    fontFamily: 'Courier',
    backgroundColor: '#161b22',
    padding: 2,
    fontSize: 10,
    borderRadius: 4,
  },
  codeBlock: {
    fontFamily: 'Courier',
    backgroundColor: '#161b22',
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    fontSize: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#30363d',
  },
  list: {
    marginLeft: 10,
    marginBottom: 10,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  taskListItem: {
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'center',
  },
  bullet: {
    width: 10,
    marginRight: 5,
  },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: '#30363d',
    paddingLeft: 10,
    color: '#8b949e',
    marginTop: 10,
    marginBottom: 10,
  },
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: '#30363d',
    marginTop: 16,
    marginBottom: 16,
  },
  image: {
    marginVertical: 10,
    borderRadius: 4,
    width: '100%',
    objectFit: 'contain',
  },
});

const PDFNode = ({ node }: { node: ASTNode }) => {
  switch (node.type) {
    case 'root':
      return (
        <View>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </View>
      );
    case 'heading':
      const style = styles[`h${node.level || 1}` as keyof typeof styles];
      return (
        <Text style={style}>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </Text>
      );
    case 'paragraph':
      return (
        <View style={styles.paragraph}>
          <Text>
             {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
          </Text>
        </View>
      );
    case 'bold':
      return (
        <Text style={styles.bold}>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </Text>
      );
    case 'italic':
      return (
        <Text style={styles.italic}>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </Text>
      );
    case 'strikethrough':
      return (
        <Text style={styles.strikethrough}>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </Text>
      );
    case 'link':
      return (
        <Link src={node.href || '#'} style={styles.link}>
          {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </Link>
      );
    case 'image':
      return (
        <Image src={node.src || ''} style={styles.image} />
      );
    case 'horizontal-rule':
      return <View style={styles.hr} />;
    case 'blockquote':
      return (
        <View style={styles.blockquote}>
           {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </View>
      );
    case 'code-inline':
      return (
        <Text style={styles.codeInline}>{node.value}</Text>
      );
    case 'code-block':
      return (
        <View style={styles.codeBlock}>
          <Text>{node.value}</Text>
        </View>
      );
    case 'list':
      return (
        <View style={styles.list}>
          {node.children?.map((child, i) => (
            <View key={i} style={styles.listItem}>
              <Text style={styles.bullet}>
                {node.ordered ? `${i + 1}.` : '•'}
              </Text>
              <View>
                 <PDFNode node={child} />
              </View>
            </View>
          ))}
        </View>
      );
    case 'list-item':
      return (
        <View>
           {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
        </View>
      );
    case 'task-list-item':
      return (
        <View style={styles.taskListItem}>
          <Text style={{ marginRight: 6, fontFamily: 'Courier' }}>
            {node.checked ? '[x]' : '[ ]'}
          </Text>
          <View>
             <Text>
                {node.children?.map((child, i) => <PDFNode key={i} node={child} />)}
             </Text>
          </View>
        </View>
      );
    case 'text':
      return <Text>{node.value}</Text>;
    default:
      return null;
  }
};

export const MarkdownPDF = ({ ast }: { ast: ASTNode }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <PDFNode node={ast} />
    </Page>
  </Document>
);
