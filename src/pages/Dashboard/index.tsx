import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import {
  customEventHandler,
  getChainDetails,
  getDevicesFromStorage,
  getItemFromStorage,
  setChains,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import { SupportedChainType } from "../../constants/Types";
import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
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

  const {
    getSmartWalletHandler,
    smartAccountAddress,
    provider,
    init,
    isConnected,
  } = useConfig();
  const allDevices = getDevicesFromStorage();
  const smartAddress = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainDetails = getChainDetails(chain);

  useEffect(() => {
    MixPanel.register({
      name: allDevices?.filter((d: any) => d.address === smartAddress)?.[0]
        .name,
      walletAddress: smartAccountAddress,
    });

    async function initializeSmartWallet() {
      if (!smartAccountAddress || smartAddress !== smartAccountAddress) {
        const myDevice = allDevices?.filter(
          (d: any) => d.address === smartAddress,
        )?.[0];

        init(chainId, myDevice?.name, myDevice?.index);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);
    initializeSmartWallet();
    getSmartWalletHandler();
    if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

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

  return (
    <>
      <Header />
      <AccountCard />
      <div className="select-none">
        <div className="flex justify-between items-center">
          <p className="font-semibold text-lg pl-4 py-2">Assets</p>
          <span className="p-2 bg-gray-500 mr-4 bg-opacity-25 text-gray-200 rounded-full">
            <img
              onClick={() => navigate("/dashboard")}
              className="h-4 m-auto cursor-pointer"
              src={refresh}
              alt="refresh btn"
            />
          </span>
        </div>
        <TokenList isImportTokenDrawerAvailable={true} />
      </div>

      {isLoading || !isConnected ? <Loader /> : <></>}
    </>
  );
}

export default Dashboard;
