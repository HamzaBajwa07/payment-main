import { Power, Settings } from "lucide-react";
import meezanLogo from "@/assets/Meezan-Bank-Logo.png";
import { getAccountProfile } from "@/utils/adminStore";

const PakistanFlag = () => (
  <svg viewBox="0 0 64 40" className="h-[14px] w-[22px]" aria-hidden="true">
    <rect width="64" height="40" fill="#01411C" />
    <rect width="16" height="40" fill="#FFFFFF" />
    <circle cx="39" cy="20" r="10" fill="#FFFFFF" />
    <circle cx="42" cy="20" r="8" fill="#01411C" />
    <path d="M48 12.8l1.7 3.6 3.9.3-3 2.6.9 3.8-3.5-2-3.4 2 .8-3.8-2.9-2.6 3.9-.3z" fill="#FFFFFF" />
  </svg>
);

const Header = () => {
  const { name } = getAccountProfile();

  return (
    <header className="h-[86px] bg-[#f7f7f9] border-b-4 border-[#7f2f86] flex items-center justify-between px-4">
      <div className="flex items-center gap-6 min-w-0">
        <img src={meezanLogo} alt="Meezan Bank" className="h-[66px] w-auto" />
        <span className="text-[15px] leading-none text-[#5b2e5e] font-semibold hidden lg:block">
          Assalam-O-Alaikum - {name}
        </span>
      </div>
      <div className="flex items-center gap-4 pl-3">
        <button className="h-9 w-9 rounded-full border border-[#c4c4cb] bg-white text-[#767681] flex items-center justify-center">
          <Settings size={18} />
        </button>
        <button className="h-7 w-9 rounded-sm bg-white flex items-center justify-center border border-[#c4c4cb]" aria-label="Pakistan flag">
          <PakistanFlag />
        </button>
        <button className="h-9 w-9 rounded-full border border-[#cfb9b9] bg-white text-[#d5443f] flex items-center justify-center">
          <Power size={20} />
        </button>
      </div>
    </header>
  );
};

export default Header;
