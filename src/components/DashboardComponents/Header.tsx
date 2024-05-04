import { useEffect, useState } from "react";
// import { useNavigate } from "react-router";
import { useRecoilState } from "recoil";
// import supportIcon from "../../assets/customer.svg";
import { supportedChainsState } from "../../state/SupportedChainsState";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import { useConfig } from "../../context/ConfigProvider";
import worldIcon from "../../assets/world.svg";
import worldConnectIcon from "../../assets/world-connect.svg";
import visitExplorer from "../../assets/export.svg";
import {
  generateAddressIcon,
  getDevicesFromStorage,
  getItemFromStorage,
  setChains,
} from "../../utils/helper";
import { getChains } from "../../utils/api";
import { SupportedChainType } from "../../constants/Types";
import ChainSelection from "../Modals/ChainSelection";
import AccountSelection from "../Modals/AccountSelection";
import * as Config from "../../config/env";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";

export default function Header() {
  const [storeData, setStoreData] = useState<any>(Store.getState());
  const [Chains, setSupportedChains] = useRecoilState(supportedChainsState);
  const [defaultChainId] = useState<number>(Config.DEFAULT_NETWORK.CHAINID);
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  const [isChainSelectionModalOpen, setIsChainSelectionModalOpen] =
    useState<boolean>(false);
  const [isAccountSelectionModalOpen, setIsAccountSelectionModalOpen] =
    useState<boolean>(false);

  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");

  // const navigate = useNavigate();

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

  const openAccountSelectionModal = () => {
    setIsAccountSelectionModalOpen(true);
  };

  const explorerUrl = `${
    Chains.find((chain) => chain.chainId === storageChainId)?.explorerUrl || ""
  }/address/${smartAccountAddress || ""}`;

  const deviceName = getDevicesFromStorage().filter(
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
    async function getSupportedChains() {
      const chainsData: [SupportedChainType] = await getChains();

      setSupportedChains(chainsData);
      await setChains(chainsData);
    }
    getSupportedChains();
  }, [Chains.length]);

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
          params: [SCW || smartAccountAddress],
        },
        "disconnect",
      );
    }
  };

  return (
    <>
      <nav className="text-white absolute left-0 px-2 py-1 rounded-b-xl w-full   bg-secondary-bg  shadow-md shadow-black">
        <div className="flex items-center w-full px-1 py-2">
          <div
            className="group fixed flex align-center justify-center bg-black rounded-full p-2 hover:bg-card-bg2 cursor-pointer"
            onClick={() => {
              openChainSelectionModal();
            }}
          >
            <img
              className="h-5 rounded-full "
              src={currentChainLogo || worldIcon}
              alt={`${currentCoinName} logo`}
            />
            {/* <ChevronDown size={23} className="ml-2" /> */}
            <span className="flex flex-col justify-center items-center absolute -bottom-12 left-0 scale-0 rounded bg-black shadow-xl p-1 px-2 text-sm text-white group-hover:scale-100 whitespace-nowrap">
              {currentChainName}
              <span className="text-xs">(click to change)</span>
            </span>
          </div>

          <div className="mx-auto font-bold flex gap-1 items-center cursor-pointer ">
            <img
              className=" w-5 rounded-full object-cover  border-2"
              src={generateAddressIcon(SCW || smartWalletAddress)}
              alt="profile icon"
            />
            <p
              className="flex justify-center items-center"
              onClick={openAccountSelectionModal}
            >
              {deviceName?.[0]?.name}
            </p>
            <a
              href={explorerUrl}
              target="_blank"
              className="flex justify-center items-center"
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <img
                      className=" h-5 cursor-pointer ml-2"
                      src={visitExplorer}
                      alt="View on explorer"
                    />
                  </TooltipTrigger>
                  <TooltipContent className="bg-secondary-bg text-white border-black ">
                    <p className="whitespace-nowrap">View on explorer</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </a>
          </div>

          <div className="justify-end fixed right-3 flex gap-3 items-center ">
            {/* <button onClick={() => navigate("/dashboard/settings")}>
              <img className="h-[22px]" src={supportIcon} alt="support icon" />
            </button> */}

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
        walletAddress={smartWalletAddress}
      />
      <AccountSelection
        isOpen={isAccountSelectionModalOpen}
        onClose={closeAccountSelectionModal}
      />
    </>
  );
}
