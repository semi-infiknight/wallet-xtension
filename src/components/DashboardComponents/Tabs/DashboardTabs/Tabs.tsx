import { useState } from "react";
import Nfts from "../DashboardTabs/TabContent/Nfts";
import Activity from "../DashboardTabs/TabContent/Activity";
import Tokens from "../DashboardTabs/TabContent/Tokens";
import { TAB_LIST } from "../../../../constants/Enums";

const Tabs = () => {
  const [activeTab, setActiveTab] = useState(TAB_LIST.TOKEN);

  const handleTabClick = (tab: any) => {
    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col items-center ">
      <div className="flex space-x-4 w-full justify-between px-6 text-base tracking-wide ">
        <div
          className={`cursor-pointer px-4 py-2 ${
            activeTab === TAB_LIST.TOKEN
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.TOKEN)}
        >
          Tokens
        </div>
        <div
          className={`cursor-pointer px-4 py-2 ${
            activeTab === TAB_LIST.NFT
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.NFT)}
        >
          NFTs
        </div>
        <div
          className={`cursor-pointer px-4 py-2 ${
            activeTab === TAB_LIST.ACTIVITY
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.ACTIVITY)}
        >
          Activity
        </div>
      </div>
      <div className="mt-4 w-full">
        {activeTab === TAB_LIST.TOKEN && <Tokens />}
        {activeTab === TAB_LIST.NFT && <Nfts />}
        {activeTab === TAB_LIST.ACTIVITY && <Activity />}
      </div>
    </div>
  );
};

export default Tabs;
