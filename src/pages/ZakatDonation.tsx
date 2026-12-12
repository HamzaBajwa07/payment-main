import { useEffect, useRef, useState } from "react";
import { Search, Building2, ChevronDown, ChevronUp, ArrowLeft, Check, Download, Plus, UserRound } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { Organization } from "@/data/organizations";
import { generateReceipt } from "@/utils/generateReceipt";
import { getBalance, setBalance, getAccountProfile, getDonationOrgs, getZakatOrgs, addTransaction, getTransactions } from "@/utils/adminStore";
import meezanRoundLogo from "@/assets/meezan-logo.png";
import indusHospitalLogo from "@/assets/indus-hospital-logo.png";
import alamgirLogo from "@/assets/alamgir-welfare-trust-logo.png";
import afzalLogo from "@/assets/afzal.png";
import baitUSalamLogo from "@/assets/BAIT-US-SALAM.png";
import citizenLogo from "@/assets/citizen.png";
import saylaniLogo from "@/assets/SAYLANI.jpg";
import chhipaLogo from "@/assets/chippa.png";
import kiranLogo from "@/assets/kiran.png";
import irshadLogo from "@/assets/irshad.png";

type FlowStep = "list" | "form" | "confirm" | "success";
type DonationRow = {
  name: string;
  account: string;
  logo?: string;
  logoDataUrl?: string;
  bankName?: string;
};

const AlkhidmatLogo = () => (
  <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
    <rect width="64" height="64" fill="#ffffff" />
    <path d="M8 28L32 12l24 16v24H8z" fill="none" stroke="#1f4da8" strokeWidth="5" />
    <path d="M14 30l18-9 18 9" fill="none" stroke="#1f4da8" strokeWidth="4" />
    <path d="M40 20a9 9 0 11-8 14 12 12 0 108-14z" fill="#1f4da8" />
    <rect x="15" y="45" width="34" height="6" fill="#1f4da8" />
  </svg>
);

const donationRows: DonationRow[] = [
  { name: "ALKHIDMAT FOUNDATION", account: "02140100861151", logo: "alkhidmat" },
  { name: "THE INDUS HOSPITAL", account: "01090101141898", logo: "indus" },
  { name: "ALAMGIR WELFARE TRUST", account: "01140100207070", logo: "alamgir" },
  { name: "AFZAAL MEMORIAL THALASSEMIA FOUNDATION", account: "01330100140895", logo: "afzal" },
  { name: "BAIT-US-SALAM WELFARE TRUST", account: "01270102749031", logo: "baitusalam" },
  { name: "IRSHAD ALI WELFARE FOUNDATION", account: "16060113397164", logo: "irshadali" },
  { name: "THE CITIZEN FOUNDATION", account: "01090103548099", logo: "citizen" },
  { name: "SAYLANI WELFARE TRUST", account: "01200100405112", logo: "saylani" },
  { name: "CHHIPA WELFARE ASSOCIATION", account: "01480103970917", logo: "chhipa" },
  { name: "KIRAN FOUNDATION", account: "01540102112535", logo: "kiran" },
];

const renderOrgLogo = (logo?: string, logoDataUrl?: string) => {
  if (logoDataUrl) return <img src={logoDataUrl} alt="Organization logo" className="h-8 w-8 object-contain" />;
  if (logo === "alkhidmat") return <AlkhidmatLogo />;
  if (logo === "irshadali") return <img src={irshadLogo} alt="Irshad Ali Welfare Foundation" className="h-8 w-8 object-contain" />;
  if (logo === "indus") return <img src={indusHospitalLogo} alt="Indus Hospital" className="h-8 w-8 object-contain" />;
  if (logo === "alamgir") return <img src={alamgirLogo} alt="Alamgir Welfare Trust" className="h-8 w-8 object-contain" />;
  if (logo === "afzal") return <img src={afzalLogo} alt="Afzaal Memorial" className="h-8 w-8 object-contain" />;
  if (logo === "baitusalam") return <img src={baitUSalamLogo} alt="Bait-us-Salam" className="h-8 w-8 object-contain" />;
  if (logo === "citizen") return <img src={citizenLogo} alt="The Citizen Foundation" className="h-8 w-8 object-contain" />;
  if (logo === "saylani") return <img src={saylaniLogo} alt="Saylani Welfare Trust" className="h-8 w-8 object-contain" />;
  if (logo === "chhipa") return <img src={chhipaLogo} alt="Chhipa Welfare" className="h-8 w-8 object-contain" />;
  if (logo === "kiran") return <img src={kiranLogo} alt="Kiran Foundation" className="h-8 w-8 object-contain" />;
  return <Building2 size={22} className="text-[#6c6a74]" />;
};

const numberToWords = (num: number): string => {
  const underTwenty = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const thousands = ["", "Thousand", "Million", "Billion"];

  const chunkToWords = (n: number): string => {
    let words = "";
    if (n >= 100) {
      words += `${underTwenty[Math.floor(n / 100)]} Hundred `;
      n %= 100;
    }
    if (n >= 20) {
      words += `${tens[Math.floor(n / 10)]} `;
      n %= 10;
    }
    if (n > 0) words += `${underTwenty[n]} `;
    return words.trim();
  };

  if (!Number.isFinite(num) || num <= 0) return "";

  let n = Math.floor(num);
  let words = "";
  let chunkIndex = 0;

  while (n > 0) {
    const chunk = n % 1000;
    if (chunk) {
      const chunkWords = chunkToWords(chunk);
      words = `${chunkWords}${thousands[chunkIndex] ? ` ${thousands[chunkIndex]}` : ""}${words ? ` ${words}` : ""}`.trim();
    }
    n = Math.floor(n / 1000);
    chunkIndex += 1;
  }

  return words;
};

const formatSuccessDateTime = (date: Date) => `${date.toLocaleDateString("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
})} | ${date.toLocaleTimeString("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
})}`;

const maskAccountNumber = (account: string) => {
  const normalized = account.replace(/\D/g, "");
  if (normalized.length <= 8) return account;
  return `${normalized.slice(0, 4)}xxx${normalized.slice(-4)}`;
};

const ZakatDonation = () => {
  const [activeTab, setActiveTab] = useState<"zakat" | "donations">("donations");
  const [search, setSearch] = useState("");
  const [step, setStep] = useState<FlowStep>("list");
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("Others");
  const [purposeText, setPurposeText] = useState("");
  const [limitOpen, setLimitOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [selectedLogo, setSelectedLogo] = useState<string | undefined>(undefined);
  const [selectedLogoDataUrl, setSelectedLogoDataUrl] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentTimestamp, setPaymentTimestamp] = useState<string>("");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const loaderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const balance = getBalance();
  const accountProfile = getAccountProfile();
  const transactions = getTransactions();
  const amountNumber = Number.parseInt(amount || "0", 10);
  const amountInWords = amountNumber > 0 ? `${numberToWords(amountNumber)} Rupees Only` : "";

  useEffect(() => {
    return () => {
      if (loaderTimerRef.current) clearTimeout(loaderTimerRef.current);
    };
  }, []);

  const moveWithLoader = (next: () => void) => {
    if (loaderTimerRef.current) clearTimeout(loaderTimerRef.current);
    setIsLoading(true);
    loaderTimerRef.current = setTimeout(() => {
      next();
      setIsLoading(false);
      loaderTimerRef.current = null;
    }, 2000);
  };

  const customDonationRows: DonationRow[] = getDonationOrgs()
    .filter((org) => org.id.startsWith("custom-"))
    .map((org) => ({ name: org.name.toUpperCase(), account: org.accountNumber, logoDataUrl: org.logoDataUrl, bankName: org.bankName }));

  const customZakatRows: DonationRow[] = getZakatOrgs()
    .filter((org) => org.id.startsWith("custom-"))
    .map((org) => ({ name: org.name.toUpperCase(), account: org.accountNumber, logoDataUrl: org.logoDataUrl, bankName: org.bankName }));

  const handleSelect = (org: Organization, logo?: string, logoDataUrl?: string) => {
    moveWithLoader(() => {
      setSelectedOrg(org);
      setSelectedLogo(logo);
      setSelectedLogoDataUrl(logoDataUrl);
      setStep("form");
      setAmount("");
      setPurpose("Others");
      setPurposeText("");
    });
  };

  const handleBack = () => {
    if (step === "form") {
      moveWithLoader(() => {
        setStep("list");
        setSelectedOrg(null);
        setSelectedLogo(undefined);
        setSelectedLogoDataUrl(undefined);
      });
    } else if (step === "confirm") {
      moveWithLoader(() => setStep("form"));
    }
  };

  const handleOk = () => {
    moveWithLoader(() => {
      setStep("list");
      setSelectedOrg(null);
      setSelectedLogo(undefined);
      setSelectedLogoDataUrl(undefined);
      setAmount("");
      setPaymentTimestamp("");
      setPaymentReference("");
    });
  };

  if (isLoading) {
    const dots = Array.from({ length: 10 });

    return (
      <AppLayout>
        <div className="w-full border border-[#cfcfd5] bg-[#ececf0]">
          <div className="m-4 flex min-h-[620px] items-center justify-center border border-[#dedee3] bg-[#f6f6f8]">
            <div className="relative h-12 w-12 animate-spin [animation-duration:1.1s]">
              {dots.map((_, i) => (
                <span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-[7px] w-[7px] rounded-full bg-[#d88ad6]"
                  style={{
                    transform: `translate(-50%, -50%) rotate(${i * 36}deg) translateY(-20px)`,
                    opacity: 0.2 + i * 0.07,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // LIST VIEW
  if (step === "list") {
    const donationList: DonationRow[] = [...donationRows, ...customDonationRows];
    const zakatList: DonationRow[] = [
      ...donationRows.filter((r) => r.name.toLowerCase().includes("zakat") || r.name.toLowerCase().includes("foundation")),
      ...customZakatRows,
    ];

    const rows = (activeTab === "donations" ? donationList : zakatList)
      .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()) || r.account.includes(search));

    return (
      <AppLayout>
        <div className="w-full bg-[#ececf0] border border-[#cfcfd5]">
          <div className="bg-[#f6f6f8] border border-[#e2e2e7] m-4">
            <div className="flex items-end gap-7 px-5 pt-4 border-b border-[#dddddf]">
              <button
                onClick={() => setActiveTab("zakat")}
                className={`h-10 text-[15px] leading-none font-medium ${
                  activeTab === "zakat"
                    ? "text-[#5f4668] border-b-2 border-[#6a276f]"
                    : "text-[#6f6975]"
                }`}
              >
                Zakat
              </button>
              <button
                onClick={() => setActiveTab("donations")}
                className={`h-10 text-[15px] leading-none font-medium ${
                  activeTab === "donations"
                    ? "text-[#5f4668] border-b-2 border-[#6a276f]"
                    : "text-[#6f6975]"
                }`}
              >
                Donations
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#dddddf]">
              <div className="relative max-w-[730px]">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search (e.g. Account title,bank branch,bank name,account number and type)"
                  className="w-full h-10 pl-4 pr-10 border border-[#bfc0c7] rounded-sm bg-white text-[14px] text-[#595763] placeholder:text-[#878591] outline-none"
                />
                <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#232633]" />
              </div>
            </div>

            <div className="bg-white">
              {rows.map((row, index) => {
                const org: Organization = {
                  id: String(index + 1),
                  name: row.name,
                  type: activeTab === "donations" ? "Donation" : "Zakat",
                  accountNumber: row.account,
                  bankName: row.bankName || "Meezan Bank",
                };

                return (
                  <button
                    key={row.account}
                    onClick={() => handleSelect(org, row.logo, row.logoDataUrl)}
                    className="w-full h-[56px] px-5 flex items-center border-b border-[#dddddf] text-left hover:bg-[#f8f7fa] transition-colors"
                  >
                    <div className="w-[46%] flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 flex items-center justify-center shrink-0">
                        {renderOrgLogo(row.logo, row.logoDataUrl)}
                      </div>
                      <span className="text-[15px] leading-none text-[#4f4c57] font-semibold tracking-[0.3px] truncate">
                        {row.name}
                      </span>
                    </div>

                    <div className="w-[18%] text-[15px] leading-none text-[#4f4c57]">
                      {activeTab === "donations" ? "Donation" : "Zakat"}
                    </div>

                    <div className="w-[36%] flex items-center gap-2 text-[15px] leading-none text-[#4f4c57]">
                      <img src={meezanRoundLogo} alt="Meezan" className="h-9  rounded-full shrink-0" />
                      <span>{row.account}</span>
                    </div>
                  </button>
                );
              })}

              {rows.length === 0 && (
                <p className="py-8 text-center text-[14px] text-[#6f6975]">No organizations found.</p>
              )}
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // FORM VIEW
  if (step === "form" && selectedOrg) {
    return (
      <AppLayout>
        <div className="w-full bg-[#ececf0] border border-[#cfcfd5]">
          <div className="m-4 border border-[#dedee3] bg-[#f6f6f8] p-4">
            <h3 className="mb-2 text-[16px] font-semibold leading-none text-[#2f4f5d]">From Account</h3>
            <div className="mb-3 flex h-[62px] items-center rounded-sm border border-[#e1e1e6] bg-[#fbfbfc] px-4">
              <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f6a084] text-white">
                I
              </div>
              <p className="w-[34%] truncate text-[15px] leading-none text-[#5b5863]">{accountProfile.name}</p>
              <div className="ml-3 flex min-w-0 items-center gap-2 text-[15px] leading-none text-[#6c5676]">
                <UserRound size={22} className="shrink-0" />
                <span className="truncate">{accountProfile.accountNumber} CURRENT</span>
              </div>
              <button className="ml-auto h-9 rounded-full bg-[#6f2a77] px-7 text-[14px] font-semibold text-white hover:bg-[#5f2267]">
                Change Account
              </button>
            </div>

            <h3 className="mb-2 text-[16px] font-semibold leading-none text-[#2f4f5d]">To Account</h3>
            <div className="mb-3 flex h-[62px] items-center rounded-sm border border-[#e1e1e6] bg-[#fbfbfc] px-4">
              <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d5d5dc] bg-white">
                <div className="h-8 w-8">{renderOrgLogo(selectedLogo, selectedLogoDataUrl)}</div>
              </div>
              <p className="w-[34%] truncate text-[15px] leading-none text-[#5b5863]">{selectedOrg.name}</p>
              <div className="ml-3 flex min-w-0 items-center gap-2 text-[15px] leading-none text-[#6c5676]">
                <UserRound size={22} className="shrink-0" />
                <span className="truncate">{selectedOrg.accountNumber}</span>
              </div>
              <div className="ml-6 flex items-center gap-2 text-[15px] leading-none text-[#5e5a67]">
                <img src={meezanRoundLogo} alt="Meezan" className="h-8  rounded-full" />
                <span>Meezan Bank</span>
              </div>
            </div>

            <button
              onClick={() => setLimitOpen(!limitOpen)}
              className="mb-3 flex h-[56px] w-full items-center justify-between rounded-sm border border-[#dfdfe4] bg-[#fbfbfc] px-5 text-[14px] leading-none text-[#4d5962]"
            >
              <span className="text-[20px] ">Transaction Limit</span>
              {limitOpen ? <ChevronUp size={20} className="text-[#9a9aa3]" /> : <Plus size={20} className="text-[#9a9aa3]" />}
            </button>
            {limitOpen && (
              <div className="mb-3 border border-[#dfdfe4] bg-[#fbfbfc] px-5 py-3 text-[14px] text-[#6c6973]">
                <div className="mb-1 flex justify-between">
                  <span>Daily Limit:</span>
                  <span className="text-[#4f4c57]">Rs. 500,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span>Remaining:</span>
                  <span className="text-[#4f4c57]">Rs. 500,000.00</span>
                </div>
              </div>
            )}

            <div className="mb-3 border border-[#e2e2e7] bg-[#f9f9fb] p-4">
              <p className="mb-2 text-[14px] font-semibold leading-none text-[#23824f]">
                Available balance PKR. {balance.toLocaleString()}.00
              </p>

              <div className="mb-3 flex h-12 w-full items-center overflow-hidden rounded-sm border border-[#bebfc6] bg-white">
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
                  placeholder="Amount in PKR"
                  className="h-full w-[36%]  border-[#d0d0d7] px-5 text-[16px] leading-none text-[#141826] placeholder:text-[#9694a0] outline-none"
                />
                <div className="min-w-0 flex-1 px-5 text-right text-[14px] text-[#273a84] truncate">
                  {amountInWords}
                </div>
              </div>

              <label className="mb-2 block text-[13px] text-[#5f5b67]">Purpose of payment</label>
              <div className="relative mb-3">
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="h-12 w-full appearance-none rounded-sm border border-[#bebfc6] bg-white px-4 pr-10 text-[17px] font-semibold text-[#34313a] outline-none"
                >
                  <option>Others</option>
                  <option>Donation</option>
                  <option>Zakat</option>
                  <option>Sadqa</option>
                </select>
                <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8d8c95]" />
              </div>

              <input
                type="text"
                value={purposeText}
                onChange={(e) => setPurposeText(e.target.value)}
                placeholder="Write purpose of payment (Optional)"
                className="h-12 w-full rounded-sm border border-[#bebfc6] bg-white px-5 text-[17px] text-[#4f4c57] placeholder:text-[#9694a0] outline-none"
              />
            </div>

            <button
              onClick={() => setRecentOpen(!recentOpen)}
              className="mb-5 flex h-[56px] w-full items-center justify-between rounded-sm border border-[#dfdfe4] bg-[#fbfbfc] px-5 text-[14px] leading-none text-[#4d5962]"
            >
              <span>Recent Transactions</span>
              {recentOpen ? <ChevronUp size={20} className="text-[#9a9aa3]" /> : <Plus size={20} className="text-[#9a9aa3]" />}
            </button>
            {recentOpen && (
              <div className="mb-5 border border-[#dfdfe4] bg-[#fbfbfc] px-5 py-3 text-[14px] text-[#6c6973]">
                {transactions.length === 0 ? (
                  <p>No recent transactions.</p>
                ) : (
                  <div>
                    {transactions.slice(0, 10).map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between py-2 border-b border-[#ebebef] last:border-0">
                        <div>
                          <p className="text-[13px] font-semibold text-[#4f4c57]">{tx.recipient}</p>
                          <p className="text-[12px] text-[#8e8b95] mt-0.5">
                            {new Date(tx.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} &bull; {tx.purpose}
                          </p>
                        </div>
                        <span className="text-[15px] font-semibold text-[#e84d3d] ml-4 whitespace-nowrap">
                          - Rs. {tx.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-4">
              <button
                onClick={handleBack}
                className="h-10 w-[146px] rounded bg-[#c98ed4] text-[17px] font-medium text-white hover:bg-[#bb7fc6]"
              >
                Back
              </button>
              <button
                onClick={() => amount && moveWithLoader(() => setStep("confirm"))}
                disabled={!amount}
                className="h-10 w-[146px] rounded bg-[#69236e] text-[17px] font-medium text-white hover:bg-[#5e1f62] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // CONFIRMATION
  if (step === "confirm" && selectedOrg) {
    return (
      <AppLayout>
        <div className="w-full border border-[#cfcfd5] bg-[#ececf0]">
          <div className="m-4 flex min-h-[620px] flex-col border border-[#dedee3] bg-[#f6f6f8] p-6">
            <div className="flex flex-1 items-center justify-center">
              <div className="w-[510px] border border-dashed border-[#e7e7eb] bg-white px-10 py-8 text-center">
                <div className="relative mx-auto mb-6 h-24 w-24 text-[#c9c8cf]">
                  <UserRound size={90} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 stroke-[1.2]" />
                  <Search size={34} className="absolute -bottom-1 -right-1 text-[#c86cc6]" />
                </div>

                <p className="mb-2 text-[26px] leading-none text-[#75727d]">Do you want to transfer</p>
                <p className="mb-5 text-[22px] font-semibold text-[#6a2f73]">PKR.{amount || "0"}</p>

                <p className="mb-2 text-[15px] text-[#7b7883]">To</p>
                <p className="mb-2 text-[20px] font-semibold leading-none text-[#25222b]">{selectedOrg.name}</p>
                <p className="mb-2 text-[16px] text-[#8f8c96]">A/C: {selectedOrg.accountNumber}</p>
                <p className="mb-2 text-[16px] text-[#8f8c96]">{selectedOrg.name}</p>

                <div className="mx-auto mt-3 flex items-center justify-center gap-2 text-[16px] text-[#7a7781]">
                  <img src={meezanRoundLogo} alt="Meezan" className="h-9  rounded-full" />
                  <span>Meezan Bank</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-4">
              <button
                onClick={handleBack}
                className="h-10 w-[146px] rounded bg-[#c98ed4] text-[17px] font-medium text-white hover:bg-[#bb7fc6]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const now = new Date();
                  setPaymentTimestamp(now.toISOString());
                  setPaymentReference(Math.floor(100000 + Math.random() * 900000).toString());
                  setBalance(getBalance() - amountNumber);
                  addTransaction({
                    date: now.toISOString(),
                    amount: amountNumber,
                    recipient: selectedOrg.name,
                    recipientAccount: selectedOrg.accountNumber,
                    purpose: purpose === "Others" ? "Donation" : purpose,
                  });
                  moveWithLoader(() => setStep("success"));
                }}
                className="h-10 w-[146px] rounded bg-[#69236e] text-[17px] font-medium text-white hover:bg-[#5e1f62]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // SUCCESS
  if (step === "success" && selectedOrg) {
    const paymentDate = paymentTimestamp ? new Date(paymentTimestamp) : new Date();
    const senderMaskedAccount = maskAccountNumber(accountProfile.accountNumber);
    const recipientMaskedAccount = maskAccountNumber(selectedOrg.accountNumber);

    return (
      <AppLayout>
        <div className="w-full border border-[#cfcfd5] bg-[#ececf0]">
          <div className="m-4 min-h-[620px] border border-[#dedee3] bg-[#f6f6f8] p-6">
            <div className="mx-auto max-w-[540px] pt-8">
              <div className="relative min-h-[760px] rounded-[22px] bg-white px-7 pb-10 pt-14 shadow-[0_8px_30px_rgba(73,73,73,0.08)]">
                <div className="absolute left-1/2 top-0 flex h-[104px] w-[104px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#27c045] shadow-[0_10px_24px_rgba(39,192,69,0.28)]">
                  <Check size={54} strokeWidth={4.5} className="text-white" />
                </div>

                <h2 className="mb-6 text-center text-[30px] font-semibold leading-none text-[#1fbd61]">
                  Transaction Successful
                </h2>

                <div className="relative mb-7 overflow-hidden rounded-[18px] bg-[#f7f7f8] px-6 py-7 text-center">
                  <div className="absolute inset-0 opacity-[0.12]">
                    <div className="-rotate-[18deg] text-[22px] font-semibold tracking-wide text-[#8f8f97]">
                      <div className="translate-x-[-10%] translate-y-[18px] whitespace-nowrap">Meezan Bank Meezan Bank Meezan Bank Meezan Bank</div>
                      <div className="translate-x-[6%] translate-y-[38px] whitespace-nowrap">Meezan Bank Meezan Bank Meezan Bank Meezan Bank</div>
                      <div className="translate-x-[-8%] translate-y-[58px] whitespace-nowrap">Meezan Bank Meezan Bank Meezan Bank Meezan Bank</div>
                    </div>
                  </div>
                  <div className="relative text-[42px] font-semibold leading-none text-[#1fbd61]">PKR {Number(amount || 0).toLocaleString()}</div>
                </div>

                <div className="mb-3 text-center text-[22px] font-medium text-[#4c4c54]">
                  {formatSuccessDateTime(paymentDate)}
                </div>
                <div className="mb-9 text-center text-[22px] text-[#5d5d65]">
                  Reference Number: <span className="font-semibold">{paymentReference}</span>
                </div>

                <div className="mb-8 border-t border-dashed border-[#a9a9b1]" />

                <div className="space-y-10">
                  <div className="flex items-center gap-5">
                    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white">
                      <img src={meezanRoundLogo} alt="Meezan Bank" className="h-[72px] w-[72px] object-contain" />
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[20px] text-[#8c8c93]">From Account:</p>
                      <p className="text-[22px] font-semibold uppercase leading-[1.25] text-[#4b4b53]">{accountProfile.name}</p>
                      <p className="text-[20px] leading-none text-[#7b7b83]">{senderMaskedAccount}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[16px] bg-white">
                      <div className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-[16px] bg-white">
                        {renderOrgLogo(selectedLogo, selectedLogoDataUrl)}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[20px] text-[#8c8c93]">To Account:</p>
                      <p className="text-[22px] font-semibold uppercase leading-[1.25] text-[#4b4b53]">{selectedOrg.name}</p>
                      <p className="text-[20px] leading-none text-[#7b7b83]">{recipientMaskedAccount}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-2">
              <button
                onClick={() => generateReceipt({
                  senderName: accountProfile.name.toUpperCase(),
                  senderAccount: accountProfile.accountNumber,
                  recipientName: selectedOrg.name,
                  recipientAccount: selectedOrg.accountNumber.replace(/-/g, ""),
                  amount: Number(amount),
                  purpose: purpose === "Others" ? "Donations" : purpose,
                  type: activeTab === "donations" ? "Donation" : "Zakat",
                  referenceNumber: paymentReference,
                  transactionDate: paymentTimestamp,
                })}
                className="h-10 min-w-[255px] rounded border border-[#7d3f86] bg-[#7d3f86] px-6 text-[16px] font-medium text-white hover:bg-[#703879]"
              >
                <span className="inline-flex items-center gap-2">
                  <Download size={16} /> Download E-Receipt
                </span>
              </button>
              <button
                onClick={handleOk}
                className="h-10 min-w-[200px] rounded bg-[#69236e] px-6 text-[17px] font-medium text-white hover:bg-[#5e1f62]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return null;
};

export default ZakatDonation;
