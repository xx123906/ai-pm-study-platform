'use client';

import { useState, useEffect, useRef, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronRight, Lightbulb, Key, AlertTriangle, CheckCircle2, ArrowUp, List, Copy, Check } from 'lucide-react';
import type { Components } from 'react-markdown';

interface LearningContentProps {
  content: string;
  variant?: 'lecture' | 'practice';
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

// Generate heading ID from text
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

// Detect if content is a "golden sentence" (key conclusion)
function isGoldenSentence(text: string): boolean {
  const trimmed = text.trim();
  // Check for patterns like bold text that looks like a conclusion
  if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length < 100) {
    return true;
  }
  // Check for key phrases
  const keyPhrases = ['核心是', '关键是', '本质是', '总结：', '结论：', '记住：', '重点：'];
  return keyPhrases.some(phrase => trimmed.includes(phrase)) && trimmed.length < 150;
}

// Detect if a blockquote is a knowledge card
function getCardType(text: string): 'tip' | 'key' | 'warning' | 'info' | null {
  if (text.includes('💡') || text.includes('提示') || text.includes('小技巧')) return 'tip';
  if (text.includes('🔑') || text.includes('关键') || text.includes('核心')) return 'key';
  if (text.includes('⚠️') || text.includes('注意') || text.includes('避坑') || text.includes('误区')) return 'warning';
  if (text.includes('📌') || text.includes('要点') || text.includes('定义')) return 'info';
  return null;
}

export default function LearningContent({ content, variant = 'lecture' }: LearningContentProps) {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [showToc, setShowToc] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Extract TOC from content
  useEffect(() => {
    const headings: TocItem[] = [];
    const headingRegex = /^(#{1,4})\s+(.+)$/gm;
    let match;
    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const text = match[2].replace(/\*\*/g, '').trim();
      if (text.length > 0 && text.length < 50) {
        headings.push({ id: slugify(text), text, level });
      }
    }
    setToc(headings);
  }, [content]);

  // Scroll handler for back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const copyCode = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Custom markdown components
  const components: Components = {
    h1: ({ children, ...props }) => {
      const text = String(children).replace(/\*\*/g, '');
      const id = slugify(text);
      return (
        <h1 id={id} className="lc-h1" {...props}>
          <span className="lc-h1-decoration" />
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }) => {
      const text = String(children).replace(/\*\*/g, '');
      const id = slugify(text);
      return (
        <h2 id={id} className="lc-h2" {...props}>
          <span className="lc-h2-bar" />
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }) => {
      const text = String(children).replace(/\*\*/g, '');
      const id = slugify(text);
      return (
        <h3 id={id} className="lc-h3" {...props}>
          {children}
        </h3>
      );
    },
    h4: ({ children, ...props }) => {
      const text = String(children).replace(/\*\*/g, '');
      const id = slugify(text);
      return (
        <h4 id={id} className="lc-h4" {...props}>
          {children}
        </h4>
      );
    },
    p: ({ children, ...props }) => {
      const text = String(children);
      // Check if it's a golden sentence / key conclusion
      if (isGoldenSentence(text)) {
        return (
          <div className="lc-golden">
            <span className="lc-golden-icon">✨</span>
            <span>{children}</span>
          </div>
        );
      }
      return <p className="lc-p" {...props}>{children}</p>;
    },
    blockquote: ({ children, ...props }) => {
      const text = String(children);
      const cardType = getCardType(text);
      
      if (cardType) {
        const icons = { tip: '💡', key: '🔑', warning: '⚠️', info: '📌' };
        const colors = {
          tip: 'lc-card-tip',
          key: 'lc-card-key',
          warning: 'lc-card-warning',
          info: 'lc-card-info',
        };
        return (
          <div className={`lc-card ${colors[cardType]}`}>
            <span className="lc-card-icon">{icons[cardType]}</span>
            <div className="lc-card-content">{children}</div>
          </div>
        );
      }
      
      return <blockquote className="lc-blockquote" {...props}>{children}</blockquote>;
    },
    ul: ({ children, ...props }) => (
      <ul className="lc-ul" {...props}>{children}</ul>
    ),
    ol: ({ children, ...props }) => (
      <ol className="lc-ol" {...props}>{children}</ol>
    ),
    li: ({ children, ...props }) => (
      <li className="lc-li" {...props}>{children}</li>
    ),
    strong: ({ children, ...props }) => (
      <strong className="lc-strong" {...props}>{children}</strong>
    ),
    em: ({ children, ...props }) => (
      <em className="lc-em" {...props}>{children}</em>
    ),
    code: ({ className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || '');
      const isInline = !match && !String(children).includes('\n');
      
      if (isInline) {
        return <code className="lc-code-inline" {...props}>{children}</code>;
      }
      
      const codeId = `code-${Math.random().toString(36).slice(2, 9)}`;
      const codeText = String(children).replace(/\n$/, '');
      
      return (
        <div className="lc-code-block">
          <div className="lc-code-header">
            <span className="lc-code-lang">{match?.[1] || 'code'}</span>
            <button
              onClick={() => copyCode(codeText, codeId)}
              className="lc-code-copy"
              title="复制代码"
            >
              {copiedCode === codeId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <pre className="lc-pre">
            <code className={className} {...props}>{children}</code>
          </pre>
        </div>
      );
    },
    pre: ({ children }) => <>{children}</>,
    table: ({ children, ...props }) => (
      <div className="lc-table-wrapper">
        <table className="lc-table" {...props}>{children}</table>
      </div>
    ),
    thead: ({ children, ...props }) => (
      <thead className="lc-thead" {...props}>{children}</thead>
    ),
    th: ({ children, ...props }) => (
      <th className="lc-th" {...props}>{children}</th>
    ),
    td: ({ children, ...props }) => (
      <td className="lc-td" {...props}>{children}</td>
    ),
    hr: () => <hr className="lc-hr" />,
    a: ({ children, href, ...props }) => (
      <a href={href} className="lc-link" target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    ),
  };

  return (
    <div className="lc-container">
      {/* Table of Contents - Desktop */}
      {toc.length > 3 && (
        <>
          {/* Floating TOC button for mobile */}
          <button
            onClick={() => setShowToc(!showToc)}
            className="lc-toc-toggle"
            title="目录导航"
          >
            <List className="w-5 h-5" />
          </button>

          {/* TOC Panel */}
          {showToc && (
            <div className="lc-toc-panel">
              <div className="lc-toc-header">
                <span>章节目录</span>
                <button onClick={() => setShowToc(false)} className="lc-toc-close">×</button>
              </div>
              <nav className="lc-toc-nav">
                {toc.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => { scrollToSection(item.id); setShowToc(false); }}
                    className="lc-toc-item"
                    style={{ paddingLeft: `${(item.level - 1) * 12 + 12}px` }}
                  >
                    <ChevronRight className="w-3 h-3 text-blue-400" />
                    {item.text}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </>
      )}

      {/* Main Content */}
      <div ref={contentRef} className={`lc-content ${variant === 'practice' ? 'lc-practice' : ''}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {content}
        </ReactMarkdown>
      </div>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="lc-back-to-top"
          title="回到顶部"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
