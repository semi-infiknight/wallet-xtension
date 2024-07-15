import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import {
  customEventHandler,
  getChainDetails,
  getItemFromStorage,
  getUserSettingsData,
  isAddressSame,
  log,
  setChains,
  setItemInStorage,
} from "../../utils/helper";
import {
  // DeviceType,
  SupportedChainType,
  UserSettingsType,
} from "../../constants/Types";
import Loader from "../../components/common/Loader";
import { transferState } from "../../state/TransferState";
import amountAndBalanceState from "../../state/AmountAndBalanceState";
import gasState from "../../state/GasState";

import Header from "../../components/DashboardComponents/Header";
// import TokenList from "../../components/DashboardComponents/TokenList";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import MixPanel from "../../utils/MixPanel";
import { CUSTOM_EVENTS, STORAGE_KEYS } from "../../constants/Enums";
import refresh from "../../assets/refresh.svg";
import useWallet from "../../lib/store/hooks/useWallet";
import { getChains } from "../../utils/api";
import { supportedChainsState } from "../../state/SupportedChainsState";

function Dashboard() {
  const setTransferData = useSetRecoilState(transferState);
  const setAmountAndBalanceState = useSetRecoilState(amountAndBalanceState);
  const setGasState = useSetRecoilState(gasState);
  const setSupportedChains = useSetRecoilState(supportedChainsState);

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const smartAccountFromStorage = getItemFromStorage(
    STORAGE_KEYS.SMART_ACCOUNT,
  );
  const chainId = getItemFromStorage(STORAGE_KEYS.NETWORK);

  const { smartAccountAddress, init, isConnected, isInitialized } = useWallet();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState<any>(0);

  const [allWallets, setAllWallets] = useState<UserSettingsType[] | null>(null);

  const chainDetails = getChainDetails(chainId);

  useEffect(() => {
    async function getSupportedChains() {
      const chainsData: [SupportedChainType] = await getChains();

      setSupportedChains(chainsData);
      await setChains(chainsData);
    }
    getSupportedChains();
  }, []);

  useEffect(() => {
    const getAllWalletsFromIndexedDB = async () => {
      const allWalletsInIndexedDB: UserSettingsType[] =
        await getUserSettingsData();

      setAllWallets(allWalletsInIndexedDB);
    };

    getAllWalletsFromIndexedDB();
  }, []);

  useEffect(() => {
    const initializeSmartWallet = async () => {
      if (!allWallets || allWallets.length === 0) return;

      const storedSmartAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

      // Find active wallet or use the first one
      const activeWallet =
        allWallets.find((wallet) =>
          isAddressSame(wallet.activeSmartAccountAddress, storedSmartAddress),
        ) || allWallets[0];

      // Update storage if needed
      if (
        !isAddressSame(
          activeWallet.activeSmartAccountAddress,
          storedSmartAddress,
        )
      ) {
        setItemInStorage(
          STORAGE_KEYS.SMART_ACCOUNT,
          activeWallet.activeSmartAccountAddress,
        );
      }

      // Initialize wallet
      if (isInitialized && isConnected) {
        setIsLoading(false);
        return;
      }

      await init({
        walletName: activeWallet.walletName,
        chainId,
      });

      // Register with MixPanel
      MixPanel.register({
        name: activeWallet.walletName || "",
        walletAddress: activeWallet.activeSmartAccountAddress || "",
      });
    };

    initializeSmartWallet().catch((error) =>
      log("Error while Initializing Smart Wallet", error),
    );
  }, [allWallets, chainId, isConnected, isInitialized]);
  useEffect(() => {
    setTransferData([]);
    setAmountAndBalanceState([]);
    setGasState([]);
  }, []);

  useEffect(() => {
    async function dappConnect() {
      await setChains([]);
      const tempData: any = Store.getTempState();

      if (tempData?.shouldNotRedirect) {
        const data = {
          chainId,
          addresses: [smartAccountFromStorage || smartAccountAddress],
          nodeUri: chainDetails.rpc,
          method: tempData?.method,
        };

        EthProvider.extensionResponse(data);
      }
    }
    dappConnect();
  }, [chainId, smartAccountFromStorage, smartAccountAddress]);

  useEffect(() => {
    const tempData: any = Store.getTempState();

    if (!Object.keys(tempData).length)
      customEventHandler(
        { newAddress: smartAccountAddress },
        CUSTOM_EVENTS.ACCOUNT_CHANGE,
      );
  }, [smartAccountAddress]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.addEventListener("scroll", () => {
        setScrollPosition(scrollRef.current?.scrollTop);
      });
    }
  }, [scrollRef]);

  return (
    <>
      <div className="overflow-hidden">
        <div
          ref={scrollRef}
          className="overflow-y-scroll h-[600px] bg-primary-bg"
        >
          <Header scrollPosition={scrollPosition} />
          {isLoading || !isConnected ? (
            <></>
          ) : (
            <div className="select-none">
              <div className="sticky float-left top-[55px] w-full flex items-center gap-2 bg-primary-bg rounded-b-xl">
                <p className="font-semibold text-lg pl-4 py-2">Assets</p>
                <span className=" text-gray-200 rounded-full">
                  <img
                    onClick={() => navigate("/dashboard")}
                    className="h-4 ml-1 m-auto cursor-pointer hover:rotate-180 duration-1000"
                    src={refresh}
                    alt="refresh btn"
                  />
                </span>
              </div>
              {/* <TokenList isImportTokenDrawerAvailable={true} /> */}
              <div className="max-h-[1000px] w-full overflow-y-scroll flex flex-col">
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
                <div className="h-20 bg-primary-bg w-full text-white">
                  Hello
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isLoading ? <Loader /> : <></>}
    </>
  );
}

export default Dashboard;
