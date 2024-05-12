import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import {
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

function Dashboard() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const setTransferData = useSetRecoilState(transferState);
  const setAmountAndBalanceState = useSetRecoilState(amountAndBalanceState);
  const setGasState = useSetRecoilState(gasState);
  const setSupportedChains = useSetRecoilState(supportedChainsState);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  const item = getItemFromStorage("smartAccount");
  const chain = getItemFromStorage("network");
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
  const smartAddress = getItemFromStorage("smartAccount");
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

  return (
    <>
      <Header />
      <AccountCard />
      <div>
        <p className="font-semibold text-lg pl-4 py-2">Assets</p>
        <TokenList isImportTokenDrawerAvailable={true} />
      </div>

      {isLoading || !isConnected ? <Loader /> : <></>}
    </>
  );
}

export default Dashboard;
