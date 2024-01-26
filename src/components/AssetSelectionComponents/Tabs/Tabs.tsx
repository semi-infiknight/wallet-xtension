import { useState } from "react";
import TokenForAssetSelection from "./TabContent/TokenForAssetSelection";
import NftsForAssetSelection from "./TabContent/NftsForAssetSelection";
import { TAB_LIST } from "../../../constants/Enums";

type params = {
  uid: string;
  onClose: () => any;
};

const SelectAssets = ({ uid, onClose }: params) => {
  const [activeTab, setActiveTab] = useState(TAB_LIST.TOKEN);

  const handleTabClick = (tab: any) => {
    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col items-center ">
      <div className="flex space-x-4 w-full justify-between items-center px-8 gap-6 text-base tracking-wide ">
        <div
          className={`cursor-pointer text-[18px] truncate px-4 py-2 w-full text-center ${
            activeTab === TAB_LIST.TOKEN
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.TOKEN)}
        >
          Tokens
        </div>
        <div
          className={`cursor-pointer text-[18px] px-4 py-2 w-full text-center ${
            activeTab === TAB_LIST.NFT
              ? "text-blue-500 border-b-2 border-blue-500"
              : ""
          }`}
          onClick={() => handleTabClick(TAB_LIST.NFT)}
        >
          Nfts
        </div>
      </div>
      <div className="mt-4 w-full">
        {activeTab === TAB_LIST.TOKEN && (
          <TokenForAssetSelection onClose={onClose} uid={uid} />
        )}
        {activeTab === TAB_LIST.NFT && (
          <NftsForAssetSelection onClose={onClose} uid={uid} />
        )}
      </div>
    </div>
  );
};

export default SelectAssets;
