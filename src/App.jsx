import React, { useState } from "react";
import {
  Brain, ClipboardCopy, Gauge, Layers3, Sparkles, Target,
  Wand2, SlidersHorizontal, Map, CheckCircle2, BookOpen, Search, Home,
} from "lucide-react";

const activities = [
  { id: "kickoff", bucket: "Scoping", name: "Kick-off + goal definition", days: 0.5, output: "Objectives, scope, questions, business requirements", decision: "Agree what problem we are solving", roles: ["Designer", "PM", "BA"] },
  { id: "heuristic", bucket: "Research", name: "Heuristic evaluation", days: 1.5, output: "Severity-rated UX issues across the product", decision: "Identify obvious usability and experience debt", roles: ["Senior Designer"] },
  { id: "desk", bucket: "Research", name: "Desk research + competitor SWOT", days: 2, output: "Competitor landscape, positioning gaps, table stakes", decision: "Understand what good looks like in-market", roles: ["Designer", "Researcher"] },
  { id: "analytics", bucket: "Research", name: "Analytics review", days: 1, output: "Behaviour patterns, drop-offs, friction points", decision: "Prioritise where evidence shows user struggle", roles: ["Designer", "Data Analyst"] },
  { id: "interviews", bucket: "Research", name: "User interviews ×5", days: 3, output: "Themes, needs, motivations, pain points", decision: "Validate the problem and user context", roles: ["Researcher", "Designer"] },
  { id: "usability", bucket: "Research", name: "Usability testing ×5", days: 3, output: "Task success, usability issues, recommendations", decision: "Know what works, what fails, and why", roles: ["Researcher", "Designer"] },
  { id: "survey", bucket: "Research", name: "Survey design + quant synthesis", days: 2, output: "Directional quant signal across broader user base", decision: "Validate scale of pain points", roles: ["Researcher"] },
  { id: "journey", bucket: "Shaping", name: "Journey mapping", days: 2, output: "Journey map, exception scenarios, friction moments", decision: "Align team around moments that matter", roles: ["Designer", "Researcher", "PM"] },
  { id: "jtbd", bucket: "Shaping", name: "JTBD mapping", days: 1.5, output: "Jobs, triggers, desired outcomes, barriers", decision: "Clarify user progress and product opportunity", roles: ["Designer", "Researcher"] },
  { id: "kano", bucket: "Shaping", name: "KANO analysis", days: 2, output: "Feature classification by customer expectation", decision: "Separate must-haves from delighters", roles: ["Principal Designer", "PM"] },
  { id: "ost", bucket: "Shaping", name: "OST + problem framing", days: 1, output: "Objective, strategy, tactics, assumptions", decision: "Align on strategic direction before solutioning", roles: ["Principal Designer", "PM"] },
  { id: "wireframes", bucket: "Shaping", name: "Wireframes", days: 2, output: "Low-fidelity flows and concepts", decision: "Choose preferred structure and flow", roles: ["Designer"] },
  { id: "prototype", bucket: "Shaping", name: "Interactive prototype", days: 2.5, output: "Clickable prototype ready for validation", decision: "Test solution before build", roles: ["Designer"] },
  { id: "hifi", bucket: "Delivery", name: "High-fidelity UI", days: 3, output: "Production-ready screens and states", decision: "Approve final experience direction", roles: ["Designer"] },
  { id: "handoff", bucket: "Delivery", name: "Dev handoff", days: 1, output: "Specs, states, annotations, accessibility notes", decision: "Reduce ambiguity for engineering", roles: ["Designer", "Engineer", "QA"] },
  { id: "component", bucket: "Delivery", name: "Design system component", days: 2, output: "Reusable component, usage rules, documentation", decision: "Decide reuse, governance and implementation path", roles: ["Designer", "Engineer"] },
];

const presets = {
  xs: ["kickoff", "heuristic"],
  s: ["kickoff", "heuristic", "desk", "analytics"],
  m: ["kickoff", "heuristic", "desk", "analytics", "wireframes", "handoff"],
  l: ["kickoff", "heuristic", "desk", "interviews", "usability", "journey", "wireframes", "prototype", "handoff"],
  xl: ["kickoff", "heuristic", "desk", "analytics", "interviews", "usability", "survey", "journey", "jtbd", "kano", "ost", "wireframes", "prototype", "hifi", "handoff", "component"],
};

const presetLabels = { xs: "Quick win", s: "Discovery baseline", m: "Feature shaping", l: "Redesign", xl: "Innovation" };

const teamModes = {
  designer: { label: "I'm a product designer", value: 1.05, note: "Design-led plan. Add research support for validation where needed." },
  researcher: { label: "I'm a UX researcher", value: 1, note: "Research-led plan. Design support is recommended for shaping and delivery." },
  designerResearchHelp: { label: "Designer + research support", value: 0.88, note: "Balanced setup. Faster discovery with stronger evidence quality." },
};

const multipliers = {
  projectType: {
    quick: { label: "Enhancement / quick win", value: 0.75 },
    incremental: { label: "Incremental feature", value: 1 },
    redesign: { label: "Redesign / late discovery", value: 1.35 },
    innovation: { label: "New service / early discovery", value: 1.8 },
  },
  certainty: {
    knownKnowns: { label: "Known knowns", value: 0.8 },
    knownUnknowns: { label: "Known unknowns", value: 1.15 },
    unknownUnknowns: { label: "Unknown unknowns", value: 1.55 },
  },
  phase: {
    scoping: { label: "Scoping only", value: 0.7 },
    research: { label: "Research only", value: 1 },
    shaping: { label: "Shaping", value: 1.15 },
    delivery: { label: "Delivery", value: 1.05 },
    endToEnd: { label: "End-to-end", value: 1.45 },
  },
  fidelity: {
    exploratory: { label: "Exploratory", value: 0.85 },
    standard: { label: "Standard", value: 1 },
    high: { label: "High fidelity / exec ready", value: 1.25 },
  },
  teamCapability: {
    junior: { label: "Junior-heavy", value: 1.25 },
    balanced: { label: "Balanced", value: 1 },
    senior: { label: "Senior-led", value: 0.9 },
    principal: { label: "Principal-led", value: 0.82 },
  },
  stakeholderComplexity: {
    simple: { label: "Simple", value: 0.9 },
    moderate: { label: "Moderate", value: 1 },
    high: { label: "High / cross-functional", value: 1.25 },
  },
};

const bucketAccent = {
  Scoping:  { pill: "#C8F04A", text: "#1a2600", bar: "linear-gradient(90deg,#C8F04A,#e5ff8a)" },
  Research: { pill: "#4AFFD4", text: "#002b20", bar: "linear-gradient(90deg,#4AFFD4,#9affea)" },
  Shaping:  { pill: "#A78BFA", text: "#1a0840", bar: "linear-gradient(90deg,#A78BFA,#ddd6fe)" },
  Delivery: { pill: "#F97316", text: "#2b0d00", bar: "linear-gradient(90deg,#F97316,#fdba74)" },
};

const strategyFrameworks = [
  { title: "DVF Scoring", description: "Score ideas through desirability, viability and feasibility.", when: "Use when teams are comparing ideas or deciding what should move forward.", example: "A checkout improvement scores high on desirability and viability, but medium on feasibility because of payment gateway dependencies.", output: "A clearer decision about whether to pursue, park or reshape an idea." },
  { title: "T-shirt Sizing", description: "Translate UX effort into XS, S, M, L or XL planning language.", when: "Use before sprint commitment or when PMs need a fast planning estimate.", example: "A heuristic review may be XS or S. A redesign with research, prototyping and handoff may become L.", output: "A shared effort signal that product, design and engineering can understand." },
  { title: "Known Knowns / Unknowns", description: "Identify how much uncertainty exists before estimating work.", when: "Use when scope feels unclear or stakeholders are making assumptions.", example: "If the product problem is clear but user behaviour is not, you are in known unknowns and should add research time.", output: "A more honest estimate that accounts for discovery risk." },
  { title: "Opportunity Score", description: "Compare decision value against estimated effort.", when: "Use when multiple initiatives compete for the same design capacity.", example: "A small UX fix with high desirability and low effort can score higher than a large redesign.", output: "A prioritised view of what creates the most value for the effort." },
  { title: "Confidence & Risk Layer", description: "Make uncertainty visible instead of pretending estimates are exact.", when: "Use in executive or sprint planning conversations where commitment matters.", example: "A plan with analytics and usability testing has higher confidence than one based only on opinion.", output: "A clearer risk signal for PMs, design leads and engineering partners." },
  { title: "AI-adjusted Estimation", description: "Compare manual planning effort with AI-assisted workflows.", when: "Use when AI is helping with setup, synthesis, research planning or handoff documentation.", example: "A research plan, screener and discussion guide may shift from 4 hours to 90 minutes with AI support.", output: "A transparent view of where AI speeds up planning without replacing judgement." },
];

const researchMethods = [
  { title: "Heuristic Evaluation", purpose: "Find obvious usability, accessibility and interaction issues quickly.", bestFor: "Early discovery, UX audits, redesign baselines and low-research situations.", duration: "1 to 2 days", output: "Severity-rated UX issue list with recommendations.", decision: "What should be fixed first?" },
  { title: "Desk Research", purpose: "Understand the market, competitors, patterns and existing evidence.", bestFor: "Before interviews, workshops or solution exploration.", duration: "1 to 3 days", output: "Competitor SWOT, pattern review and opportunity notes.", decision: "What does good look like and where are the gaps?" },
  { title: "Analytics Review", purpose: "Use behavioural data to identify drop-offs, friction and high-value journeys.", bestFor: "Funnels, ecommerce, onboarding and conversion optimisation.", duration: "0.5 to 2 days", output: "Evidence-backed friction points and hypotheses.", decision: "Where should UX effort focus?" },
  { title: "User Interviews", purpose: "Understand motivations, needs, behaviours and context.", bestFor: "Ambiguous problems, new products or unclear user needs.", duration: "3 to 5 days for 5 participants", output: "Themes, quotes, needs and opportunity areas.", decision: "Are we solving a real problem?" },
  { title: "Usability Testing", purpose: "Validate whether users can complete tasks and understand the experience.", bestFor: "Prototypes, checkout flows, dashboards, onboarding and key journeys.", duration: "3 to 5 days for 5 participants", output: "Task success, issues, confidence and recommendations.", decision: "Is this ready to build, iterate or retest?" },
  { title: "Journey Mapping", purpose: "Map end-to-end experience across steps, channels, emotions and handoffs.", bestFor: "Complex journeys, service design and cross-functional alignment.", duration: "1 to 3 days", output: "Journey map with pain points, moments and opportunities.", decision: "Where are the moments that matter?" },
  { title: "JTBD Mapping", purpose: "Clarify the progress users are trying to make.", bestFor: "Product strategy, feature framing and value proposition work.", duration: "1 to 2 days", output: "Jobs, triggers, barriers and desired outcomes.", decision: "Which user job should the product support?" },
  { title: "KANO Analysis", purpose: "Separate basic expectations from performance features and delighters.", bestFor: "Feature prioritisation and product strategy.", duration: "2 to 4 days", output: "Feature classification and prioritisation input.", decision: "Which features matter most to users?" },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink: #0e0c0a;
    --ink-soft: #1c1916;
    --parchment: #f4ede0;
    --parchment-mid: #ede3d1;
    --parchment-deep: #ddd0b8;
    --acid: #c8f04a;
    --acid-dim: #a8cc2e;
    --void: #080706;
    --glass: rgba(244,237,224,0.55);
    --glass-dark: rgba(14,12,10,0.72);
    --glass-border: rgba(200,185,160,0.3);
    --glass-border-strong: rgba(200,185,160,0.55);
    --mono: 'DM Mono', monospace;
    --display: 'Cormorant Garamond', Georgia, serif;
    --sans: 'DM Sans', system-ui, sans-serif;
    --radius-sm: 8px;
    --radius-md: 16px;
    --radius-lg: 24px;
    --radius-xl: 36px;
    --radius-pill: 999px;
    --shadow-card: 0 2px 24px rgba(14,12,10,0.08), 0 0 0 0.5px rgba(14,12,10,0.06);
    --shadow-raised: 0 8px 48px rgba(14,12,10,0.14), 0 2px 8px rgba(14,12,10,0.08);
    --shadow-float: 0 24px 80px rgba(14,12,10,0.22), 0 4px 16px rgba(14,12,10,0.1);
  }

  body { font-family: var(--sans); background: var(--parchment); color: var(--ink); min-height: 100vh; overflow-x: hidden; }

  /* === GRAIN OVERLAY === */
  body::before {
    content: ''; position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.12'/%3E%3C/svg%3E");
    opacity: 0.55; mix-blend-mode: multiply;
  }

  /* === AMBIENT ORBS === */
  .orb-container { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .orb { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.55; }
  .orb-1 { width: 600px; height: 600px; background: radial-gradient(circle, #c8f04a44, transparent 70%); top: -200px; left: -150px; animation: drift1 22s ease-in-out infinite alternate; }
  .orb-2 { width: 500px; height: 500px; background: radial-gradient(circle, #4affd444, transparent 70%); top: 20%; right: -120px; animation: drift2 18s ease-in-out infinite alternate; }
  .orb-3 { width: 700px; height: 700px; background: radial-gradient(circle, #a78bfa33, transparent 70%); bottom: -200px; left: 30%; animation: drift3 26s ease-in-out infinite alternate; }
  @keyframes drift1 { from { transform: translate(0,0) scale(1); } to { transform: translate(40px,60px) scale(1.08); } }
  @keyframes drift2 { from { transform: translate(0,0) scale(1.05); } to { transform: translate(-50px,30px) scale(0.95); } }
  @keyframes drift3 { from { transform: translate(0,0) scale(1); } to { transform: translate(30px,-40px) scale(1.06); } }

  /* === LAYOUT === */
  .app { position: relative; z-index: 1; max-width: 1320px; margin: 0 auto; padding: 0 28px 80px; }

  /* === NAV === */
  .nav {
    position: sticky; top: 20px; z-index: 100;
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    margin: 28px 0 72px;
    padding: 12px 16px 12px 20px;
    background: rgba(244,237,224,0.72); backdrop-filter: blur(24px) saturate(1.6);
    border: 0.5px solid var(--glass-border-strong);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-raised);
  }
  .nav-logo { display: flex; align-items: center; gap: 14px; cursor: pointer; }
  .nav-logo-mark {
    width: 44px; height: 44px; border-radius: 50%;
    background: var(--ink); display: grid; place-items: center;
    box-shadow: 0 0 0 1px rgba(200,240,74,0.4), 0 4px 16px rgba(14,12,10,0.3);
    transition: box-shadow 0.25s;
  }
  .nav-logo-mark svg { color: var(--acid); }
  .nav-logo-mark:hover { box-shadow: 0 0 0 2px var(--acid), 0 4px 20px rgba(14,12,10,0.35); }
  .nav-brand-title { font-family: var(--display); font-size: 17px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.1; }
  .nav-brand-sub { font-family: var(--mono); font-size: 10px; color: #7a6e5e; letter-spacing: 0.08em; margin-top: 2px; }
  .nav-links { display: flex; gap: 4px; flex-wrap: wrap; }
  .nav-btn {
    font-family: var(--sans); font-size: 13px; font-weight: 500;
    display: flex; align-items: center; gap: 7px;
    padding: 8px 16px; border-radius: var(--radius-pill);
    border: none; background: transparent; color: #6b5f4e; cursor: pointer;
    transition: background 0.18s, color 0.18s;
  }
  .nav-btn:hover { background: var(--parchment-deep); color: var(--ink); }
  .nav-btn.active { background: var(--ink); color: var(--acid); font-weight: 600; }

  /* === GLASS CARD === */
  .glass-card {
    background: rgba(244,237,224,0.62); backdrop-filter: blur(20px) saturate(1.4);
    border: 0.5px solid var(--glass-border-strong);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-card);
  }
  .glass-card-dark {
    background: var(--glass-dark); backdrop-filter: blur(24px) saturate(1.2);
    border: 0.5px solid rgba(200,240,74,0.18);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-float);
    color: #f0e8d5;
  }

  /* === TYPOGRAPHY === */
  .display-xl {
    font-family: var(--display); font-size: clamp(56px, 8vw, 96px);
    font-weight: 300; line-height: 0.96; letter-spacing: -0.04em; color: var(--ink);
  }
  .display-xl em { font-style: italic; font-weight: 400; }
  .display-lg {
    font-family: var(--display); font-size: clamp(36px, 5vw, 64px);
    font-weight: 300; line-height: 1.02; letter-spacing: -0.03em;
  }
  .display-lg em { font-style: italic; }
  .display-md {
    font-family: var(--display); font-size: clamp(28px, 3.5vw, 40px);
    font-weight: 400; line-height: 1.1; letter-spacing: -0.02em;
  }
  .label-mono { font-family: var(--mono); font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: #9a8a73; }
  .body-lg { font-size: 17px; line-height: 1.7; color: #4a3f30; font-weight: 300; }
  .body-md { font-size: 14px; line-height: 1.65; color: #5a4e3c; }

  /* === ACID PILL === */
  .acid-pill {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--acid); color: var(--ink); border-radius: var(--radius-pill);
    padding: 5px 14px; font-size: 12px; font-weight: 600; letter-spacing: 0.01em;
  }
  .acid-pill svg { width: 13px; height: 13px; }

  /* === BUCKET PILLS === */
  .bucket-pill {
    display: inline-block; padding: 3px 11px; border-radius: var(--radius-pill);
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em; font-weight: 500;
  }

  /* === CTA BUTTONS === */
  .btn-primary {
    font-family: var(--sans); font-size: 14px; font-weight: 600;
    background: var(--ink); color: var(--acid);
    padding: 13px 28px; border-radius: var(--radius-pill); border: none; cursor: pointer;
    transition: transform 0.18s, box-shadow 0.18s;
    box-shadow: 0 4px 20px rgba(14,12,10,0.22);
    letter-spacing: 0.01em;
  }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(14,12,10,0.3); }
  .btn-secondary {
    font-family: var(--sans); font-size: 14px; font-weight: 500;
    background: rgba(244,237,224,0.8); color: var(--ink);
    padding: 13px 28px; border-radius: var(--radius-pill);
    border: 0.5px solid var(--glass-border-strong); cursor: pointer;
    backdrop-filter: blur(8px);
    transition: background 0.18s, transform 0.18s;
  }
  .btn-secondary:hover { background: var(--parchment-deep); transform: translateY(-2px); }

  /* === TOGGLE === */
  .toggle-track {
    width: 52px; height: 28px; border-radius: var(--radius-pill); cursor: pointer;
    transition: background 0.25s; border: none; position: relative; flex-shrink: 0;
  }
  .toggle-track.on { background: var(--acid); }
  .toggle-track.off { background: rgba(200,185,160,0.5); }
  .toggle-thumb {
    position: absolute; top: 3px; width: 22px; height: 22px; border-radius: 50%;
    background: var(--ink); transition: left 0.22s cubic-bezier(0.34,1.56,0.64,1);
    box-shadow: 0 2px 8px rgba(14,12,10,0.25);
  }
  .toggle-thumb.on { left: 27px; }
  .toggle-thumb.off { left: 3px; }

  /* === SELECT === */
  .select-wrap { display: flex; flex-direction: column; gap: 6px; }
  .select-wrap select {
    font-family: var(--sans); font-size: 13px; font-weight: 500;
    background: rgba(244,237,224,0.7); color: var(--ink);
    border: 0.5px solid var(--glass-border-strong); border-radius: var(--radius-md);
    padding: 11px 14px; appearance: none; cursor: pointer; outline: none;
    backdrop-filter: blur(8px);
    transition: border-color 0.18s, background 0.18s;
    background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236b5f4e'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
    padding-right: 32px;
  }
  .select-wrap select:focus { border-color: var(--acid-dim); background: rgba(244,237,224,0.9); }

  /* === RANGE SLIDER === */
  .range-score { width: 100%; accent-color: var(--ink); cursor: pointer; height: 4px; }

  /* === ACTIVITY CARD === */
  .activity-card {
    position: relative; overflow: hidden;
    background: rgba(244,237,224,0.55); backdrop-filter: blur(14px);
    border: 0.5px solid var(--glass-border);
    border-radius: var(--radius-lg); padding: 20px;
    cursor: pointer; transition: transform 0.22s, box-shadow 0.22s, background 0.22s, border-color 0.22s;
    text-align: left;
  }
  .activity-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-raised); }
  .activity-card.selected {
    background: rgba(244,237,224,0.9);
    border-color: var(--glass-border-strong);
    box-shadow: var(--shadow-raised);
  }
  .activity-card-accent {
    position: absolute; top: 0; left: 0; right: 0; height: 2px;
  }
  .activity-card-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
  .activity-days-badge {
    font-family: var(--mono); font-size: 11px; font-weight: 500;
    background: var(--ink); color: var(--acid); padding: 4px 10px; border-radius: var(--radius-pill);
    white-space: nowrap; flex-shrink: 0;
  }
  .activity-name { font-family: var(--display); font-size: 19px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 8px; line-height: 1.2; }
  .activity-output { font-size: 12.5px; line-height: 1.6; color: #6b5f4e; margin-bottom: 12px; }
  .activity-decision {
    font-size: 12px; line-height: 1.55; color: var(--ink);
    background: rgba(200,240,74,0.18); border-left: 2px solid var(--acid-dim);
    padding: 8px 12px; border-radius: 0 var(--radius-sm) var(--radius-sm) 0; margin-bottom: 12px;
  }
  .roles-row { display: flex; flex-wrap: wrap; gap: 5px; }
  .role-badge {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.06em;
    background: rgba(200,185,160,0.35); color: #6b5f4e;
    padding: 3px 9px; border-radius: var(--radius-pill);
  }

  /* === STAT CARD === */
  .stat-block { padding: 18px; border-radius: var(--radius-lg); background: rgba(255,255,255,0.12); }
  .stat-num { font-family: var(--display); font-size: 36px; font-weight: 600; letter-spacing: -0.04em; color: var(--acid); line-height: 1; }
  .stat-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em; color: #9a8a73; margin-top: 4px; }

  /* === SCORE CARD === */
  .score-card {
    background: rgba(244,237,224,0.62); backdrop-filter: blur(16px);
    border: 0.5px solid var(--glass-border-strong); border-radius: var(--radius-lg); padding: 18px;
  }
  .score-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
  .score-title { font-family: var(--display); font-size: 17px; font-weight: 600; }
  .score-value {
    font-family: var(--mono); font-size: 12px; font-weight: 500;
    background: var(--ink); color: var(--acid); padding: 4px 10px; border-radius: var(--radius-pill);
  }

  /* === SPRINT GANTT === */
  .gantt-bar-bg {
    position: relative; height: 40px; border-radius: var(--radius-md); overflow: hidden;
    background: rgba(200,185,160,0.2); border: 0.5px solid var(--glass-border);
  }
  .gantt-bar-fill {
    position: absolute; top: 4px; bottom: 4px; border-radius: var(--radius-sm);
  }
  .gantt-grid-line {
    position: absolute; top: 0; bottom: 0; border-right: 0.5px solid rgba(200,185,160,0.35);
  }

  /* === FRAMEWORK CARD === */
  .framework-card {
    background: rgba(244,237,224,0.58); backdrop-filter: blur(16px);
    border: 0.5px solid var(--glass-border-strong); border-radius: var(--radius-xl);
    padding: 28px; transition: transform 0.22s, box-shadow 0.22s;
  }
  .framework-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-raised); }
  .framework-title { font-family: var(--display); font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 10px; }
  .framework-body { font-size: 13.5px; line-height: 1.7; color: #5a4e3c; }
  .framework-meta { margin-top: 16px; display: flex; flex-direction: column; gap: 8px; }
  .framework-meta-row { font-size: 13px; line-height: 1.6; color: #6b5f4e; }
  .framework-meta-row strong { color: var(--ink); }

  /* === PRESET BUTTONS === */
  .preset-btn {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; font-weight: 500;
    padding: 10px 18px; border-radius: var(--radius-pill); border: 0.5px solid var(--glass-border-strong);
    background: rgba(244,237,224,0.65); color: #6b5f4e; cursor: pointer;
    backdrop-filter: blur(8px); transition: all 0.18s;
  }
  .preset-btn:hover { background: var(--parchment-deep); color: var(--ink); }
  .preset-btn.active { background: var(--ink); color: var(--acid); border-color: transparent; box-shadow: 0 4px 16px rgba(14,12,10,0.22); }

  /* === DIVIDER === */
  .divider { height: 0.5px; background: var(--glass-border); margin: 48px 0; }

  /* === HOMEPAGE HERO === */
  .hero { display: grid; grid-template-columns: 1fr 400px; gap: 48px; align-items: center; margin-bottom: 80px; }
  @media (max-width: 900px) { .hero { grid-template-columns: 1fr; } }

  .hero-eyebrow { margin-bottom: 20px; }
  .hero-ctas { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 32px; }

  .hero-preview { padding: 28px; }
  .hero-preview-label { font-family: var(--mono); font-size: 9px; letter-spacing: 0.2em; color: rgba(200,240,74,0.6); text-transform: uppercase; margin-bottom: 20px; }
  .hero-preview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
  .hero-preview-cell { background: rgba(255,255,255,0.09); border-radius: var(--radius-md); padding: 16px; }
  .hero-preview-big { font-family: var(--display); font-size: 42px; font-weight: 600; color: var(--acid); letter-spacing: -0.04em; line-height: 1; }
  .hero-preview-small { font-family: var(--mono); font-size: 10px; color: rgba(200,185,160,0.7); margin-top: 4px; letter-spacing: 0.08em; }
  .hero-preview-accent { background: var(--acid); border-radius: var(--radius-md); padding: 16px; }
  .hero-preview-accent-title { font-family: var(--display); font-size: 16px; font-weight: 600; color: var(--ink); }
  .hero-preview-accent-body { font-size: 12px; color: rgba(14,12,10,0.65); margin-top: 4px; line-height: 1.5; }

  /* === FEATURE CARDS HOME === */
  .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 64px; }
  @media (max-width: 800px) { .feature-grid { grid-template-columns: 1fr; } }
  .feature-card {
    background: rgba(244,237,224,0.58); backdrop-filter: blur(16px);
    border: 0.5px solid var(--glass-border-strong); border-radius: var(--radius-xl);
    padding: 28px; cursor: pointer; text-align: left; transition: transform 0.22s, box-shadow 0.22s;
  }
  .feature-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-raised); }
  .feature-card-title { font-family: var(--display); font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 10px; }
  .feature-card-body { font-size: 13.5px; color: #6b5f4e; line-height: 1.6; }

  /* === WHY SECTION === */
  .why-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 24px; }
  @media (max-width: 800px) { .why-grid { grid-template-columns: 1fr 1fr; } }
  .why-item {
    background: rgba(200,185,160,0.2); border-radius: var(--radius-lg); padding: 18px;
    font-family: var(--display); font-size: 16px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.35;
  }

  /* === ESTIMATOR LAYOUT === */
  .estimator-grid { display: grid; grid-template-columns: 1fr 380px; gap: 40px; align-items: start; }
  @media (max-width: 1024px) { .estimator-grid { grid-template-columns: 1fr; } }
  .sticky-panel { position: sticky; top: 100px; }

  .section-card { padding: 28px; margin-bottom: 20px; }
  .section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
  .section-header-icon { width: 36px; height: 36px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; flex-shrink: 0; }
  .section-header-icon svg { color: var(--acid); }
  .section-title { font-family: var(--display); font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }

  .selects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
  .activities-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
  .scores-grid { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 12px; align-items: start; }
  @media (max-width: 900px) { .scores-grid { grid-template-columns: 1fr 1fr; } }
  .presets-row { display: flex; flex-wrap: wrap; gap: 8px; }

  /* === SUMMARY CODE === */
  .summary-code {
    background: var(--ink); border-radius: var(--radius-lg);
    padding: 24px; overflow: auto; max-height: 400px;
    font-family: var(--mono); font-size: 12px; line-height: 1.75;
    color: rgba(200,240,74,0.85); letter-spacing: 0.02em;
  }

  /* === PAGE HEADER === */
  .page-header { margin-bottom: 56px; padding-top: 8px; }
  .research-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media (max-width: 800px) { .research-grid { grid-template-columns: 1fr; } }

  /* === FOOTER === */
  footer { text-align: center; padding: 24px 0 0; font-family: var(--mono); font-size: 11px; color: #9a8a73; letter-spacing: 0.1em; }

  /* === PHASE FLOW === */
  .phase-flow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 24px; }
  @media (max-width: 700px) { .phase-flow { grid-template-columns: 1fr 1fr; } }
  .phase-step { background: rgba(200,185,160,0.2); border-radius: var(--radius-lg); padding: 18px; position: relative; overflow: hidden; }
  .phase-step::before { content: attr(data-num); position: absolute; right: -8px; top: -10px; font-family: var(--display); font-size: 64px; font-weight: 700; color: rgba(200,185,160,0.25); line-height: 1; }
  .phase-num { font-family: var(--mono); font-size: 10px; color: #9a8a73; letter-spacing: 0.15em; }
  .phase-name { font-family: var(--display); font-size: 18px; font-weight: 600; margin: 6px 0 4px; letter-spacing: -0.02em; }
  .phase-desc { font-size: 12.5px; color: #6b5f4e; }

  /* === SPRINT SECTION === */
  .sprint-section { padding: 36px; margin-top: 40px; }
  .sprint-label-row { display: grid; grid-template-columns: 200px 1fr; gap: 16px; margin-bottom: 8px; }
  .sprint-row { display: grid; grid-template-columns: 200px 1fr; gap: 16px; margin-bottom: 10px; align-items: center; }
  .sprint-row-label { }
  .sprint-row-name { font-family: var(--display); font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
  .sprint-row-meta { font-family: var(--mono); font-size: 10px; color: #9a8a73; letter-spacing: 0.06em; margin-top: 2px; }
  .sprint-day-labels { display: grid; grid-template-columns: repeat(10,1fr); text-align: center; }
  .sprint-day-label { font-family: var(--mono); font-size: 10px; color: #9a8a73; letter-spacing: 0.06em; }
`;

function Select({ label, value, setValue, options }) {
  return (
    <div className="select-wrap">
      <span className="label-mono">{label}</span>
      <select value={value} onChange={e => setValue(e.target.value)}>
        {Object.entries(options).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
      </select>
    </div>
  );
}

function ScoreSlider({ label, value, setValue }) {
  return (
    <div className="score-card">
      <div className="score-header">
        <span className="score-title">{label}</span>
        <span className="score-value">{value}/5</span>
      </div>
      <input type="range" min="1" max="5" step="1" value={value}
        onChange={e => setValue(Number(e.target.value))} className="range-score" />
    </div>
  );
}

function PhaseFlow() {
  const phases = [["01","Scoping","Define the problem"],["02","Research","Gather evidence"],["03","Shaping","Frame the solution"],["04","Delivery","Prepare for build"]];
  return (
    <div className="phase-flow">
      {phases.map(([num, name, desc]) => (
        <div key={name} className="phase-step" data-num={num}>
          <p className="phase-num">{num}</p>
          <p className="phase-name">{name}</p>
          <p className="phase-desc">{desc}</p>
        </div>
      ))}
    </div>
  );
}

function SprintRoadmap({ activities, ai, multiplier }) {
  const sprintDays = 10;
  let cursor = 1;
  const rows = activities.map(a => {
    const duration = Math.max(0.5, a.days * (ai ? 0.65 : 1) * multiplier);
    const start = Math.min(cursor, sprintDays);
    const left = ((start - 1) / sprintDays) * 100;
    const width = Math.min((duration / sprintDays) * 100, 100 - left);
    cursor += duration;
    return { ...a, duration, left, width };
  });

  return (
    <div className="glass-card sprint-section">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:16, marginBottom:32 }}>
        <div>
          <p className="label-mono" style={{marginBottom:8}}>Sprint planning view</p>
          <h2 className="display-md">How this lands across 10 working days</h2>
          <p className="body-md" style={{marginTop:8, maxWidth:560}}>Indicative only — use to discuss sequence and decision points before commitment.</p>
        </div>
        <span style={{fontFamily:"var(--mono)", fontSize:11, background:"var(--ink)", color:"var(--acid)", padding:"8px 16px", borderRadius:"var(--radius-pill)", letterSpacing:"0.1em", whiteSpace:"nowrap"}}>2 weeks / 10 days</span>
      </div>
      <div style={{overflowX:"auto", paddingBottom:8}}>
        <div style={{minWidth:780}}>
          <div className="sprint-label-row">
            <span className="label-mono">Activity</span>
            <div className="sprint-day-labels">
              {Array.from({length:10}).map((_,i) => <span key={i} className="sprint-day-label">D{i+1}</span>)}
            </div>
          </div>
          <div style={{marginTop:12}}>
            {rows.map(row => (
              <div key={row.id} className="sprint-row">
                <div>
                  <p className="sprint-row-name">{row.name}</p>
                  <p className="sprint-row-meta">{row.bucket} · {row.duration.toFixed(1)}d</p>
                </div>
                <div className="gantt-bar-bg">
                  {Array.from({length:9}).map((_,i) => (
                    <div key={i} className="gantt-grid-line" style={{left:`${((i+1)/10)*100}%`}} />
                  ))}
                  <div className="gantt-bar-fill" style={{
                    left:`${row.left}%`, width:`${Math.max(7,row.width)}%`,
                    background: bucketAccent[row.bucket].bar, borderRadius:"var(--radius-sm)",
                  }}>
                    <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", height:"100%", padding:"0 10px", overflow:"hidden"}}>
                      <span style={{fontFamily:"var(--mono)", fontSize:10, letterSpacing:"0.08em", color:bucketAccent[row.bucket].text, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{row.bucket}</span>
                      <span style={{fontFamily:"var(--mono)", fontSize:10, color:bucketAccent[row.bucket].text, fontWeight:500, flexShrink:0}}>{row.duration.toFixed(1)}d</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginTop:28}}>
            {[["Days 1–3","Set context, review evidence, identify obvious UX risks."],["Days 4–7","Validate assumptions, explore solutions, align direction."],["Days 8–10","Finalise outputs, playback decisions, prep next sprint."]].map(([t,d]) => (
              <div key={t} style={{background:"rgba(200,185,160,0.2)", borderRadius:"var(--radius-lg)", padding:16}}>
                <p style={{fontFamily:"var(--display)", fontSize:15, fontWeight:600, marginBottom:6}}>{t}</p>
                <p className="body-md" style={{fontSize:12.5}}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage({ setActiveTab }) {
  return (
    <div>
      <div className="hero">
        <div>
          <div className="hero-eyebrow">
            <span className="acid-pill"><Sparkles size={13} /> Practical tools for UX &amp; product strategy</span>
          </div>
          <h1 className="display-xl">Turn design <em>effort</em> into clear, defensible <em>plans.</em></h1>
          <p className="body-lg" style={{marginTop:24, maxWidth:560}}>Estimate UX work, explain decisions and align Product, Design and Engineering before sprint commitment.</p>
          <div className="hero-ctas">
            <button className="btn-primary" onClick={() => setActiveTab("estimator")}>Open UX Estimator</button>
            <button className="btn-secondary" onClick={() => setActiveTab("strategy")}>Explore frameworks</button>
          </div>
        </div>
        <div className="glass-card-dark hero-preview">
          <p className="hero-preview-label">Example output</p>
          <div style={{background:"rgba(255,255,255,0.08)", borderRadius:"var(--radius-lg)", padding:16, marginBottom:12}}>
            <p className="label-mono" style={{color:"rgba(200,185,160,0.55)", marginBottom:4}}>Sprint goal</p>
            <p style={{fontFamily:"var(--display)", fontSize:17, fontWeight:600, color:"#f0e8d5"}}>Establish UX baseline</p>
          </div>
          <div className="hero-preview-grid">
            <div className="hero-preview-cell">
              <p className="hero-preview-big">S</p>
              <p className="hero-preview-small">T-shirt size</p>
            </div>
            <div className="hero-preview-cell">
              <p className="hero-preview-big">5d</p>
              <p className="hero-preview-small">Working days</p>
            </div>
          </div>
          <div className="hero-preview-accent" style={{marginTop:12}}>
            <p className="hero-preview-accent-title">Output</p>
            <p className="hero-preview-accent-body">Top UX issues mapped to business outcomes.</p>
          </div>
        </div>
      </div>

      <div className="feature-grid">
        {[["Estimate effort","T-shirt sizing, days, sprints and AI-adjusted planning.","estimator"],["Explain decisions","DVF, confidence, risk and opportunity scoring.","strategy"],["Align teams","Research methods, sprint plans and PM-ready summaries.","research"]].map(([t,d,tab]) => (
          <button key={t} className="feature-card" onClick={() => setActiveTab(tab)}>
            <p className="feature-card-title">{t}</p>
            <p className="feature-card-body">{d}</p>
          </button>
        ))}
      </div>

      <div className="glass-card" style={{padding:36}}>
        <p className="label-mono" style={{marginBottom:10}}>Why this exists</p>
        <h2 className="display-md">Not another UX toolkit. A decision system for planning UX work <em>with confidence.</em></h2>
        <div className="why-grid">
          {["Plan UX across complex products","Align teams before delivery","Reduce ambiguity in cross-functional work","Move faster without skipping thinking"].map(item => (
            <div key={item} className="why-item">{item}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StrategyPage() {
  return (
    <div>
      <div className="page-header">
        <p className="label-mono" style={{marginBottom:12}}>Strategy</p>
        <h1 className="display-lg">Frameworks behind <em>the decisions</em></h1>
        <p className="body-lg" style={{marginTop:16, maxWidth:600}}>Use these to explain why UX work matters, what decision it supports, and how effort should be prioritised.</p>
      </div>
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:16}}>
        {strategyFrameworks.map(f => (
          <div key={f.title} className="framework-card">
            <p className="framework-title">{f.title}</p>
            <p className="framework-body">{f.description}</p>
            <div className="framework-meta">
              <p className="framework-meta-row"><strong>When to use:</strong> {f.when}</p>
              <p className="framework-meta-row"><strong>Example:</strong> {f.example}</p>
              <p className="framework-meta-row"><strong>Output:</strong> {f.output}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResearchPage() {
  return (
    <div>
      <div className="page-header">
        <p className="label-mono" style={{marginBottom:12}}>Discovery &amp; Research</p>
        <h1 className="display-lg">Methods, outputs <em>and use cases</em></h1>
        <p className="body-lg" style={{marginTop:16, maxWidth:600}}>A practical library of research and discovery methods — when to use them, what they produce and what decisions they enable.</p>
      </div>
      <div className="research-grid">
        {researchMethods.map(m => (
          <div key={m.title} className="framework-card">
            <p className="framework-title">{m.title}</p>
            <div className="framework-meta">
              <p className="framework-meta-row"><strong>Purpose:</strong> {m.purpose}</p>
              <p className="framework-meta-row"><strong>Best for:</strong> {m.bestFor}</p>
              <p className="framework-meta-row"><strong>Duration:</strong> {m.duration}</p>
              <p className="framework-meta-row"><strong>Output:</strong> {m.output}</p>
              <p className="framework-meta-row"><strong>Decision enabled:</strong> {m.decision}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EstimatorPage() {
  const [selected, setSelected] = useState(presets.s);
  const [ai, setAi] = useState(true);
  const [teamMode, setTeamMode] = useState("designerResearchHelp");
  const [projectType, setProjectType] = useState("incremental");
  const [certainty, setCertainty] = useState("knownUnknowns");
  const [phase, setPhase] = useState("endToEnd");
  const [fidelity, setFidelity] = useState("standard");
  const [teamCapability, setTeamCapability] = useState("senior");
  const [stakeholderComplexity, setStakeholderComplexity] = useState("moderate");
  const [desirability, setDesirability] = useState(4);
  const [viability, setViability] = useState(4);
  const [feasibility, setFeasibility] = useState(3);
  const [copied, setCopied] = useState(false);

  const selectedActivities = activities.filter(a => selected.includes(a.id));

  const multiplier =
    teamModes[teamMode].value *
    multipliers.projectType[projectType].value *
    multipliers.certainty[certainty].value *
    multipliers.phase[phase].value *
    multipliers.fidelity[fidelity].value *
    multipliers.teamCapability[teamCapability].value *
    multipliers.stakeholderComplexity[stakeholderComplexity].value;

  const baseDays = selectedActivities.reduce((s, a) => s + a.days, 0);
  const aiDays = ai ? baseDays * 0.65 : baseDays;
  const totalDays = aiDays * multiplier;
  const manualDays = baseDays * multiplier;
  const savings = manualDays - totalDays;
  const hours = totalDays * 7.5;
  const sprints = Math.max(1, Math.ceil(totalDays / 10));
  const tshirt = totalDays <= 2 ? "XS" : totalDays <= 5 ? "S" : totalDays <= 10 ? "M" : totalDays <= 20 ? "L" : "XL";
  const dvfAverage = (desirability + viability + feasibility) / 3;
  const opportunityScore = totalDays > 0 ? (dvfAverage * 20) / totalDays : 0;
  const confidence = Math.max(35, Math.min(95, 82 - (certainty === "unknownUnknowns" ? 18 : certainty === "knownUnknowns" ? 8 : 0) - (stakeholderComplexity === "high" ? 10 : 0) - (teamCapability === "junior" ? 10 : 0) + (selected.includes("analytics") ? 5 : 0) + (selected.includes("usability") ? 5 : 0) + (selected.includes("interviews") ? 5 : 0)));
  const risk = confidence >= 75 ? "Low" : confidence >= 55 ? "Medium" : "High";

  const summary = `UX Planning Summary\n\nSprint goal:\nEstablish the UX baseline. Know what we have before we decide what to change.\n\nProject context:\n- Team mode: ${teamModes[teamMode].label}\n- Project type: ${multipliers.projectType[projectType].label}\n- Certainty: ${multipliers.certainty[certainty].label}\n- Phase: ${multipliers.phase[phase].label}\n- Fidelity: ${multipliers.fidelity[fidelity].label}\n- Team capability: ${multipliers.teamCapability[teamCapability].label}\n- Stakeholders: ${multipliers.stakeholderComplexity[stakeholderComplexity].label}\n\nEstimate:\n- T-shirt size: ${tshirt}\n- Days (AI): ${totalDays.toFixed(1)}\n- Days (manual): ${manualDays.toFixed(1)}\n- AI saving: ${ai ? savings.toFixed(1)+"d" : "Not applied"}\n- Hours: ${Math.round(hours)}\n- Sprints: ${sprints}\n\nDecision layer:\n- DVF: D${desirability}/V${viability}/F${feasibility}\n- Opportunity score: ${opportunityScore.toFixed(1)}\n- Confidence: ${confidence}%\n- Risk: ${risk}\n\nSelected activities:\n${selectedActivities.map(a => `- ${a.name}: ${a.output}`).join("\n")}\n\nExpected decisions:\n${selectedActivities.map(a => `- ${a.decision}`).join("\n")}`;

  function toggle(id) { setSelected(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id]); }
  function copySummary() { navigator.clipboard.writeText(summary); setCopied(true); setTimeout(() => setCopied(false), 1400); }

  return (
    <div>
      {/* Hero */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 380px", gap:48, alignItems:"center", marginBottom:64}}>
        <div>
          <div style={{marginBottom:20}}><span className="acid-pill"><Sparkles size={13} /> Built from an end-to-end product discovery framework</span></div>
          <h1 className="display-xl">Estimate UX <em>in seconds</em></h1>
          <p className="body-lg" style={{marginTop:20, maxWidth:520}}>Practical planning for discovery, research, design and delivery work — before sprint commitment.</p>
        </div>
        <div className="glass-card-dark" style={{padding:28}}>
          <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24}}>
            <div>
              <p style={{fontFamily:"var(--display)", fontSize:16, fontWeight:600, color:"#f0e8d5"}}>AI-assisted workflow</p>
              <p style={{fontFamily:"var(--mono)", fontSize:11, color:"rgba(200,185,160,0.6)", marginTop:3, letterSpacing:"0.06em"}}>{ai ? "~35% acceleration" : "Manual mode"}</p>
            </div>
            <button className={`toggle-track ${ai?"on":"off"}`} onClick={() => setAi(!ai)}>
              <span className={`toggle-thumb ${ai?"on":"off"}`} />
            </button>
          </div>
          <div style={{display:"flex", alignItems:"flex-end", justifyContent:"space-between"}}>
            <div>
              <p style={{fontFamily:"var(--display)", fontSize:52, fontWeight:600, letterSpacing:"-0.05em", color:"var(--acid)", lineHeight:1}}>{ai ? `${savings.toFixed(1)}d` : "Manual"}</p>
              <p style={{fontFamily:"var(--mono)", fontSize:11, color:"rgba(200,185,160,0.6)", marginTop:6, letterSpacing:"0.06em"}}>{ai ? "saved vs manual" : "no AI reduction"}</p>
            </div>
            <Wand2 size={28} color="var(--acid)" />
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="glass-card section-card" style={{marginBottom:32}}>
        <p className="label-mono" style={{marginBottom:10}}>How it works</p>
        <h2 className="display-md">Start broad. <em>Refine with context.</em> Align on the plan.</h2>
        <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginTop:24}}>
          {[["1. Pick a size","Start with quick win, discovery baseline, feature shaping, redesign or innovation."],["2. Tune the context","Adjust team setup, certainty, fidelity, capability and stakeholder complexity."],["3. Select activities","Add or remove scoping, research, shaping and delivery work based on scope."],["4. Copy the plan","Use the estimate, confidence, DVF and roadmap to align before commitment."]].map(([t,d]) => (
            <div key={t} style={{background:"rgba(200,185,160,0.2)", borderRadius:"var(--radius-lg)", padding:16}}>
              <p style={{fontFamily:"var(--display)", fontSize:15, fontWeight:600, marginBottom:6}}>{t}</p>
              <p style={{fontSize:12.5, color:"#6b5f4e", lineHeight:1.6}}>{d}</p>
            </div>
          ))}
        </div>
        <PhaseFlow />
      </div>

      {/* Main estimator grid */}
      <div className="estimator-grid">
        <div>
          {/* Presets */}
          <div className="glass-card section-card">
            <div className="section-header">
              <div className="section-header-icon"><CheckCircle2 size={16} /></div>
              <h2 className="section-title">1. Choose a starting point</h2>
            </div>
            <div className="presets-row">
              {Object.entries(presets).map(([k, v]) => (
                <button key={k} className={`preset-btn ${selected.join()===v.join()?"active":""}`} onClick={() => setSelected(v)}>
                  {k.toUpperCase()} · {presetLabels[k]}
                </button>
              ))}
            </div>
          </div>

          {/* Conditions */}
          <div className="glass-card section-card">
            <div className="section-header">
              <div className="section-header-icon"><SlidersHorizontal size={16} /></div>
              <h2 className="section-title">2. Adjust the conditions</h2>
            </div>
            <div className="selects-grid">
              <Select label="I am / we are" value={teamMode} setValue={setTeamMode} options={teamModes} />
              <Select label="Project type" value={projectType} setValue={setProjectType} options={multipliers.projectType} />
              <Select label="Certainty" value={certainty} setValue={setCertainty} options={multipliers.certainty} />
              <Select label="Framework phase" value={phase} setValue={setPhase} options={multipliers.phase} />
              <Select label="Fidelity" value={fidelity} setValue={setFidelity} options={multipliers.fidelity} />
              <Select label="Team capability" value={teamCapability} setValue={setTeamCapability} options={multipliers.teamCapability} />
              <Select label="Stakeholders" value={stakeholderComplexity} setValue={setStakeholderComplexity} options={multipliers.stakeholderComplexity} />
            </div>
          </div>

          {/* DVF */}
          <div className="glass-card section-card">
            <div className="section-header">
              <div className="section-header-icon"><Target size={16} /></div>
              <h2 className="section-title">3. Score the decision</h2>
            </div>
            <div className="scores-grid">
              <ScoreSlider label="Desirability" value={desirability} setValue={setDesirability} />
              <ScoreSlider label="Viability" value={viability} setValue={setViability} />
              <ScoreSlider label="Feasibility" value={feasibility} setValue={setFeasibility} />
              <div className="glass-card-dark" style={{padding:20, minWidth:140}}>
                <p className="label-mono" style={{color:"rgba(200,185,160,0.55)", marginBottom:14}}>Decision signal</p>
                <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
                  <div>
                    <p style={{fontFamily:"var(--display)", fontSize:32, fontWeight:600, color:"var(--acid)", letterSpacing:"-0.04em"}}>{opportunityScore.toFixed(1)}</p>
                    <p className="label-mono" style={{color:"rgba(200,185,160,0.5)", fontSize:9}}>Opportunity</p>
                  </div>
                  <div>
                    <p style={{fontFamily:"var(--display)", fontSize:32, fontWeight:600, color:"var(--acid)", letterSpacing:"-0.04em"}}>{confidence}%</p>
                    <p className="label-mono" style={{color:"rgba(200,185,160,0.5)", fontSize:9}}>{risk} risk</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activities */}
          <div className="glass-card section-card">
            <div className="section-header">
              <div className="section-header-icon"><Layers3 size={16} /></div>
              <h2 className="section-title">4. Select the activities</h2>
            </div>
            <div className="activities-grid">
              {activities.map(a => {
                const acc = bucketAccent[a.bucket];
                const active = selected.includes(a.id);
                return (
                  <button key={a.id} className={`activity-card ${active?"selected":""}`} onClick={() => toggle(a.id)}>
                    <div className="activity-card-accent" style={{background: acc.bar}} />
                    <div className="activity-card-header">
                      <span className="bucket-pill" style={{background:acc.pill, color:acc.text}}>{a.bucket}</span>
                      <span className="activity-days-badge">{a.days}d</span>
                    </div>
                    <h3 className="activity-name">{a.name}</h3>
                    <p className="activity-output">{a.output}</p>
                    <div className="activity-decision">{a.decision}</div>
                    <div className="roles-row">
                      {a.roles.map(r => <span key={r} className="role-badge">{r}</span>)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky sidebar */}
        <div className="sticky-panel">
          <div className="glass-card-dark" style={{padding:28, marginBottom:16}}>
            <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24}}>
              <span className="label-mono" style={{color:"rgba(200,185,160,0.55)"}}>Estimate</span>
              <Gauge size={18} color="var(--acid)" />
            </div>
            <div style={{display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:24}}>
              <div>
                <p style={{fontFamily:"var(--display)", fontSize:72, fontWeight:600, letterSpacing:"-0.06em", color:"var(--acid)", lineHeight:1}}>{tshirt}</p>
                <p className="label-mono" style={{color:"rgba(200,185,160,0.5)", marginTop:6}}>T-shirt size</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontFamily:"var(--display)", fontSize:38, fontWeight:600, letterSpacing:"-0.04em", color:"#f0e8d5"}}>{totalDays.toFixed(1)}d</p>
                <p className="label-mono" style={{color:"rgba(200,185,160,0.5)"}}>working days</p>
              </div>
            </div>
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10}}>
              {[["Manual",`${manualDays.toFixed(1)}d`],["AI saving",ai?`${savings.toFixed(1)}d`:"Off"],["Sprints",`${sprints}`],["Context",`×${multiplier.toFixed(2)}`]].map(([l,v]) => (
                <div key={l} className="stat-block">
                  <p style={{fontFamily:"var(--display)", fontSize:24, fontWeight:600, color:"#f0e8d5", letterSpacing:"-0.03em"}}>{v}</p>
                  <p className="label-mono" style={{color:"rgba(200,185,160,0.5)", marginTop:4}}>{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{padding:22}}>
            <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:10}}>
              <Map size={15} color="#6b5f4e" />
              <span style={{fontFamily:"var(--display)", fontSize:16, fontWeight:600}}>Planning interpretation</span>
            </div>
            <p className="body-md" style={{marginBottom:10}}>Use this to align Product, Design and Engineering before sprint commitment.</p>
            <p className="body-md"><strong>Team setup:</strong> {teamModes[teamMode].note}</p>
            <p style={{marginTop:12, fontFamily:"var(--mono)", fontSize:10, color:"#9a8a73", lineHeight:1.7, letterSpacing:"0.04em"}}>Estimates are indicative. Adjust based on user access, data quality, domain complexity and delivery constraints.</p>
          </div>
        </div>
      </div>

      <SprintRoadmap activities={selectedActivities} ai={ai} multiplier={multiplier} />

      {/* Export */}
      <div className="glass-card" style={{padding:36, marginTop:40}}>
        <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16, marginBottom:24}}>
          <div>
            <p className="label-mono" style={{marginBottom:8}}>Export</p>
            <h2 className="display-md">Copy the sprint <em>summary</em></h2>
          </div>
          <button className="btn-primary" onClick={copySummary} style={{display:"flex", alignItems:"center", gap:8}}>
            <ClipboardCopy size={14} />
            {copied ? "Copied ✓" : "Copy summary"}
          </button>
        </div>
        <pre className="summary-code">{summary}</pre>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const navItems = [["home","Home",Home],["estimator","UX Estimator",Gauge],["strategy","Strategy",BookOpen],["research","Discovery & Research",Search]];

  return (
    <>
      <style>{css}</style>
      <div className="orb-container">
        <div className="orb orb-1" /><div className="orb orb-2" /><div className="orb orb-3" />
      </div>
      <div className="app">
        <nav className="nav">
          <button className="nav-logo" onClick={() => setActiveTab("home")}>
            <div className="nav-logo-mark"><Brain size={18} /></div>
            <div>
              <p className="nav-brand-title">UX &amp; Strategy OS</p>
              <p className="nav-brand-sub">AI-adjusted planning model</p>
            </div>
          </button>
          <div className="nav-links">
            {navItems.map(([k,l,Icon]) => (
              <button key={k} className={`nav-btn ${activeTab===k?"active":""}`} onClick={() => setActiveTab(k)}>
                <Icon size={13} />{l}
              </button>
            ))}
          </div>
        </nav>

        {activeTab==="home" && <HomePage setActiveTab={setActiveTab} />}
        {activeTab==="estimator" && <EstimatorPage />}
        {activeTab==="strategy" && <StrategyPage />}
        {activeTab==="research" && <ResearchPage />}

        <footer>Built by Neha Karira · UX, CX and Product Strategy</footer>
      </div>
    </>
  );
}