import { useState } from "react";
import TokenForAssetSelection from "./TabContent/TokenForAssetSelection";
import NftsForAssetSelection from "./TabContent/NftsForAssetSelection";

type params = {
  uid: string;
  onClose: () => any;
};

const SelectAssets = ({ uid, onClose }: params) => {
  const [activeTab, setActiveTab] = useState("token");

  const handleTabClick = (tab: any) => {
    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col items-center ">
      <div className="flex space-x-4 w-full justify-between items-center px-8 gap-6 text-base tracking-wide ">
        <div
          className={`cursor-pointer text-[18px] truncate px-4 py-2 w-full text-center ${
            activeTab === "token"
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick("token")}
        >
          Tokens
        </div>
        <div
          className={`cursor-pointer text-[18px] px-4 py-2 w-full text-center ${
            activeTab === "nfts"
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick("nfts")}
        >
          Nfts
        </div>
      </div>
      <div className="mt-4 w-full">
        {activeTab === "token" && (
          <TokenForAssetSelection onClose={onClose} uid={uid} />
        )}
        {activeTab === "nfts" && (
          <NftsForAssetSelection onClose={onClose} uid={uid} />
        )}
      </div>
    </div>
  );
};

export default SelectAssets;
