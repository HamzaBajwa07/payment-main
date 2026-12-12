import { ReactNode } from "react";
import Header from "./Header";
import LeftSidebar from "./LeftSidebar";
import RightSidebar from "./RightSidebar";

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#d8d8df]">
      <Header />
      <div className="flex flex-1 min-h-0">
        <LeftSidebar />
        <main className="flex-1 p-3 overflow-y-auto">
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
};

export default AppLayout;
