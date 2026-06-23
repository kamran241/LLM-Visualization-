'use client';

import React, { useState } from 'react';
import { useProgramState } from '../Sidebar';
import { useSubscriptions } from '@/src/utils/hooks';

const VOCAB = ['A', 'B', 'C'];

const TOKEN_STYLE: Record<number, { bg: string; border: string; text: string }> = {
    0: { bg: '#3b82f6', border: '#2563eb', text: '#fff' },
    1: { bg: '#22c55e', border: '#16a34a', text: '#fff' },
    2: { bg: '#a855f7', border: '#9333ea', text: '#fff' },
};

export const ProbabilityPanel: React.FC = () => {
    let progState = useProgramState();
    useSubscriptions(progState.htmlSubs);
    let [collapsed, setCollapsed] = useState(false);

    let jsModel = progState.jsGptModel;

    // derive top prediction for collapsed summary
    let topLabel = '…';
    let topPct = '';
    if (jsModel?.sortedBuf) {
        let { sortedBuf, shape: { T, vocabSize }, inputLen } = jsModel;
        let tIdx = Math.min(inputLen - 1, T - 1);
        let topVocabIdx = Math.round(sortedBuf[tIdx * vocabSize * 2 + 0]);
        let topProb = sortedBuf[tIdx * vocabSize * 2 + 1];
        topLabel = VOCAB[topVocabIdx] ?? String(topVocabIdx);
        topPct = `${(topProb * 100).toFixed(0)}%`;
    }

    return (
        <div className="border-t border-border">
            {/* Header — always visible */}
            <button
                onClick={() => setCollapsed(c => !c)}
                className="w-full flex items-center justify-between px-2 py-2 hover:bg-accent transition-colors"
                title={collapsed ? 'Expand prediction panel' : 'Collapse prediction panel'}
            >
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    What will the model predict next?
                </span>
                <span className="text-xs text-muted-foreground select-none ml-2" style={{ whiteSpace: 'nowrap' }}>
                    {collapsed && jsModel?.sortedBuf
                        ? `Best: ${topLabel} (${topPct}) ▸`
                        : collapsed ? '▸' : '▾'}
                </span>
            </button>

            {/* Collapsible body */}
            {!collapsed && <ProbabilityBody />}
        </div>
    );
};

const ProbabilityBody: React.FC = () => {
    let progState = useProgramState();
    let jsModel = progState.jsGptModel;

    if (!jsModel?.sortedBuf) {
        return (
            <div style={{ padding: '0 10px 12px' }}>
                <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                    Waiting for model to load…
                </div>
            </div>
        );
    }

    let { sortedBuf, shape: { T, vocabSize }, inputLen } = jsModel;
    let tIdx = Math.min(inputLen - 1, T - 1);

    let probs: { vocabIdx: number; label: string; prob: number }[] = [];
    for (let i = 0; i < vocabSize; i++) {
        let vocabIdx = Math.round(sortedBuf[tIdx * vocabSize * 2 + i * 2 + 0]);
        let prob = sortedBuf[tIdx * vocabSize * 2 + i * 2 + 1];
        probs.push({ vocabIdx, label: VOCAB[vocabIdx] ?? String(vocabIdx), prob });
    }

    let topPick = probs[0];
    let topStyle = TOKEN_STYLE[topPick.vocabIdx] ?? { bg: '#888', border: '#555', text: '#fff' };

    return (
        <div style={{ padding: '0 10px 12px' }}>
            {/* Hero */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                    width: 44, height: 44, borderRadius: 8,
                    background: topStyle.bg, border: `2px solid ${topStyle.border}`,
                    color: topStyle.text, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 22, fontWeight: 700, flexShrink: 0,
                }}>
                    {topPick.label}
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'hsl(var(--foreground))' }}>
                        Best guess: <strong>{topPick.label}</strong>
                    </div>
                    <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                        {(topPick.prob * 100).toFixed(1)}% confident
                    </div>
                    <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                        after seeing {inputLen} token{inputLen !== 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {/* Ranking */}
            <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginBottom: 4 }}>
                Full ranking (most → least likely):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {probs.map((p, rank) => {
                    let style = TOKEN_STYLE[p.vocabIdx] ?? { bg: '#888', border: '#555', text: '#fff' };
                    let pct = (p.prob * 100).toFixed(1);
                    return (
                        <div key={rank} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 16, fontSize: 10, color: 'hsl(var(--muted-foreground))', textAlign: 'right', flexShrink: 0 }}>
                                #{rank + 1}
                            </span>
                            <span style={{
                                width: 22, height: 22, borderRadius: 4,
                                background: style.bg, color: style.text,
                                fontSize: 11, fontWeight: 700,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            }}>
                                {p.label}
                            </span>
                            <div style={{ flex: 1, height: 10, borderRadius: 5, background: 'hsl(var(--muted))', overflow: 'hidden' }}>
                                <div style={{
                                    height: '100%', width: `${pct}%`,
                                    background: style.bg, borderRadius: 5,
                                    transition: 'width 0.4s ease',
                                }} />
                            </div>
                            <span style={{ width: 36, textAlign: 'right', fontSize: 11, color: 'hsl(var(--muted-foreground))', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                                {pct}%
                            </span>
                        </div>
                    );
                })}
            </div>

            <div style={{
                marginTop: 8, padding: '5px 8px', borderRadius: 6,
                background: 'hsl(var(--muted))', fontSize: 11,
                color: 'hsl(var(--muted-foreground))', lineHeight: 1.5,
            }}>
                💡 Click <strong>▶ Generate next token</strong> above to let the model write the next letter.
            </div>
        </div>
    );
};
