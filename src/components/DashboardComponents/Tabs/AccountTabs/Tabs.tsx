import { useState } from "react";
import GeneralWallets from "./TabContent/GeneralWallets";
import SmartWallets from "./TabContent/SmartWallets";
import { TAB_LIST } from "../../../../constants/Enums";

type TabsType = {
  onClose: (addressChanged?: boolean) => any;
};
const Tabs = ({ onClose }: TabsType) => {
  const [activeTab, setActiveTab] = useState<TAB_LIST>(TAB_LIST.SCW);

  const handleTabClick = (tab: any) => {
    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col items-center ">
      <div className="flex space-x-4 w-full justify-between px-6 text-md tracking-wide ">
        <div
          className={`cursor-pointer text-sm truncate px-2 py-2 ${
            activeTab === TAB_LIST.EOA
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.EOA)}
        >
          General Wallets
        </div>
        <div
          className={`cursor-pointer text-sm px-2 py-2 ${
            activeTab === TAB_LIST.SCW
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.SCW)}
        >
          Smart Wallets
        </div>
      </div>
      <div className="mt-4 w-full">
        {activeTab === TAB_LIST.EOA && <GeneralWallets />}
        {activeTab === TAB_LIST.SCW && <SmartWallets onClose={onClose} />}
      </div>
    </div>
  );
};

export default Tabs;
