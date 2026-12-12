import { useState, type ChangeEvent } from "react";
import { Trash2, Plus, DollarSign, Building2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Organization } from "@/data/organizations";
import {
  getBalance, setBalance,
  getDonationOrgs, getZakatOrgs,
  addOrganization, removeOrganization,
  getAccountProfile, setAccountProfile,
} from "@/utils/adminStore";

const AdminPanel = () => {
  const navigate = useNavigate();
  const [balance, setBalanceState] = useState(getBalance());
  const [balanceInput, setBalanceInput] = useState(String(balance));
  const [accountProfile, setAccountProfileState] = useState(getAccountProfile());
  const [accountNameInput, setAccountNameInput] = useState(accountProfile.name);
  const [accountNumberInput, setAccountNumberInput] = useState(accountProfile.accountNumber);
  const [donationOrgs, setDonationOrgsState] = useState<Organization[]>(getDonationOrgs());
  const [zakatOrgs, setZakatOrgsState] = useState<Organization[]>(getZakatOrgs());
  const [activeTab, setActiveTab] = useState<"balance" | "donations" | "zakat">("balance");

  // New org form
  const [newName, setNewName] = useState("");
  const [newAccount, setNewAccount] = useState("");
  const [newBank, setNewBank] = useState("Meezan Bank");
  const [newLogoDataUrl, setNewLogoDataUrl] = useState("");

  const handleSaveBalance = () => {
    const val = Number(balanceInput);
    if (!isNaN(val) && val >= 0) {
      setBalance(val);
      setBalanceState(val);
    }
  };

  const handleSaveAccountProfile = () => {
    const name = accountNameInput.trim();
    const accountNumber = accountNumberInput.trim();
    if (!name || !accountNumber) return;

    const profile = { name, accountNumber };
    setAccountProfile(profile);
    setAccountProfileState(profile);
  };

  const handleAddOrg = (type: "Donation" | "Zakat") => {
    if (!newName.trim() || !newAccount.trim()) return;
    addOrganization({
      name: newName,
      type,
      accountNumber: newAccount,
      bankName: newBank,
      logoDataUrl: newLogoDataUrl || undefined,
    }, type);
    if (type === "Donation") setDonationOrgsState(getDonationOrgs());
    else setZakatOrgsState(getZakatOrgs());
    setNewName("");
    setNewAccount("");
    setNewBank("Meezan Bank");
    setNewLogoDataUrl("");
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setNewLogoDataUrl("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setNewLogoDataUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleRemove = (id: string, type: "Donation" | "Zakat") => {
    removeOrganization(id, type);
    if (type === "Donation") setDonationOrgsState(getDonationOrgs());
    else setZakatOrgsState(getZakatOrgs());
  };

  const renderOrgList = (orgs: Organization[], type: "Donation" | "Zakat") => (
    <div>
      {/* Add form */}
      <div className="bg-card rounded-lg border border-border p-4 mb-4">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Plus size={16} /> Add New {type} Organization
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Organization Name"
            className="px-3 py-2 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            value={newAccount}
            onChange={(e) => setNewAccount(e.target.value)}
            placeholder="Account Number"
            className="px-3 py-2 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            value={newBank}
            onChange={(e) => setNewBank(e.target.value)}
            placeholder="Bank Name"
            className="px-3 py-2 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="mb-3 flex items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
          />
          {newLogoDataUrl && (
            <img src={newLogoDataUrl} alt="Logo preview" className="h-9 w-9 rounded border border-border object-contain bg-white" />
          )}
        </div>
        <button
          onClick={() => handleAddOrg(type)}
          disabled={!newName.trim() || !newAccount.trim()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Organization
        </button>
      </div>

      {/* List */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {orgs.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No organizations added.</p>
        )}
        {orgs.map((org, i) => (
          <div
            key={org.id}
            className={`flex items-center gap-3 px-4 py-3 ${i !== orgs.length - 1 ? "border-b border-border" : ""}`}
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {org.logoDataUrl ? (
                <img src={org.logoDataUrl} alt={`${org.name} logo`} className="h-8 w-8 object-contain bg-white" />
              ) : (
                <Building2 size={16} className="text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{org.name}</p>
              <p className="text-xs text-muted-foreground">{org.accountNumber} • {org.bankName}</p>
            </div>
            <button
              onClick={() => handleRemove(org.id, type)}
              className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate("/")} className="hover:opacity-80 transition-opacity">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold">Admin Panel</h1>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex border-b border-border mb-6">
          {(["balance", "donations", "zakat"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 text-sm font-medium transition-colors capitalize ${
                activeTab === tab
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "balance" ? "Account Balance" : tab === "donations" ? "Donation Orgs" : "Zakat Orgs"}
            </button>
          ))}
        </div>

        {/* Balance Tab */}
        {activeTab === "balance" && (
          <div className="space-y-4">
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <DollarSign size={16} /> Account Balance
              </h3>
              <p className="text-xs text-muted-foreground mb-2">
                Current balance displayed on Dashboard & Zakat/Donation pages
              </p>
              <p className="text-lg font-bold text-[hsl(var(--accent))] mb-4">
                Rs. {balance.toLocaleString()}.00
              </p>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground block mb-1">New Balance (PKR)</label>
                  <input
                    type="text"
                    value={balanceInput}
                    onChange={(e) => setBalanceInput(e.target.value.replace(/[^0-9]/g, ""))}
                    className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <button
                  onClick={handleSaveBalance}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">Account Profile</h3>
              <p className="text-xs text-muted-foreground mb-4">
                These values are used in greeting, dashboard account card and transfer receipt sender details.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Account Holder Name</label>
                  <input
                    value={accountNameInput}
                    onChange={(e) => setAccountNameInput(e.target.value)}
                    className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Account Number</label>
                  <input
                    value={accountNumberInput}
                    onChange={(e) => setAccountNumberInput(e.target.value)}
                    className="w-full px-3 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Current: {accountProfile.name} • {accountProfile.accountNumber}
              </p>
              <button
                onClick={handleSaveAccountProfile}
                disabled={!accountNameInput.trim() || !accountNumberInput.trim()}
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Profile
              </button>
            </div>
          </div>
        )}

        {/* Donations Tab */}
        {activeTab === "donations" && renderOrgList(donationOrgs, "Donation")}

        {/* Zakat Tab */}
        {activeTab === "zakat" && renderOrgList(zakatOrgs, "Zakat")}
      </div>
    </div>
  );
};

export default AdminPanel;
