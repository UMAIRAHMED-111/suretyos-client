export type ConnStatus = "connected" | "available" | "action";

export interface Connector {
  name: string;
  domain: string;
  blurb: string;
  status: ConnStatus;
  /** Live-looking stat shown on connected cards. */
  stat?: string;
}

export interface ConnectorGroup {
  title: string;
  subtitle: string;
  connectors: Connector[];
}

export const INTEGRATION_GROUPS: ConnectorGroup[] = [
  {
    title: "Agency Management Systems",
    subtitle: "Your system of record. SuretyOS syncs into it — it never replaces it.",
    connectors: [
      { name: "Applied Epic", domain: "appliedsystems.com", blurb: "Policies, accounts and accounting.", status: "connected", stat: "1,284 policies · synced 4 min ago" },
      { name: "AMS360", domain: "vertafore.com", blurb: "Vertafore agency management.", status: "available" },
      { name: "EZLynx", domain: "ezlynx.com", blurb: "Management & rating.", status: "available" },
      { name: "Vertafore", domain: "vertafore.com", blurb: "Sagitta / AMS suite.", status: "available" },
    ],
  },
  {
    title: "Carriers & markets",
    subtitle: "The surety panel. Appetite, capacity and turnaround per market.",
    connectors: [
      { name: "Liberty Mutual Surety", domain: "libertymutual.com", blurb: "Contract & commercial surety.", status: "connected", stat: "$5M single / $12M aggregate" },
      { name: "Travelers", domain: "travelers.com", blurb: "Contract, court & commercial.", status: "connected", stat: "Appetite: court, L&P, contract" },
      { name: "Merchants Bonding", domain: "merchantsbonding.com", blurb: "Court & fiduciary, instant-issue.", status: "connected", stat: "Instant issue < $100k" },
      { name: "CNA Surety", domain: "cna.com", blurb: "Commercial & contract surety.", status: "available" },
      { name: "RLI", domain: "rlicorp.com", blurb: "Specialty surety, T-listed.", status: "action", stat: "Token expired — reconnect" },
      { name: "The Hartford", domain: "thehartford.com", blurb: "Contract & commercial.", status: "available" },
    ],
  },
  {
    title: "Submission & eDelivery rails",
    subtitle: "Aggregation and submission platforms across the panel.",
    connectors: [
      { name: "Surety2000", domain: "surety2000.com", blurb: "Submission & eDelivery rail.", status: "connected", stat: "Default contract rail" },
      { name: "Tinubu", domain: "tinubu.com", blurb: "Surety platform & rail.", status: "available" },
      { name: "Bond-Pro", domain: "bondpro.net", blurb: "Enterprise surety platform.", status: "available" },
    ],
  },
  {
    title: "Communication",
    subtitle: "Email is the agent's inbox; chat keeps the team in the loop.",
    connectors: [
      { name: "Gmail", domain: "gmail.com", blurb: "The agent's intake inbox.", status: "connected", stat: "42 parsed today" },
      { name: "Slack", domain: "slack.com", blurb: "Alerts to #surety-ops.", status: "connected", stat: "#surety-ops" },
      { name: "Outlook", domain: "outlook.com", blurb: "Microsoft 365 mailbox.", status: "available" },
      { name: "Microsoft Teams", domain: "microsoft.com", blurb: "Channel notifications.", status: "available" },
    ],
  },
  {
    title: "CRM & marketing",
    subtitle: "New-business pipeline and retention, kept in sync with the book.",
    connectors: [
      { name: "HubSpot", domain: "hubspot.com", blurb: "Pipeline & retention tasks.", status: "connected", stat: "Pipeline synced · 2 min ago" },
      { name: "Salesforce", domain: "salesforce.com", blurb: "Sales Cloud pipeline.", status: "available" },
    ],
  },
  {
    title: "Docs, e-sign & accounting",
    subtitle: "Signatures and the money side — premium and commission.",
    connectors: [
      { name: "DocuSign", domain: "docusign.com", blurb: "Producer & indemnitor e-sign.", status: "connected", stat: "e-sign enabled" },
      { name: "QuickBooks", domain: "quickbooks.intuit.com", blurb: "Premium & commission.", status: "connected", stat: "Commission synced nightly" },
      { name: "Adobe Acrobat Sign", domain: "adobe.com", blurb: "Alternate e-sign provider.", status: "available" },
    ],
  },
];

export const INTEGRATION_COUNT = INTEGRATION_GROUPS.reduce((n, g) => n + g.connectors.length, 0);
export const CONNECTED_COUNT = INTEGRATION_GROUPS.reduce(
  (n, g) => n + g.connectors.filter((c) => c.status === "connected").length,
  0,
);
