import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useConfig } from "../../../../../context/ConfigProvider";
import {
  getShortDisplayString,
  getItemFromStorage,
  getExplorerAddressUrl,
  getCoinBalance,
} from "../../../../../utils/helper";
import { STORAGE_KEYS } from "../../../../../constants/Enums";
import { supportedChainsState } from "../../../../../state/SupportedChainsState";
import visitExplorer from "../../../../../assets/export.svg";
import Web3AvatarComponent from "../../../../Web3AvatarComponent";

const GeneralWallets = () => {
  const { EOA, provider } = useConfig();
  const [balance, setBalance] = useState(0);
  const [Chains] = useRecoilState(supportedChainsState);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [explorerUrl, setExplorerUrl] = useState("");
  const smartWalletAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const SCW = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  useEffect(() => {
    const url = getExplorerAddressUrl(chainIDFromStorage, EOA, Chains);

    setExplorerUrl(url);

    getCoinBalance(EOA, provider, setBalance);
  }, [EOA]);

  return (
    <>
      <div
        className={
          "flex gap-1 flex-row items-center hover:bg-gray-700  hover:bg-opacity-50  px-4 pt-3 pb-4  "
        }
      >
        <div>
          <Web3AvatarComponent
            address={SCW || smartWalletAddress}
            className=" w-9 h-9 mr-2"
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
            <p title="current Balance">{Number(balance).toFixed(5)}</p>
            <p title="balance in dollars"></p>
          </div>
        </div>
      </div>
    </>
  );
};

export default GeneralWallets;
