import LegalPage from "./LegalPage.jsx";
import { SITE } from "../../config.js";

const sections = [
  {
    heading: "1. Acceptance of terms",
    level: "h2",
    body: [
      `By creating an account or using ${SITE.name}, you agree to these Terms of Service. If you are using the service on behalf of an organisation, you represent that you have authority to bind that organisation.`,
    ],
  },
  {
    heading: "2. The service",
    level: "h2",
    body: [
      "Briefly helps teams track action items from meetings. We may add, change or remove features over time, and may suspend the service for maintenance or security reasons.",
    ],
  },
  {
    heading: "3. Your account",
    level: "h2",
    body: [
      "You are responsible for keeping your password secret and for everything done with your account. You must provide accurate information and must not create an account for someone else without their permission.",
    ],
  },
  {
    heading: "4. Acceptable use",
    level: "h2",
    body: ["You agree not to misuse the service, including:"],
    items: [
      "Uploading unlawful, infringing or malicious content.",
      "Attempting to access another account, the underlying systems, or to interfere with the service.",
      "Scraping or mining the service without permission.",
      "Using the service to send spam or abuse anyone.",
    ],
  },
  {
    heading: "5. Content and IP",
    level: "h2",
    body: [
      "You keep all rights to the data you enter. You grant us a limited licence to process that data solely to provide the service. The software, branding and design of Briefly remain our property.",
    ],
  },
  {
    heading: "6. Termination",
    level: "h2",
    body: [
      "You can stop using the service at any time and ask us to delete your account. We may suspend or terminate access for violations of these terms, for illegal activity, or where continued service poses a risk.",
    ],
  },
  {
    heading: "7. Disclaimers",
    level: "h2",
    body: [
      "The service is provided \"as is\" and \"as available\", without warranties of any kind, express or implied. We do not warrant that the service will be uninterrupted, error-free or that results will be accurate or fit a particular purpose.",
    ],
  },
  {
    heading: "8. Limitation of liability",
    level: "h2",
    body: [
      "To the maximum extent permitted by law, our total liability arising from or relating to the service is limited to the greater of the amounts you paid in the last 12 months or $100. We are not liable for indirect, incidental or consequential damages.",
    ],
  },
  {
    heading: "9. Changes",
    level: "h2",
    body: [
      "We may revise these terms. Continued use after changes are posted constitutes acceptance. Material changes will be highlighted on this page.",
    ],
  },
  {
    heading: "10. Governing law",
    level: "h2",
    body: [
      "These terms are governed by the laws of India, without regard to conflict of law rules. Disputes are subject to the exclusive jurisdiction of the courts of India.",
    ],
  },
  {
    heading: "11. Contact",
    level: "h2",
    body: [`Questions about these terms: ${SITE.email}.`],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="August 13, 2026"
      intro={`These terms govern your access to and use of ${SITE.name}. By using the service you agree to them.`}
      sections={sections}
    />
  );
}
