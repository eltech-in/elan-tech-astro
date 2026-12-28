# eLan Technology | 03F.3 local retest

27 December 2026 (build host). Chromium 156.0.8078.4, axe-core 4.11.4. Generated dist files served through local browser request interception; external requests blocked. No production data or form submissions. WCAG 2.0/2.1/2.2 A and AA axe tags plus best practices, reduced motion, 390×900 and 1440×900. Separate homepage checks with motion enabled.

## Scope and outcome

No automated violations in the final 24 page/viewport runs. This does not mean all rules passed. Contrast required manual review on every route, ARIA attribute values on desktop, and ARIA applicability on portfolio and pricing at both widths. No NVDA or VoiceOver session, payment journey, live-site retest or rerun of the third-party scanners. Not a certification.

Routes: /, /services/, /services/ada-compliant-web-design/, /services/ada-compliant-web-design/emergency-remediation/, /services/ecommerce/, /services/ecommerce/medusa-js-development/, /products/, /portfolio/, /contact/, /website-audit/, /blog/, /pricing/.

## Findings and reproduction

| Area | Impact and evidence | Local result |
|---|---|---|
| Homepage technology links (1.1.1) | IBM flagged 23 unnamed SVGs beside text labels. Inspect technology links. | All 23 icons inside decorative wrappers, text labels retained. |
| Privacy button (landmark best practice) | After rejecting optional storage, locate Privacy choices outside landmarks. | Named region; Enter opens preferences and Escape restores button focus at both widths. |
| IDs | External report flagged five elements; inspect all IDs after load, preferences, navigation and Services/Products expansion. | No duplicates reproduced in tested states or in 140 static HTML files. No speculative ID renames. |
| Structure (1.3.1) | Technology section used paragraph as title; nested main landmarks in services and repeated region labels on tables. | H2 now present, single service main, named scroll groups, footer notice and sidebar structure corrected. |
| Hero (1.4.3) | Two temporary flags on initial load during opacity fade. | Removed fade, retained movement. No automated contrast violations at initial retest; measured pill, secondary CTA and technology heading dimensions unchanged. |

Next: manually check unresolved contrast over gradients, ARIA states, keyboard zoom/reflow, screen reader names and checkout on the deployed site. Compare third-party results using identical URLs and viewport conditions.
