import React, { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { FiCheck, FiCopy, FiPlay, FiRefreshCw, FiAlertCircle, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// Global Pyodide state so it's loaded only once per page
let pyodideInstance = null;
let pyodidePromise = null;

const loadPyodide = async () => {
  if (pyodideInstance) return pyodideInstance;
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.0/full/pyodide.js';
    script.onload = async () => {
      try {
        const pyodide = await window.loadPyodide();
        pyodideInstance = pyodide;
        resolve(pyodide);
      } catch (err) {
        reject(err);
      }
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return pyodidePromise;
};

export default function CodeCompiler({ initialCode, filename }) {
  const [code, setCode] = useState(initialCode || '');
  const [output, setOutput] = useState([]); // Array of { type: 'stdout' | 'stderr' | 'error', text: string }
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleReset = () => {
    setCode(initialCode || '');
    setOutput([]);
    setHasRun(false);
    setResetKey(prev => prev + 1);
  };

  const clearOutput = () => {
    setOutput([]);
    setHasRun(false);
  };

  const runCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setHasRun(true);
    setOutput([]);
    
    try {
      const pyodide = await loadPyodide();
      
      let currentOutput = [];
      const updateOutput = () => setOutput([...currentOutput]);
      
      pyodide.setStdout({
        batched: (text) => {
          currentOutput.push({ type: 'stdout', text });
          updateOutput();
        }
      });
      
      pyodide.setStderr({
        batched: (text) => {
          currentOutput.push({ type: 'stderr', text });
          updateOutput();
        }
      });

      await pyodide.runPythonAsync(code);
    } catch (err) {
      setOutput(prev => [...prev, { type: 'error', text: err.toString() }]);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="article-code-block" style={{ margin: '2rem 0', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.1)', background: '#12121e', boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
      <style>{`
        @media (max-width: 600px) {
          .compiler-btn-text { display: none; }
          .compiler-editor .cm-editor { font-size: 0.8rem !important; }
        }
        .compiler-editor:focus-within {
          box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.2);
          outline: none;
        }
        .compiler-editor .cm-editor { 
          font-size: 0.9rem;
          background-color: transparent !important;
        }
        .compiler-editor .cm-gutters {
          opacity: 0.5;
          background-color: transparent !important;
          border-right: none !important;
        }
        .compiler-editor .cm-content {
          line-height: 1.6;
        }
      `}</style>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255, 255, 255, 0.03)', padding: '0.6rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56' }}></div>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }}></div>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f' }}></div>
          </div>
          {filename && (
            <span style={{ marginLeft: '1rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontFamily: '"JetBrains Mono", monospace' }}>
              {filename}
            </span>
          )}
        </div>
        
        {/* Toolbar Pill */}
        <div style={{ 
          display: 'flex', 
          background: 'rgba(255,255,255,0.03)', 
          border: '1px solid rgba(255,255,255,0.1)', 
          borderRadius: '8px', 
          overflow: 'hidden' 
        }}>
          {/* Run Button (Primary) */}
          <motion.button 
            whileTap={{ scale: isRunning ? 1 : 0.95 }}
            onClick={runCode}
            disabled={isRunning}
            title="Warning: Long-running or infinite loops may temporarily freeze the browser tab."
            style={{ 
              background: isRunning ? 'rgba(74, 222, 128, 0.1)' : 'rgba(74, 222, 128, 0.2)', 
              border: 'none', 
              padding: '0.4rem 0.8rem', 
              color: '#4ade80',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: isRunning ? 'wait' : 'pointer',
              fontSize: '0.8rem',
              fontWeight: '600',
              transition: 'background 0.2s ease, opacity 0.2s ease',
              opacity: isRunning ? 0.7 : 1
            }}
            onMouseOver={(e) => {
              if(!isRunning) e.currentTarget.style.background = 'rgba(74, 222, 128, 0.3)';
            }}
            onMouseOut={(e) => {
              if(!isRunning) e.currentTarget.style.background = 'rgba(74, 222, 128, 0.2)';
            }}
          >
            {isRunning ? (
               <div style={{ width: '14px', height: '14px', border: '2px solid rgba(74,222,128,0.3)', borderTopColor: '#4ade80', borderRadius: '50%', animation: 'spin 1s linear infinite' }}>
                 <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
               </div>
            ) : <FiPlay size={14} />}
            <span className="compiler-btn-text">{isRunning ? 'Running...' : 'Run ▶'}</span>
          </motion.button>

          <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />

          {/* Reset Button (Secondary) */}
          <motion.button 
            whileTap={{ scale: isRunning ? 1 : 0.95 }}
            onClick={handleReset}
            disabled={isRunning}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              padding: '0.4rem 0.8rem', 
              color: 'rgba(255,255,255,0.6)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              fontSize: '0.8rem',
              transition: 'all 0.2s ease',
              opacity: isRunning ? 0.4 : 1
            }}
            onMouseOver={(e) => {
              if(!isRunning) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
              }
            }}
            onMouseOut={(e) => {
              if(!isRunning) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
              }
            }}
          >
            <FiRefreshCw size={14} />
            <span className="compiler-btn-text">Reset</span>
          </motion.button>

          <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />

          {/* Copy Button (Secondary) */}
          <motion.button 
            whileTap={{ scale: isRunning ? 1 : 0.95 }}
            onClick={handleCopy}
            disabled={isRunning}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              padding: '0.4rem 0.8rem', 
              color: copied ? '#4ade80' : 'rgba(255,255,255,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              fontSize: '0.8rem',
              transition: 'all 0.2s ease',
              opacity: isRunning ? 0.4 : 1,
              minWidth: '70px'
            }}
            onMouseOver={(e) => {
              if(!isRunning && !copied) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
              }
            }}
            onMouseOut={(e) => {
              if(!isRunning && !copied) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
              }
            }}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.div key="copied" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FiCheck size={14} />
                  <span className="compiler-btn-text">Copied!</span>
                </motion.div>
              ) : (
                <motion.div key="copy" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FiCopy size={14} />
                  <span className="compiler-btn-text">Copy</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Code Editor */}
      <motion.div 
        key={resetKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="compiler-editor" 
        style={{ background: 'transparent', transition: 'box-shadow 0.2s ease' }}
      >
        <CodeMirror
          value={code}
          theme="dark"
          extensions={[python()]}
          onChange={(value) => setCode(value)}
          style={{ fontSize: '0.9rem', fontFamily: '"JetBrains Mono", monospace' }}
        />
      </motion.div>

      {/* Output Panel Container */}
      <div style={{ background: 'transparent', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        
        {/* Placeholder (Empty State) */}
        {!hasRun && (
          <div style={{ padding: '0.8rem 1rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', fontFamily: '"JetBrains Mono", monospace' }}>
            Output will appear here...
          </div>
        )}

        {/* Active Output */}
        <AnimatePresence>
          {hasRun && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ padding: '0.6rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255,255,255,0.4)', fontWeight: '600' }}>Console Output</span>
                <button onClick={clearOutput} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '0.2rem', display: 'flex', alignItems: 'center' }}>
                  <FiX size={14} />
                </button>
              </div>
              <div style={{ 
                padding: '1rem',
                maxHeight: '300px',
                overflowY: 'auto',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '0.85rem'
              }}>
                {output.length === 0 && !isRunning && (
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Program finished with no output.</div>
                )}
                {output.length === 0 && isRunning && (
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: 'rgba(255,255,255,0.6)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    Loading Python environment...
                  </div>
                )}
                {output.map((line, i) => (
                  <div key={i} style={{ 
                    color: line.type === 'error' || line.type === 'stderr' ? '#ff5f56' : '#e2e8f0',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    marginBottom: '0.2rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    background: (line.type === 'error' || line.type === 'stderr') ? 'rgba(255, 95, 86, 0.05)' : 'transparent',
                    padding: (line.type === 'error' || line.type === 'stderr') ? '0.2rem 0.4rem' : '0',
                    borderRadius: '4px'
                  }}>
                    {(line.type === 'error' || line.type === 'stderr') && (
                      <FiAlertCircle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}
                    <span style={{ flex: 1 }}>{line.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
