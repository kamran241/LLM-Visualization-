import s from './Sidebar.module.scss';
import React, { createContext, useContext, useState } from 'react';
import clsx from 'clsx';
import { IPhaseDef } from './walkthrough/WalkthroughTools';
import { PhaseTimeline } from './PhaseTimeline';
import { Commentary } from './Commentary';
import { IProgramState } from './Program';
import { Popup, PopupPos } from '@/src/utils/Portal';
import { useSubscriptions } from '../utils/hooks';
import { TocDiagram } from './components/TocDiagram';
import { TokenInputPanel } from './components/TokenInputPanel';
import { ProbabilityPanel } from './components/ProbabilityPanel';

export const LeftSidebar: React.FC = () => {
    let progState = useProgramState();
    let walkthrough = progState.walkthrough;
    let [collapsed, setCollapsed] = useState(false);

    if (collapsed) {
        return (
            <div className={s.sidebarCollapsed}>
                <button
                    className={s.expandBtn}
                    onClick={() => setCollapsed(false)}
                    title="Expand left panel"
                >
                    ▸
                </button>
            </div>
        );
    }

    return <div className={s.walkthrough}>
        <div className={s.sidebarHeader}>
            <span className={s.sidebarHeaderTitle}>Contents</span>
            <button
                className={s.collapseBtn}
                onClick={() => setCollapsed(true)}
                title="Collapse left panel"
            >
                ◂
            </button>
        </div>
        <div className={s.content} style={{ overflowY: 'auto' }}>
            <TocDiagram activePhase={walkthrough.phase} />
        </div>
        <TokenInputPanel />
        <ProbabilityPanel />
    </div>;
};

export const RightSidebar: React.FC = () => {
    let progState = useProgramState();
    let walkthrough = progState.walkthrough;
    let camera = progState.camera;
    let [menuVisible, setMenuVisible] = useState(false);
    let [menuButtonEl, setMenuButtonEl] = useState<HTMLElement | null>(null);
    let [lastStepCount, setLastStepCount] = useState(0);

    let modelReady = !!(progState.wasmGptModel && progState.jsGptModel);
    let inputLen = progState.jsGptModel?.inputLen ?? 0;
    let maxLen = progState.jsGptModel?.shape.T ?? 11;
    let canStep = modelReady && inputLen < maxLen;

    function handlePhaseClick(ev: React.MouseEvent, phase: IPhaseDef) {
        if (walkthrough.phase !== phase.id) {
            walkthrough.phase = phase.id;
            walkthrough.time = 0;
            walkthrough.running = false;
            progState.markDirty();
        }
        setMenuVisible(false);
        ev.preventDefault();
    }

    function stepModel() {
        if (!canStep) return;
        progState.stepModel = true;
        progState.markDirty();
        setLastStepCount(c => c + 1);
    }

    let menu = <>
        <div className={s.topSplit}>
            <div className={s.toc}>
                {walkthrough.phaseList.map((group, i) => {

                    return <div key={group.groupId} className={s.phaseGroup}>
                        <div className={s.phaseGroupTitle}>{group.title}</div>

                        {group.phases.map((phase, j) => {
                            let active = walkthrough.phase === phase.id;

                            return <div key={phase.id} className={clsx(s.phase, active && s.active)} onClick={ev => handlePhaseClick(ev, phase)}>
                                <div className={s.phaseTitle}>{phase.title}</div>
                            </div>;
                        })}
                    </div>;
                })}
            </div>
            {/* <div className={s.helpers}>
                <div className={s.camStats}>
                    (center, center) =
                </div>
                <div className={s.camStats}>
                    new {camera.center.toString(1)}, new {camera.angle.toString(1)}
                </div>
            </div> */}
        </div>
    </>;

    return <div className={s.walkthrough}>
        <div className={s.split}>

            <div className={s.timelineLeft}>
                <PhaseTimeline />
            </div>

            <div className={s.content}>
                <div className={s.modelControls}>
                    <button
                        className={clsx(s.stepBtn, !canStep && s.stepBtnDisabled)}
                        onClick={stepModel}
                        disabled={!canStep}
                        title={
                            !modelReady ? 'Model is still loading…'
                            : inputLen >= maxLen ? 'Sequence is full (max length reached)'
                            : `Generate token ${inputLen + 1} — model predicts the next letter`
                        }
                    >
                        {!modelReady ? 'Loading…'
                         : inputLen >= maxLen ? '✓ Full'
                         : `▶ Generate next token  (${inputLen} / ${maxLen})`}
                    </button>
                </div>
                <Commentary />
            </div>

        </div>
    </div>;
};

export const WalkthroughSidebar = RightSidebar; // Backwards compatibility if needed, but we will change usage

export let ProgramStateContext = createContext<IProgramState>(null!);

export function useProgramState() {
    let context = useContext(ProgramStateContext);
    useSubscriptions(context?.htmlSubs);
    return context;
}
