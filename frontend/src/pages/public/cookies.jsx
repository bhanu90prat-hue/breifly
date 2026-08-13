import LegalPage from "./LegalPage.jsx";

const sections = [
  {
    heading: "1. What cookies are",
    level: "h2",
    body: [
      "Cookies are small text files stored by your browser. They let a website recognise you, remember your preferences, and understand how the site is used.",
    ],
  },
  {
    heading: "2. The cookies we use",
    level: "h2",
    body: ["We use two categories of cookies and similar technologies:"],
    items: [
      "Essential. Session storage used to keep you signed in and to remember your cookie choice. These are strictly necessary and cannot be switched off.",
      "Analytics. If you accept, Google Analytics sets cookies that let us count visits and see how features are used, so we can improve the product. They do not identify you personally.",
    ],
  },
  {
    heading: "3. Your choice",
    level: "h2",
    body: [
      "When you first visit, a banner asks whether you accept analytics cookies. You can accept or decline. Declining does not affect essential functionality. Your choice is remembered for 12 months.",
    ],
  },
  {
    heading: "4. Managing cookies",
    level: "h2",
    body: [
      "You can change or withdraw your consent at any time by clearing your browser storage for this site — analytics scripts are only loaded while you have accepted. You can also block or delete cookies in your browser settings, though essential functionality such as staying signed in may then not work.",
    ],
  },
  {
    heading: "5. Changes",
    level: "h2",
    body: [
      "We may update this policy when the technologies we use change. The current version is always available on this page.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      updated="August 13, 2026"
      intro="This policy explains the cookies Briefly uses, what they do, and how you control them. It sits alongside our Privacy Policy."
      sections={sections}
    />
  );
}
