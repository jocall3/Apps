export const PERMISSION_CHOICES = [
  {
    value: "manage",
    label: "Manage, Review and Edit",
  },
  {
    value: "readwrite",
    label: "Review and Edit",
  },
  {
    value: "full_read",
    label: "Full View Only",
  },
  {
    value: "partial_read",
    label: "Partial View Only",
  },
  {
    value: "read",
    label: "View Only",
  },
];

export const ROLES: Record<string, string> = {
  organization: "Organization",
  developer: "Developer",
  counterparties: "Counterparties",
  accounts: "Accounts",
  ledgers: "Ledgers",
  external_accounts: "External Accounts",
  compliance: "Compliance",
  partner_search: "Partner Search",
};
