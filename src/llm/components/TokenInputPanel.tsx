'use client';

import React, { useState } from 'react';
import { useProgramState } from '../Sidebar';
import { resetWasmModelWithTokens } from '../GptModelWasm';

const VOCAB = ['A', 'B', 'C'];
const DEFAULT_TOKENS = [2, 1, 0, 1, 1, 2]; // C B A B B C

function tokenLabel(idx: number) {
    return VOCAB[idx] ?? '?';
}

const TOKEN_COLORS: Record<number, string> = {
    0: 'bg-blue-500 text-white border-blue-600',
    1: 'bg-green-500 text-white border-green-600',
    2: 'bg-purple-500 text-white border-purple-600',
};

export const TokenInputPanel: React.FC = () => {
    let progState = useProgramState();
    let [tokens, setTokens] = useState<number[]>([...DEFAULT_TOKENS]);
    let [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle');
    let [collapsed, setCollapsed] = useState(false);

    function cycleToken(i: number) {
        setTokens(prev => {
            let next = [...prev];
            next[i] = (next[i] + 1) % 3;
            return next;
        });
        setStatus('idle');
    }

    function addToken() {
        if (tokens.length >= 11) return;
        setTokens(prev => [...prev, 0]);
        setStatus('idle');
    }

    function removeToken() {
        if (tokens.length <= 1) return;
        setTokens(prev => prev.slice(0, -1));
        setStatus('idle');
    }

    function runModel() {
        let { wasmGptModel, jsGptModel } = progState;
        if (!wasmGptModel || !jsGptModel) return;
        setStatus('running');
        resetWasmModelWithTokens(wasmGptModel, jsGptModel, tokens);
        progState.markDirty();
        setStatus('done');
    }

    function resetToDefault() {
        setTokens([...DEFAULT_TOKENS]);
        setStatus('idle');
        let { wasmGptModel, jsGptModel } = progState;
        if (wasmGptModel && jsGptModel) {
            resetWasmModelWithTokens(wasmGptModel, jsGptModel, DEFAULT_TOKENS);
            progState.markDirty();
        }
    }

    let modelReady = !!(progState.wasmGptModel && progState.jsGptModel);

    return (
        <div className="border-t border-border">
            {/* Header row — always visible, click to collapse */}
            <button
                onClick={() => setCollapsed(c => !c)}
                className="w-full flex items-center justify-between px-2 py-2 hover:bg-accent transition-colors"
                title={collapsed ? 'Expand input panel' : 'Collapse input panel'}
            >
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Model Input Tokens
                </span>
                <span className="text-xs text-muted-foreground select-none" style={{ lineHeight: 1 }}>
                    {collapsed
                        ? `[${tokens.map(tokenLabel).join(' ')}] ▸`
                        : '▾'}
                </span>
            </button>

            {/* Collapsible body */}
            {!collapsed && (
                <div className="px-2 pb-3">
                    <div className="flex flex-wrap gap-1 mb-2">
                        {tokens.map((tok, i) => (
                            <button
                                key={i}
                                onClick={() => cycleToken(i)}
                                title={`Click to cycle (currently ${tokenLabel(tok)})`}
                                className={`w-8 h-8 rounded font-bold text-sm border-2 transition-all hover:scale-110 active:scale-95 ${TOKEN_COLORS[tok]}`}
                            >
                                {tokenLabel(tok)}
                            </button>
                        ))}
                        <button
                            onClick={addToken}
                            disabled={tokens.length >= 11}
                            title="Add token"
                            className="w-8 h-8 rounded border-2 border-dashed border-border text-muted-foreground text-lg leading-none hover:border-primary hover:text-primary disabled:opacity-30 transition-colors"
                        >
                            +
                        </button>
                    </div>

                    <div className="flex gap-1">
                        <button
                            onClick={runModel}
                            disabled={!modelReady}
                            className="flex-1 h-7 text-xs rounded border border-border bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-colors font-medium"
                        >
                            {status === 'running' ? 'Running…' : 'Run Model'}
                        </button>
                        <button
                            onClick={removeToken}
                            disabled={tokens.length <= 1}
                            title="Remove last token"
                            className="h-7 w-7 text-xs rounded border border-border bg-card hover:bg-accent text-foreground disabled:opacity-30 transition-colors"
                        >
                            −
                        </button>
                        <button
                            onClick={resetToDefault}
                            title="Reset to default (C B A B B C)"
                            className="h-7 px-2 text-xs rounded border border-border bg-card hover:bg-accent text-muted-foreground transition-colors"
                        >
                            ↺
                        </button>
                    </div>

                    {status === 'done' && (
                        <div className="mt-1 text-xs text-green-600 dark:text-green-400">
                            Model updated ✓
                        </div>
                    )}
                    {!modelReady && (
                        <div className="mt-1 text-xs text-muted-foreground">
                            Loading model…
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
