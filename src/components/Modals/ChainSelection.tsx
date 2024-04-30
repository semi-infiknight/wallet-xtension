import { useState } from "react";
import { Search, X } from "react-feather";
import { useRecoilState } from "recoil";

import { getItemFromStorage, setItemInStorage } from "../../utils/helper";
import { supportedChainsState } from "../../state/SupportedChainsState";
import { useConfig } from "../../context/ConfigProvider";
import ComingSoon from "../common/ComingSoon";
import { TAB_LIST } from "../../constants/Enums";
import MixPanel from "../../utils/MixPanel";

type chainSelectionModalParams = {
  isOpen: boolean;
  onClose: () => any;
  walletAddress: string;
};
const ChainSelection = ({
  isOpen,
  onClose,
  walletAddress,
}: chainSelectionModalParams) => {
  const [Chains] = useRecoilState(supportedChainsState);
  const [activeTab, setActiveTab] = useState<TAB_LIST>(TAB_LIST.TESTNET);
  const storageChainId = getItemFromStorage("network");
  const { init } = useConfig();

  const handleNetworkSwitch = async (chainId: number, chainName: string) => {
    init(chainId);

    MixPanel.track("Switch Chains", {
      walletAddress,
      chainId,
      chainName,
    });
    await setItemInStorage("network", chainId);
  };

  const handleTabClick = async (tab: TAB_LIST) => {
    setActiveTab(tab);
  };

  const renderChains = (chain: any, index: number) => (
    <div key={index}>
      <div
        className={`flex w-full mx-auto  py-4 hover:bg-card-bg2 hover:bg-opacity-50 ${
          Number(chain.chainId) === Number(storageChainId)
            ? "border-l-4 border-card-bg2 bg-card-bg bg-opacity-25"
            : ""
        } `}
        onClick={() => {
          if (Number(chain.chainId) !== Number(storageChainId))
            handleNetworkSwitch(chain.chainId, chain.name);

          onClose();
        }}
      >
        <div className="w-[20%] flex justify-center items-center">
          <img
            className="h-8"
            src={chain.chainUri}
            alt={`${chain.name} logo`}
          />
        </div>
        <h1 className="my-auto  text-md  ">{chain.name}</h1>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={`fixed inset-0 flex items-start justify-center z-50 p-4  ${
          isOpen ? "" : "hidden"
        }`}
      >
        <div className="fixed inset-0 bg-black opacity-50"></div>
        <div className="bg-secondary-bg h-full w-96  rounded-lg shadow-lg relative ">
          <div className="flex justify-between mb-5 px-4 pt-3">
            <div className="text-lg font-bold m-auto">Select a Network</div>
            <button
              className="hover:opacity-70 text-xl"
              onClick={() => {
                onClose();
              }}
            >
              <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
            </button>
          </div>

          <div className="flex items-center w-[90%] mx-auto border border-gray-300 rounded-lg mt-2 mb-4 p-2">
            <button className="min-w-fit  pr-1 opacity-60">
              <Search className="h-5 mx-auto my-auto" />
            </button>
            <input
              type="text"
              placeholder="Search..."
              className="w-full focus:outline-none pl-1 bg-transparent"
            />
          </div>

          <div className="flex space-x-4 w-full justify-between items-center pb-2 px-8 gap-6 text-md tracking-wide ">
            <div
              className={`cursor-pointer text-md truncate px-4 py-2 w-full text-center ${
                activeTab === TAB_LIST.TESTNET
                  ? "text-blue-500 border-b-2 border-blue-500"
                  : ""
              }`}
              onClick={() => handleTabClick(TAB_LIST.TESTNET)}
            >
              Testnets
            </div>
            <div
              className={`cursor-pointer px-4 py-2 w-full text-center ${
                activeTab === TAB_LIST.MAINNET
                  ? "text-blue-500 border-b-2 border-blue-500"
                  : ""
              }`}
              onClick={() => handleTabClick(TAB_LIST.MAINNET)}
            >
              Mainnets
            </div>
          </div>

          {activeTab === TAB_LIST.TESTNET ? (
            <div className=" flex flex-col w-full  h-[380px] overflow-y-scroll">
              {Chains.filter((chain) => !chain.isMainnet).map(
                (chain, index: number) =>
                  !chain.isEnabled ? null : renderChains(chain, index),
              )}
            </div>
          ) : (
            <div className=" flex flex-col w-full  h-[380px] overflow-y-scroll">
              {Chains.filter((chain) => chain.isMainnet && chain.isEnabled)
                .length <= 0 ? (
                <ComingSoon />
              ) : (
                Chains.filter((chain) => chain.isMainnet).map(
                  (chain, index: number) =>
                    !chain.isEnabled ? null : renderChains(chain, index),
                )
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ChainSelection;
