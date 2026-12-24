# Security, Privacy, and AI Governance

1. **Authentication & RBAC**:
   - Passwords hashed with PBKDF2-HMAC-SHA256 (100,000 iterations, per-user random salt).
   - Stateless HMAC-SHA256 signed JWT tokens with expiration.
   - Four roles: `admin`, `executive`, `analyst`, `viewer`. Only `executive` and `admin` can approve/reject recommendations.

2. **Human-in-the-Loop Governance**:
   - The Executive Agent never silently executes consequential business actions.
   - Every recommendation includes supporting evidence, root cause, financial impact, and requires explicit human approval.

3. **Privacy-Conscious HR Analytics**:
   - All workforce metrics are aggregated at site and role levels.
   - EnterpriseIQ never performs automated hiring, termination, promotion, or disciplinary decisions.

4. **Explainable AI & Anti-Fabrication**:
   - All predictions include contributing factor attributions and real holdout evaluation metrics (ROC-AUC, Precision, Recall, MAE, MAPE).
   - Demonstration data is explicitly labeled as synthetic (Seed 42).
   - Immutable audit logs record every login, upload, agent run, and approval decision.
