import { Organization } from "@/data/organizations";
import { organizations as defaultOrgs, zakatOrganizations as defaultZakatOrgs } from "@/data/organizations";

const BALANCE_KEY = "admin_balance";
const ORGS_KEY = "admin_organizations";
const ZAKAT_ORGS_KEY = "admin_zakat_organizations";
const ACCOUNT_PROFILE_KEY = "admin_account_profile";

export interface AccountProfile {
  name: string;
  accountNumber: string;
}

const DEFAULT_ACCOUNT_PROFILE: AccountProfile = {
  name: "Iftikhar Alam Khan",
  accountNumber: "02930104437419",
};

export const getBalance = (): number => {
  const stored = localStorage.getItem(BALANCE_KEY);
  return stored ? Number(stored) : 237920959;
};

export const setBalance = (balance: number) => {
  localStorage.setItem(BALANCE_KEY, String(balance));
};

export const getAccountProfile = (): AccountProfile => {
  const stored = localStorage.getItem(ACCOUNT_PROFILE_KEY);
  if (!stored) return DEFAULT_ACCOUNT_PROFILE;

  try {
    const parsed = JSON.parse(stored) as Partial<AccountProfile>;
    return {
      name: parsed.name || DEFAULT_ACCOUNT_PROFILE.name,
      accountNumber: parsed.accountNumber || DEFAULT_ACCOUNT_PROFILE.accountNumber,
    };
  } catch {
    return DEFAULT_ACCOUNT_PROFILE;
  }
};

export const setAccountProfile = (profile: AccountProfile) => {
  localStorage.setItem(ACCOUNT_PROFILE_KEY, JSON.stringify(profile));
};

export const getDonationOrgs = (): Organization[] => {
  const stored = localStorage.getItem(ORGS_KEY);
  return stored ? JSON.parse(stored) : defaultOrgs;
};

export const setDonationOrgs = (orgs: Organization[]) => {
  localStorage.setItem(ORGS_KEY, JSON.stringify(orgs));
};

export const getZakatOrgs = (): Organization[] => {
  const stored = localStorage.getItem(ZAKAT_ORGS_KEY);
  return stored ? JSON.parse(stored) : defaultZakatOrgs;
};

export const setZakatOrgs = (orgs: Organization[]) => {
  localStorage.setItem(ZAKAT_ORGS_KEY, JSON.stringify(orgs));
};

export const addOrganization = (org: Omit<Organization, "id">, type: "Donation" | "Zakat") => {
  const newOrg: Organization = { ...org, id: `custom-${Date.now()}` };
  if (type === "Donation") {
    const orgs = getDonationOrgs();
    setDonationOrgs([...orgs, newOrg]);
  } else {
    const orgs = getZakatOrgs();
    setZakatOrgs([...orgs, newOrg]);
  }
  return newOrg;
};

export const removeOrganization = (id: string, type: "Donation" | "Zakat") => {
  if (type === "Donation") {
    setDonationOrgs(getDonationOrgs().filter(o => o.id !== id));
  } else {
    setZakatOrgs(getZakatOrgs().filter(o => o.id !== id));
  }
};

const TRANSACTIONS_KEY = "admin_transactions";

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  recipient: string;
  recipientAccount: string;
  purpose: string;
}

export const getTransactions = (): Transaction[] => {
  const stored = localStorage.getItem(TRANSACTIONS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const addTransaction = (tx: Omit<Transaction, "id">) => {
  const transactions = getTransactions();
  const newTx: Transaction = { ...tx, id: `tx-${Date.now()}` };
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([newTx, ...transactions]));
};
