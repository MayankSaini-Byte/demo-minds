import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { PortableText } from '@portabletext/react'
import { urlFor } from '../lib/sanity'
import { FiFileText, FiCopy, FiCheck } from 'react-icons/fi'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import CodeCompiler from './CodeCompiler'

const CodeBlock = ({ value }) => {
  const [copied, setCopied] = useState(false);

  if (!value || !value.code) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(value.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="article-code-block" style={{ margin: '2rem 0', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.1)', background: '#12121e', boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255, 255, 255, 0.03)', padding: '0.6rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56' }}></div>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }}></div>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f' }}></div>
          </div>
          {value.filename && (
            <span style={{ marginLeft: '1rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontFamily: '"JetBrains Mono", monospace' }}>
              {value.filename}
            </span>
          )}
        </div>
        <button 
          onClick={handleCopy}
          style={{ 
            background: 'rgba(255,255,255,0.05)', 
            border: '1px solid rgba(255,255,255,0.1)', 
            borderRadius: '6px', 
            padding: '0.3rem 0.6rem', 
            color: 'rgba(255,255,255,0.8)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            cursor: 'pointer',
            fontSize: '0.8rem',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
          }}
        >
          {copied ? <FiCheck size={14} color="#4ade80" /> : <FiCopy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter 
        language={value.language || 'javascript'} 
        style={vscDarkPlus} 
        wrapLongLines={true}
        customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.9rem', fontFamily: '"JetBrains Mono", monospace' }}
      >
        {value.code}
      </SyntaxHighlighter>
    </div>
  );
};

// Custom portable text components to match NextWork aesthetic
const components = {
  types: {
    image: ({ value }) => {
      if (!value?.asset?._ref) return null
      return (
        <div className="article-image-container">
          <img
            alt={value.alt || 'Article Image'}
            loading="lazy"
            src={urlFor(value).auto('format').fit('max').width(800).url()}
            className="article-image"
          />
        </div>
      )
    },
    code: ({ value }) => {
      if (value?.language === 'python') {
        return <CodeCompiler initialCode={value.code} filename={value.filename} />;
      }
      return <CodeBlock value={value} />;
    },
    callout: ({ value }) => {
      const config = {
        info: { bg: 'rgba(56, 189, 248, 0.1)', border: '#38bdf8', icon: '💡' },
        warning: { bg: 'rgba(250, 204, 21, 0.1)', border: '#facc15', icon: '⚠️' },
        success: { bg: 'rgba(74, 222, 128, 0.1)', border: '#4ade80', icon: '✅' },
      }
      const style = config[value.intent || 'info']
      return (
        <div style={{ padding: '1rem 1.5rem', margin: '2rem 0', background: style.bg, borderLeft: `4px solid ${style.border}`, borderRadius: '0 8px 8px 0', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.2rem', marginTop: '2px' }}>{style.icon}</span>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.9)', lineHeight: 1.6 }}>{value.text}</p>
        </div>
      )
    },
  },
  block: {
    h1: ({ children }) => <h1 className="article-h1">{children}</h1>,
    h2: ({ children }) => <h2 className="article-h2">{children}</h2>,
    h3: ({ children }) => <h3 className="article-h3">{children}</h3>,
    normal: ({ children }) => <p className="article-p">{children}</p>,
    blockquote: ({ children }) => <blockquote className="article-quote">{children}</blockquote>,
  },
  marks: {
    em: ({ children }) => <em className="article-em">{children}</em>,
    strong: ({ children }) => <strong className="article-strong">{children}</strong>,
    underline: ({ children }) => <u style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}>{children}</u>,
    'strike-through': ({ children }) => <del style={{ textDecoration: 'line-through', opacity: 0.6 }}>{children}</del>,
    code: ({ children }) => <code style={{ background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontFamily: '"JetBrains Mono", monospace', fontSize: '0.9em', color: '#38bdf8' }}>{children}</code>,
    link: ({ value, children }) => {
      const target = (value?.href || '').startsWith('http') ? '_blank' : undefined
      return (
        <a href={value?.href} target={target} rel={target === '_blank' ? 'noindex nofollow' : ''} className="article-link">
          {children}
        </a>
      )
    },
  },
}

export default function MindViewer({ mind, fullWidth = false }) {
  if (!mind) {
    return (
      <div className="mind-viewer empty-state">
        <div className="empty-icon"><FiFileText size={48} color="var(--border)" /></div>
        <h3>No Mind Selected</h3>
        <p>Select a mind from the sidebar to start reading.</p>
      </div>
    )
  }

  const { title, publishedAt, mainImage, body, notebookUrl, authorName } = mind
  const date = publishedAt ? new Date(publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Draft'

  const getNotebookBadge = (url) => {
    if (!url) return null;
    if (url.includes('colab.research.google.com')) {
      return { type: 'image', src: 'https://colab.research.google.com/assets/colab-badge.svg', alt: 'Open in Colab' };
    }
    if (url.includes('kaggle.com')) {
      return { type: 'image', src: 'https://kaggle.com/static/images/open-in-kaggle.svg', alt: 'Open in Kaggle' };
    }
    return { type: 'fallback' };
  };

  const badgeConfig = getNotebookBadge(notebookUrl);

  return (
    <motion.div
      key={mind.slug?.current || title}
      className={`mind-viewer prose ${fullWidth ? 'full-width' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {mainImage && (
        <div className="article-hero-image">
          <img
            src={urlFor(mainImage).auto('format').width(1600).url()}
            alt={title}
          />
        </div>
      )}

      <div className="article-content-wrapper">
        <header className="article-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 className="article-title" style={{ margin: 0 }}>{title}</h1>
            <div className="article-meta" style={{ marginTop: '0.8rem' }}>
              <span className="article-author">{authorName || 'Binary Minds'}</span>
              <span className="article-date">{date}</span>
            </div>
          </div>
          {notebookUrl && badgeConfig && (
            <a 
              href={notebookUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              style={badgeConfig.type === 'image' ? {
                display: 'inline-block',
                transition: 'transform 0.2s ease',
                marginTop: '0.5rem'
              } : {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.2rem',
                background: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                borderRadius: '8px',
                color: '#38bdf8',
                fontWeight: '600',
                fontSize: '0.9rem',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                marginTop: '0.5rem'
              }}
              onMouseOver={(e) => badgeConfig.type === 'image' ? e.currentTarget.style.transform = 'scale(1.05)' : e.currentTarget.style.background = 'rgba(56, 189, 248, 0.2)'}
              onMouseOut={(e) => badgeConfig.type === 'image' ? e.currentTarget.style.transform = 'scale(1)' : e.currentTarget.style.background = 'rgba(56, 189, 248, 0.1)'}
            >
              {badgeConfig.type === 'image' ? (
                <img 
                  src={badgeConfig.src} 
                  alt={badgeConfig.alt} 
                  style={{ height: '32px', display: 'block' }}
                />
              ) : (
                <>
                  Open Notebook
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </>
              )}
            </a>
          )}
        </header>

        <div className="article-body">
          {body ? (
            <PortableText value={body} components={components} />
          ) : (
            <p className="article-p">This mind is empty. Ask the author to add some content!</p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
