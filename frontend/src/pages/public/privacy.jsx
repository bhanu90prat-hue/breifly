import LegalPage from "./LegalPage.jsx";
import { SITE } from "../../config.js";

const sections = [
  {
    heading: "1. What we collect",
    level: "h2",
    body: [
      "Account data. When you create an account we store your name, email address and a salted, hashed password (scrypt). We never store plain-text passwords.",
      "App data. The meetings, action items, integrations and preferences you enter are stored to provide the service.",
      "Contact data. When you use the contact form we collect your name, email and message so we can reply.",
      "Analytics data. If you accept analytics cookies, we collect anonymised usage data (page views, feature usage, approximate location) through Google Analytics.",
    ],
  },
  {
    heading: "2. Why we process it",
    level: "h2",
    body: [
      "We process your data to operate the service, to authenticate you, to respond to support requests, and — where you have consented — to understand how the product is used so we can improve it.",
    ],
    items: [
      "Performance of contract — providing the account and core features you signed up for.",
      "Consent — analytics and cookies (GDPR) and any non-essential tracking (CCPA).",
      "Legitimate interest — fraud prevention, security and service integrity.",
    ],
  },
  {
    heading: "3. Data sharing",
    level: "h2",
    body: [
      "We do not sell your personal data. We only share it with the processors required to run the service: our hosting provider and, if you consent, Google Analytics. Where processors are located outside the EEA, transfers rely on adequacy decisions or standard contractual clauses.",
    ],
  },
  {
    heading: "4. Retention",
    level: "h2",
    body: [
      "Account and app data are retained while your account is active. If you ask us to delete your account, we remove your data within 30 days. Analytics events are retained for 14 months. Contact submissions are retained for 12 months unless you ask us to delete them sooner.",
    ],
  },
  {
    heading: "5. Your rights",
    level: "h2",
    body: [
      "Depending on where you live (GDPR in the EEA and UK, CCPA/CPRA in California) you can request:",
    ],
    items: [
      "Access — a copy of the personal data we hold about you.",
      "Correction — fixing inaccurate data.",
      "Deletion — erasing your data (the \"Right to be forgotten\").",
      "Portability — a machine-readable export of your data.",
      "Objection or restriction — limiting how we process your data.",
      "Opt-out of sale/sharing — we never sell data; analytics can be refused via the cookie banner.",
    ],
  },
  {
    heading: "6. How to exercise your rights",
    level: "h2",
    body: [
      `Email ${SITE.email} with your request. We respond within 30 days. You may also complain to your local supervisory authority (GDPR) or the California Attorney General (CCPA) if you are unhappy with our response.`,
    ],
  },
  {
    heading: "7. Security",
    level: "h2",
    body: [
      "Passwords are hashed with scrypt and a per-account random salt. Sessions use signed tokens, and the site is served over HTTPS with security headers (CSP, HSTS, frame protection). No system is perfectly secure; please use a strong, unique password.",
    ],
  },
  {
    heading: "8. Children",
    level: "h2",
    body: [
      "Briefly is not intended for anyone under 16. We do not knowingly collect data from children. If you believe a child has provided us personal data, contact us and we will delete it.",
    ],
  },
  {
    heading: "9. Changes",
    level: "h2",
    body: [
      "We may update this policy as the product evolves. Material changes are announced on this page and, where required by law, by email. Continued use after changes take effect constitutes acceptance.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="August 13, 2026"
      intro={`This policy explains what data ${SITE.name} ("we") collects through the app and this website, why we collect it, and the rights you have over it. It covers our contact form and analytics collection in line with the GDPR and the California Consumer Privacy Act (CCPA).`}
      sections={sections}
    />
  );
}
