'use client';
import { useState } from 'react';
import { Tabs } from '@/components/ui/tabs';
import { Learn } from './Learn';
import { Calculator } from './Calculator';
import { Assessment } from './Assessment';
import { GoalJobs } from './GoalJobs';

export function CashFlowMap() {
  const [tab, setTab] = useState('learn');
  return (
    <Tabs value={tab} onChange={setTab} tabs={[
      { id: 'learn', label: 'Learn', content: <Learn onDone={() => setTab('tool')} /> },
      { id: 'tool', label: 'Tool', content: <Calculator /> },
      { id: 'assess', label: 'Assess', content: <Assessment /> },
      { id: 'goal', label: 'Goal & Jobs', content: <GoalJobs /> },
    ]} />
  );
}
