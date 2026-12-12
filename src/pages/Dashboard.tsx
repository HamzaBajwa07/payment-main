import { useState } from "react";
import { ChevronDown, Pencil, Printer, FileDown, ChevronRight, Check, X } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { getBalance, getAccountProfile } from "@/utils/adminStore";
import { generateBankStatement } from "@/utils/generateBankStatement";

const quickActions = ["Fund Transfer", "Bill Payment", "Card Management", "Bank Statement"];

const todayStr = () => new Date().toISOString().slice(0, 10);
const oneMonthAgoStr = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 10);
};

const Dashboard = () => {
  const [accountOpen, setAccountOpen] = useState(true);
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [stmtStart, setStmtStart] = useState(oneMonthAgoStr);
  const [stmtEnd, setStmtEnd] = useState(todayStr);
  const [stmtLoading, setStmtLoading] = useState(false);
  const balance = getBalance();
  const accountProfile = getAccountProfile();

  const handleDownloadStatement = async () => {
    setStmtLoading(true);
    await generateBankStatement(new Date(stmtStart), new Date(stmtEnd));
    setStmtLoading(false);
    setShowStatementModal(false);
  };

  return (
    <AppLayout>
      <div className="w-full">
        <div className="bg-[#f6f6f8] border border-[#c8c9cf] shadow-sm">
          <button
            onClick={() => setAccountOpen(!accountOpen)}
            className="w-full flex items-center justify-between px-4 h-12 bg-[#69236e] text-white"
          >
            <span className="font-semibold text-[14px] leading-none tracking-wide">Accounts</span>
            <ChevronDown size={22} />
          </button>

          {accountOpen && (
            <div className="px-4 py-3 bg-white">
              <div className="flex items-center text-[#5d5b63] border-b border-[#d8d8de] pb-5 gap-4">
                <div className="w-9 text-[#c6c5ca] flex justify-center shrink-0">
                  <Check size={18} strokeWidth={3} />
                </div>
                <div className="w-7 h-7 rounded-full bg-[#f4a177] text-white text-[15px] leading-none flex items-center justify-center shrink-0">
                  i
                </div>

                <div className="text-[15px] leading-none font-semibold min-w-0 truncate">{accountProfile.name}</div>
                <div className="text-[15px] leading-none shrink-0">{accountProfile.accountNumber}</div>
                <div className="text-[15px] leading-none shrink-0">CURRENT</div>
                <div className="text-[15px] leading-none shrink-0">Active</div>

                <div className="text-[20px] leading-none font-medium text-[#128244] whitespace-nowrap ml-auto">
                  Rs. {balance.toLocaleString()}.00
                </div>

                <button className="text-[#8e4f95] shrink-0" aria-label="Edit account">
                  <Pencil size={20} />
                </button>
              </div>

              <div className="flex justify-end gap-3 mt-4 mb-1">
                <button className="h-10 border border-[#8b4f8f] rounded-md overflow-hidden flex items-stretch">
                  <span className="w-10 bg-[#69236e] text-white flex items-center justify-center">
                    <Printer size={15} />
                  </span>
                  <span className="px-4 bg-white text-[#5d235f] text-[14px] leading-none font-medium flex items-center">
                    Print
                  </span>
                </button>

                <button className="h-10 border border-[#8b4f8f] rounded-md overflow-hidden flex items-stretch">
                  <span className="w-10 bg-[#69236e] text-white flex items-center justify-center">
                    <FileDown size={15} />
                  </span>
                  <span className="px-4 bg-white text-[#5d235f] text-[14px] leading-none font-medium flex items-center whitespace-nowrap">
                    Download in Excel
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-3">
          {quickActions.map((action) => (
            <button
              key={action}
              onClick={action === "Bank Statement" ? () => setShowStatementModal(true) : undefined}
              className="w-full h-12 bg-[#69236e] text-white px-4 flex items-center justify-between"
            >
              <span className="text-[16px] leading-none font-semibold tracking-wide">{action}</span>
              <ChevronRight size={24} />
            </button>
          ))}
        </div>

        <div className="h-[360px]" />
      </div>

      {/* Bank Statement Modal */}
      {showStatementModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl w-[440px] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-[#69236e] px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-white leading-none">Download Bank Statement</h2>
                <p className="text-[12px] text-[#dcc8e0] mt-1">Select the statement period</p>
              </div>
              <button onClick={() => setShowStatementModal(false)} className="text-white/70 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5">
              {/* Account Info Preview */}
              <div className="bg-[#f8f5fb] border border-[#e6dff0] rounded-md px-4 py-3 mb-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[12px] text-[#8e8b98]">Account Holder</span>
                  <span className="text-[13px] font-semibold text-[#3a3840]">{accountProfile.name.toUpperCase()}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[12px] text-[#8e8b98]">Account Number</span>
                  <span className="text-[13px] font-semibold text-[#3a3840]">{accountProfile.accountNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[12px] text-[#8e8b98]">Current Balance</span>
                  <span className="text-[13px] font-semibold text-[#128244]">Rs. {balance.toLocaleString()}.00</span>
                </div>
              </div>

              {/* Date Inputs */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#5d5b63] mb-1.5">From Date</label>
                  <input
                    type="date"
                    value={stmtStart}
                    max={stmtEnd}
                    onChange={(e) => setStmtStart(e.target.value)}
                    className="w-full h-11 border border-[#c0bec8] rounded px-3 text-[14px] text-[#3a3840] outline-none focus:border-[#69236e] focus:ring-1 focus:ring-[#69236e]/30"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#5d5b63] mb-1.5">To Date</label>
                  <input
                    type="date"
                    value={stmtEnd}
                    min={stmtStart}
                    max={todayStr()}
                    onChange={(e) => setStmtEnd(e.target.value)}
                    className="w-full h-11 border border-[#c0bec8] rounded px-3 text-[14px] text-[#3a3840] outline-none focus:border-[#69236e] focus:ring-1 focus:ring-[#69236e]/30"
                  />
                </div>
              </div>

              {/* Quick range shortcuts */}
              <div className="flex gap-2 mb-5 flex-wrap">
                {[
                  { label: "Last 7 days", days: 7 },
                  { label: "Last 30 days", days: 30 },
                  { label: "Last 3 months", days: 90 },
                ].map(({ label, days }) => (
                  <button
                    key={label}
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() - days);
                      setStmtStart(d.toISOString().slice(0, 10));
                      setStmtEnd(todayStr());
                    }}
                    className="text-[12px] px-3 py-1.5 rounded-full border border-[#d0cad8] text-[#69236e] font-medium hover:bg-[#69236e] hover:text-white transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowStatementModal(false)}
                  className="flex-1 h-11 rounded border border-[#c0bec8] text-[#5d5b63] text-[15px] font-medium hover:bg-[#f4f2f6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDownloadStatement}
                  disabled={stmtLoading || !stmtStart || !stmtEnd}
                  className="flex-1 h-11 rounded bg-[#69236e] text-white text-[15px] font-medium hover:bg-[#5e1f62] disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
                >
                  {stmtLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Generating...
                    </span>
                  ) : (
                    <>
                      <FileDown size={16} />
                      Download PDF
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default Dashboard;
