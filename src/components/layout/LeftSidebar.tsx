import { useLocation, useNavigate } from "react-router-dom";

const menuItems = [
  { label: "Dashboard", path: "/" },
  { label: "Bank Statement", path: "#" },
  { label: "Debit Cards", path: "#" },
  { label: "Fund Transfer", path: "#" },
  { label: "Raast Payment", path: "#", badge: "New" },
  { label: "Bills And Topup", path: "#" },
  { label: "Zakat/Donation", path: "/zakat-donation" },
  { label: "Mutual Funds", path: "#" },
  { label: "Pay Order", path: "#" },
  { label: "Cheque Management", path: "#" },
  { label: "Transaction Receipts", path: "#" },
  { label: "Settings", path: "#" },
  { label: "Tax Certificate", path: "#" },
  { label: "Complaints", path: "#" },
  { label: "Customer Information Update", path: "#" },
];

const LeftSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="w-[225px] min-h-full bg-[#f8f8fa] border-r border-[#d3d4da] flex-shrink-0 overflow-y-auto">
      <nav className="py-1">
        {menuItems.map((item) => {
          const isActive = item.path !== "#" && location.pathname === item.path;
          const isClickable = item.path !== "#";
          return (
            <button
              key={item.label}
              onClick={() => item.path !== "#" && navigate(item.path)}
              className={`w-full flex items-center gap-2 px-5 py-[12px] text-[15px] leading-none text-left border-b border-[#dddddf] transition-colors ${
                isActive
                  ? "bg-white font-semibold text-[#56415e]"
                  : "text-[#614a68]"
              } ${isClickable ? "cursor-pointer" : "cursor-default"} hover:bg-[#69236e] hover:text-white`}
            >
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="text-[13px] leading-none bg-[#e84d3d] text-white px-2 py-[3px] rounded-md font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.28)]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default LeftSidebar;
