import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

const WORKFLOW_STEPS = [
  { step: 1, name: "Data Ingestion", description: "Collect enterprise datasets from CSV, Excel, or demo store." },
  { step: 2, name: "Data Validation", description: "Validate schemas, detect duplicates & missing values, clean data." },
  { step: 3, name: "Agent Activation", description: "Route domain datasets to Supply Chain, Finance, HR, and Customer agents." },
  { step: 4, name: "Intelligence Generation", description: "Run delay classification, anomaly detection, clustering, and forecasting." },
  { step: 5, name: "Agent Collaboration", description: "Share cross-domain risk signals between specialized agents." },
  { step: 6, name: "Executive Synthesis", description: "Executive Agent consolidates findings and quantifies enterprise cascades." },
  { step: 7, name: "Recommendations", description: "Generate prioritized, explainable, evidence-backed recovery actions." },
  { step: 8, name: "Human Approval", description: "Authorized managers approve, reject, or modify consequential actions." },
  { step: 9, name: "Outcome Monitoring", description: "Track implemented actions and compare projected vs realized impact." },
];

export async function GET() {
  const a = engine.computeAllAnalytics();
  const agents = [
    { agent_id: "supply_chain", agent_name: "Supply Chain Intelligence Agent", domain: "supply_chain", status: engine.agentStatuses.supply_chain, health_score: a.supply_chain.kpis.supply_chain_health_score, summary: a.supply_chain.summary, last_run: engine.lastWorkflowRunAt },
    { agent_id: "finance", agent_name: "Finance Intelligence Agent", domain: "finance", status: engine.agentStatuses.finance, health_score: a.finance.kpis.financial_health_score, summary: a.finance.summary, last_run: engine.lastWorkflowRunAt },
    { agent_id: "hr", agent_name: "HR Intelligence Agent", domain: "workforce", status: engine.agentStatuses.hr, health_score: a.hr.kpis.workforce_health_score, summary: a.hr.summary, last_run: engine.lastWorkflowRunAt },
    { agent_id: "customer", agent_name: "Customer Intelligence Agent", domain: "customers", status: engine.agentStatuses.customer, health_score: a.customer.kpis.customer_health_score, summary: a.customer.summary, last_run: engine.lastWorkflowRunAt },
    { agent_id: "executive", agent_name: "Executive Decision Intelligence Agent", domain: "executive", status: engine.agentStatuses.executive, health_score: a.executive.enterprise_health_score, summary: a.executive.summary, last_run: engine.lastWorkflowRunAt },
  ];
  return NextResponse.json({
    agents,
    workflow_steps: WORKFLOW_STEPS,
    collaboration_trace: engine.collaborationTrace,
    last_workflow_run_at: engine.lastWorkflowRunAt,
  });
}
