# Metrics and instrumentation

The North Star is **qualified, consented savings reports that lead to a completed discovery call per month**. This aligns the free tool's user value (a usable cost analysis) with Meterline's potential customer intent. It avoids treating an emailed link, a browser visit, or a repeat calculation as revenue. The threshold for a qualified report is estimated monthly savings above $1,000; it is a proxy, not proof that someone can make a purchase or that the workload meets contract terms.

Three input metrics:

1. **Start-to-report completion rate:** valid report creations divided by calculator starts (deduplicate per anonymous session). Track manual versus AI. If low, fix confusing token questions, schema errors or performance.
2. **Qualified report share:** proportion of completed reports above the $1,000/month savings threshold. If low, refine distribution rather than exaggerating savings.
3. **Qualified report-to-call request conversion:** opt-in call requests divided by qualified reports. Track requested versus booked versus attended (the MVP records requests; scheduling/CRM is a later integration).

Instrument a coarse privacy-conscious event stream: calculator_started, intake_attempted, intake_succeeded or fallback, report_created with savings band only, share_clicked, and lead_saved with purpose (never send email or raw description to analytics). Add booked/attended outcomes when the CRM integration exists. Segment by source and input method. Track latency, budget rejections, schema failures and email delivery status alongside funnel events. Retain aggregate data rather than raw prompts.

The first decision threshold is under 25% start-to-report completion after 50 relevant starts; conduct five observed usability sessions before more promotion. If at least 20 qualified reports yield no call requests, revisit the value proposition and trust evidence. A high share rate but low qualification may mean the tool is useful to small teams without generating leads; keep the honest low-savings alert option and refine targeting, not the math. These are proposed measurement targets, not observed metrics. The current MVP stores reports and opt-in leads; analytics and CRM events still need wiring.
