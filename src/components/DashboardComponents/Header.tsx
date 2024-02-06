import { useEffect, useState } from "react";
import { ChevronDown } from "react-feather";

import { useConfig } from "../../context/ConfigProvider";
import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import visitExplorer from "../../assets/export.svg";

import { generateAddressIcon, getItemFromStorage } from "../../utils/helper";
import Chains from "../../constants/chains";
import ChainSelection from "../Modals/ChainSelection";
import AccountSelection from "../Modals/AccountSelection";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";

export default function Header() {
  const [storeData, setStoreData] = useState<any>(Store.getState());
  const [defaultChainId] = useState<number>(80001);
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  const [isChainSelectionModalOpen, setIsChainSelectionModalOpen] =
    useState<boolean>(false);
  const [isAccountSelectionModalOpen, setIsAccountSelectionModalOpen] =
    useState<boolean>(false);

  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");

  const item = getItemFromStorage("smartAccount");
  const storageChainId = getItemFromStorage("network");
  const [SCW] = useState(item || null);
  const [currentChainName, setCurrentChainName] = useState(storageChainId);

  const { init } = useConfig();
  const smartAccountAddress = getItemFromStorage("smartAccount");

  const openChainSelectionModal = () => {
    setIsChainSelectionModalOpen(true);
  };

  const closeChainSelectionModal = () => {
    setIsChainSelectionModalOpen(false);
  };

  const closeAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(false);
  };

  const explorerUrl = `${
    Chains.find((chain) => chain.chainId === storageChainId)?.explorerUrl || ""
  }/address/${smartAccountAddress || ""}`;

  const deviceName = getItemFromStorage("devices").filter(
    (dev: any) => dev.address === item,
  );

  const getCurrentChainName = () => {
    const currentChain = Chains.find(
      (chain) => chain.chainId === storageChainId,
    );

    if (currentChain && currentChain.name) {
      setCurrentChainName(currentChain.name);
    } else {
      setCurrentChainName("");
    }
  };

  useEffect(() => {
    getCurrentChainName();
  }, [storageChainId]);

  useEffect(() => {
    if (storageChainId) {
      const currentChain = Chains.filter((ch) => ch.chainId === storageChainId);

      setCurrentChainLogo(currentChain?.[0]?.chainUri);
      setCurrentCoinName(currentChain?.[0]?.nativeAsset);
    } else {
      setCurrentChainLogo(Chains[0]?.chainUri);
      setCurrentCoinName(Chains?.[0]?.nativeAsset);
    }
  }, [storageChainId]);

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init(storageChainId || defaultChainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
  }, [smartAccountAddress, smartWalletAddress]);
  useEffect(() => {
    const data = Store.getState();

    setStoreData(data);
  }, [storeData.connect_origin, storeData.connect_title]);

  const disconnectDapp = () => {
    if (storeData?.connect_origin) {
      Store.saveState({ connect_title: false, connect_origin: false });

      EthProvider.respond(
        1,
        {
          method: "disconnect",
        },
        "disconnect",
      );
    }
  };

  return (
    <>
      <nav className="text-white fixed top-0 w-full p-2  bg-[#1f1f20] shadow-md shadow-black">
        <div className="flex items-center w-full px-1 py-2">
          <div
            className="group fixed flex align-center justify-center bg-black hover:bg-gray-950 rounded-full px-2 py-1"
            onClick={() => {
              openChainSelectionModal();
            }}
          >
            <img
              className="h-4 m-auto rounded-full"
              src={currentChainLogo}
              alt={`${currentCoinName} logo`}
            />
            <ChevronDown size={23} className="ml-2" />
            <span className="absolute -bottom-9 left-0 scale-0 rounded bg-gray-900 border p-1 px-2 text-[13px] text-white group-hover:scale-100 whitespace-nowrap">
              {currentChainName}
            </span>
          </div>

          <div className="mx-auto  font-bold flex gap-1 items-center cursor-pointer  ">
            <img
              className=" w-6 rounded-full object-cover  border-2"
              src={generateAddressIcon(SCW || smartWalletAddress)}
              alt="profile icon"
            />
            {deviceName?.[0]?.name}
            <a href={explorerUrl} target="_blank">
              <img
                className="h-5 cursor-pointer"
                src={visitExplorer}
                alt="View on explorer"
              />
            </a>
          </div>

          <div className="justify-end fixed right-3 flex gap-2 items-center ">
            <img
              onClick={disconnectDapp}
              className="h-[18px]"
              src={storeData?.connect_origin ? worldConnectIcon : worldIcon}
              alt="connect dapp icon"
            />
          </div>
        </div>
      </nav>

      <ChainSelection
        isOpen={isChainSelectionModalOpen}
        onClose={closeChainSelectionModal}
      />
      <AccountSelection
        isOpen={isAccountSelectionModalOpen}
        onClose={closeAccountSelectionModal}
      />
    </>
  );
}
