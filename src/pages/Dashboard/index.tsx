import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import {
  customEventHandler,
  getChainDetails,
  // getDevicesFromStorage,
  getItemFromStorage,
  getUserSettingsData,
  isAddressSame,
  log,
  setChains,
  setItemInStorage,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import {
  AccountType,
  // DeviceType,
  SupportedChainType,
  UserSettingsType,
} from "../../constants/Types";
import Loader from "../../components/common/Loader";
import Header from "../../components/DashboardComponents/Header";
import { transferState } from "../../state/TransferState";
import amountAndBalanceState from "../../state/AmountAndBalanceState";
import gasState from "../../state/GasState";
import { supportedChainsState } from "../../state/SupportedChainsState";
import TokenList from "../../components/DashboardComponents/TokenList";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import { getChains } from "../../utils/api";
import MixPanel from "../../utils/MixPanel";
import { CUSTOM_EVENTS, STORAGE_KEYS } from "../../constants/Enums";
import refresh from "../../assets/refresh.svg";
import { UserSettingsDefault } from "../../constants/TypesDefaults";

function Dashboard() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const setTransferData = useSetRecoilState(transferState);
  const setAmountAndBalanceState = useSetRecoilState(amountAndBalanceState);
  const setGasState = useSetRecoilState(gasState);
  const setSupportedChains = useSetRecoilState(supportedChainsState);

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chain = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [SCW] = useState(item || null);
  const [chainId] = useState(chain || null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState<any>(0);

  const {
    getSmartWalletHandler,
    smartAccountAddress,
    provider,
    init,
    isConnected,
  } = useConfig();
  const [allSettingsDevices, setAllSettingsDevices] = useState<
    Array<UserSettingsType>
  >([UserSettingsDefault]);

  const chainDetails = getChainDetails(chain);

  async function setUserDevices() {
    const userDevices: UserSettingsType[] = await getUserSettingsData();

    setAllSettingsDevices(userDevices);
  }

  useEffect(() => {
    setUserDevices();
  }, []);

  useEffect(() => {
    let smartAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

    if (!allSettingsDevices.length || allSettingsDevices[0].address === "")
      return;

    MixPanel.register({
      name: allSettingsDevices?.filter((d: UserSettingsType) =>
        isAddressSame(d?.activeSmartAccountAddress, smartAddress),
      )?.[0]?.walletName,
      walletAddress: smartAccountAddress,
    });

    async function initializeSmartWallet() {
      try {
        if (!smartAccountAddress || smartAddress !== smartAccountAddress) {
          if (allSettingsDevices.length) {
            let userDev = allSettingsDevices?.filter((d: UserSettingsType) =>
              isAddressSame(d?.activeSmartAccountAddress, smartAddress),
            )?.[0];

            if (!userDev) {
              setItemInStorage(
                STORAGE_KEYS.SMART_ACCOUNT,
                allSettingsDevices[0].activeSmartAccountAddress,
              );
              smartAddress = allSettingsDevices[0].activeSmartAccountAddress;
              getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

              [userDev] = allSettingsDevices;
            }

            const data2 = userDev?.accounts.find((dd: AccountType) =>
              isAddressSame(dd.address, smartAddress),
            );

            let idx = 0;

            if (data2) idx = userDev?.accounts.indexOf(data2);

            init(chainId, userDev?.walletName, idx);
          }
        }
      } catch (e) {
        log("Error while Initializing Smart Wallet ", e);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);
    initializeSmartWallet();
    getSmartWalletHandler();
    if (provider && smartAccountAddress) setIsLoading(false);
  }, [
    smartAccountAddress,
    smartWalletAddress,
    allSettingsDevices.length,
    allSettingsDevices[0].address,
    allSettingsDevices[0].id,
    allSettingsDevices[0].activeSmartAccountAddress,
  ]);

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
          addresses: [SCW || smartAccountAddress],
          nodeUri: chainDetails.rpc,
          method: tempData?.method,
        };

        EthProvider.extensionResponse(data);
      }
    }
    dappConnect();
  }, [chainId, SCW, smartAccountAddress]);

  useEffect(() => {
    async function getSupportedChains() {
      const chainsData: [SupportedChainType] = await getChains();

      setSupportedChains(chainsData);
      await setChains(chainsData);
    }
    getSupportedChains();
  }, []);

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
        <div ref={scrollRef} className="overflow-y-scroll h-[600px] bg-black">
          <Header scrollPosition={scrollPosition} />
          {isLoading || !isConnected ? (
            <></>
          ) : (
            <div className="select-none">
              <div className="sticky float-left top-14 w-full flex items-center gap-2 bg-black rounded-b-xl z-30">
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
              <TokenList isImportTokenDrawerAvailable={true} />
            </div>
          )}
        </div>

        {isLoading || !isConnected ? <Loader /> : <></>}
      </div>
    </>
  );
}

export default Dashboard;
