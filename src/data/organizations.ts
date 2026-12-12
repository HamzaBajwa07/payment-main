export interface Organization {
  id: string;
  name: string;
  type: "Donation" | "Zakat";
  accountNumber: string;
  bankName: string;
  logoDataUrl?: string;
}

export const organizations: Organization[] = [
  { id: "1", name: "Alkhidmat Foundation Pakistan", type: "Donation", accountNumber: "0102-0109876543", bankName: "Meezan Bank" },
  { id: "2", name: "The Indus Hospital", type: "Donation", accountNumber: "0228-0108765432", bankName: "Meezan Bank" },
  { id: "3", name: "Saylani Welfare International Trust", type: "Donation", accountNumber: "0102-0109812345", bankName: "Meezan Bank" },
  { id: "4", name: "Edhi Foundation", type: "Donation", accountNumber: "0335-0107654321", bankName: "Meezan Bank" },
  { id: "5", name: "Shaukat Khanum Memorial Trust", type: "Donation", accountNumber: "0228-0106543210", bankName: "Meezan Bank" },
  { id: "6", name: "Aga Khan Foundation", type: "Donation", accountNumber: "0102-0105432109", bankName: "Meezan Bank" },
  { id: "7", name: "Pakistan Red Crescent Society", type: "Donation", accountNumber: "0335-0104321098", bankName: "Meezan Bank" },
  { id: "8", name: "JDC Foundation Pakistan", type: "Donation", accountNumber: "0228-0103210987", bankName: "Meezan Bank" },
  { id: "9", name: "Chippa Foundation", type: "Donation", accountNumber: "0102-0102109876", bankName: "Meezan Bank" },
  { id: "10", name: "Dar-ul-Sukun", type: "Donation", accountNumber: "0335-0101098765", bankName: "Meezan Bank" },
  { id: "11", name: "SOS Children's Villages Pakistan", type: "Donation", accountNumber: "0228-0100987654", bankName: "Meezan Bank" },
  { id: "12", name: "Transparent Hands", type: "Donation", accountNumber: "0102-0100876543", bankName: "Meezan Bank" },
  { id: "13", name: "Al-Mustafa Welfare Society", type: "Donation", accountNumber: "0335-0100765432", bankName: "Meezan Bank" },
  { id: "14", name: "Bait-ul-Mal", type: "Donation", accountNumber: "0228-0100654321", bankName: "Meezan Bank" },
  { id: "15", name: "Pakistan Baitul Mal", type: "Donation", accountNumber: "0102-0100543210", bankName: "Meezan Bank" },
  { id: "16", name: "Islamic Relief Pakistan", type: "Donation", accountNumber: "0335-0100432109", bankName: "Meezan Bank" },
  { id: "17", name: "Alamgir Welfare Trust", type: "Donation", accountNumber: "0228-0100321098", bankName: "Meezan Bank" },
  { id: "18", name: "Fatimid Foundation", type: "Donation", accountNumber: "0102-0100210987", bankName: "Meezan Bank" },
  { id: "19", name: "LRBT (Layton Rahmatulla Benevolent Trust)", type: "Donation", accountNumber: "0335-0100109876", bankName: "Meezan Bank" },
  { id: "20", name: "Pakistan Sweet Home", type: "Donation", accountNumber: "0228-0100098765", bankName: "Meezan Bank" },
];

export const zakatOrganizations: Organization[] = [
  { id: "z1", name: "National Zakat Foundation", type: "Zakat", accountNumber: "0102-0200876543", bankName: "Meezan Bank" },
  { id: "z2", name: "Meezan Bank Zakat Fund", type: "Zakat", accountNumber: "0228-0200765432", bankName: "Meezan Bank" },
  { id: "z3", name: "Alkhidmat Zakat Collection", type: "Zakat", accountNumber: "0335-0200654321", bankName: "Meezan Bank" },
  { id: "z4", name: "Saylani Zakat Program", type: "Zakat", accountNumber: "0102-0200543210", bankName: "Meezan Bank" },
  { id: "z5", name: "Islamic Relief Zakat Fund", type: "Zakat", accountNumber: "0228-0200432109", bankName: "Meezan Bank" },
];
