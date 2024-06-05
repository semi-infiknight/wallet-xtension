import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useConfig } from "../../../../../context/ConfigProvider";
import {
  generateAddressIcon,
  getShortDisplayString,
  getItemFromStorage,
} from "../../../../../utils/helper";
import { STORAGE_KEYS } from "../../../../../constants/Enums";
import { supportedChainsState } from "../../../../../state/SupportedChainsState";
import { DEFAULT_NETWORK } from "../../../../../config/env";
import visitExplorer from "../../../../../assets/export.svg";

const GeneralWallets = () => {
  const { EOA, balance } = useConfig();
  const [Chains] = useRecoilState(supportedChainsState);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [explorerUrl, setExplorerUrl] = useState("");

  const getExplorerUrl = () => {
    const currentChain = Chains.find(
      (chain) => chain.chainId === chainIDFromStorage,
    );
    const chainUrl = currentChain?.explorerUrl;

    if (!chainUrl) {
      const defaultChain = Chains.find(
        (chain) => chain.chainId === DEFAULT_NETWORK.CHAIN_ID,
      );

      return `${defaultChain?.explorerUrl || ""}/address/${EOA || ""}`;
    }

    return `${chainUrl}/address/${EOA || ""}`;
  };

  useEffect(() => {
    const url = getExplorerUrl();

    setExplorerUrl(url);
  }, [EOA]);

  return (
    <>
      <div
        className={
          "flex gap-1 flex-row items-center hover:bg-gray-700  hover:bg-opacity-50  px-4 pt-3 pb-4  "
        }
      >
        <div>
          <img
            src={generateAddressIcon(EOA)}
            alt="token Logo"
            className=" w-9 rounded-full object-cover mr-4 border-2"
          />
        </div>
        <div className="w-full flex justify-between items-center">
          <div>
            <div className="flex gap-1 items-center ">
              <span className="text-sm font-semibold">Account 1</span>
              <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
                <img
                  className="h-4 ml-1 m-auto cursor-pointer"
                  src={visitExplorer}
                  alt="Explorer"
                />
              </a>
            </div>
            <p className="text-sm font-semibold overflow-hidden text-gray-400">
              {getShortDisplayString(EOA)}
            </p>
          </div>
          <div className="items-end text-md">
            <p title="current Balance">{Number(balance.EOA).toFixed(5)}</p>
            <p title="balance in dollars"></p>
          </div>
        </div>
      </div>
    </>
  );
};

export default GeneralWallets;
