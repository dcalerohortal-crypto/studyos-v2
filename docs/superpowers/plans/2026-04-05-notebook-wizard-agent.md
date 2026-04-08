# Notebook Wizard & Agent Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a 7-step wizard for Notebook creation and optimize the AI Agent with academic tutoring context.

**Architecture:**
- Create `src/components/NotebookWizard.tsx` for the 7-step UI.
- Update `src/App.tsx` to include the `NotebookWizard` route.
- Enhance `ChatTutor.tsx` with a system prompt that mandates academic context for 4º ESO / Bachillerato.

**Tech Stack:**
- React State (useState)
- CSS (App.css - Liquid Glass)

---

### Task 1: Create NotebookWizard Component

**Files:**
- Create: `src/components/NotebookWizard.tsx`

- [ ] **Step 1: Implement the 7-step structure with state management**

```tsx
import { useState } from 'react';
import { Icons } from '../App';

export function NotebookWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({});

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  return (
    <div className="glass-card wizard-container">
      <h3>Paso {step} de 7</h3>
      {/* Step content goes here */}
      <div className="wizard-actions">
        {step > 1 && <button onClick={back}>Atrás</button>}
        {step < 7 ? <button onClick={next}>Siguiente</button> : <button onClick={onClose}>Crear</button>}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/NotebookWizard.tsx
git commit -m "feat: add basic NotebookWizard structure"
```

### Task 2: Integrate Wizard into App

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Add NotebookWizard route and styles**

```tsx
// App.tsx imports
import { NotebookWizard } from './components/NotebookWizard';
// ... add route
<Route path="/nuevo-cuaderno" element={<NotebookWizard onClose={() => window.location.href='/cuadernos'} />} />
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: integrate NotebookWizard route"
```

### Task 3: Optimize Agent Context

**Files:**
- Modify: `src/components/ChatTutor.tsx`

- [ ] **Step 1: Inject academic system prompt**

```tsx
const SYSTEM_PROMPT = "Eres un tutor académico experto para estudiantes de 4º ESO y Bachillerato. Tu enfoque es la EVAU, técnicas de estudio (Active Recall) y claridad. Antes de responder, siempre pregunta si el usuario necesita un resumen ejecutivo, un test o explicación profunda.";
// Use SYSTEM_PROMPT in the API call within ChatTutor
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ChatTutor.tsx
git commit -m "feat: optimize AI agent for academic tutoring"
```
