import React from 'react';
import { LayerView } from '@/src/llm/LayerView';
import { InfoButton } from '@/src/llm/WelcomePopup';
import { Header } from '@/src/homepage/Header';

export const metadata = {
  title: 'LLM MODEL VISUALIZATION',
  description: 'A 3D animated visualization of an LLM with a walkthrough.',
  keywords: 'LLM, visualization, 3D, interactive',
  author: 'Your Name',
  version: '1.0.0'
};

export default function Page() {
    return <>
        <Header title="LLM MODEL VISUALIZATION">
            <InfoButton />
        </Header>
        <LayerView />
        <div id="portal-container"></div>
    </>;
}
