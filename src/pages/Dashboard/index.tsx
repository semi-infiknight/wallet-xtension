import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import { getChainDetails, getItemFromStorage } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";
import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
import Header from "../../components/DashboardComponents/Header";
import Tabs from "../../components/DashboardComponents/Tabs/DashboardTabs/Tabs";
import { transferState } from "../../state/TransferState";

function Dashboard() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const setTransferData = useSetRecoilState(transferState);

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
  const allDevices = getItemFromStorage("devices");
  const smartAddress = getItemFromStorage("smartAccount");
  const chainDetails = getChainDetails(chain);

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        const myDevice = allDevices?.filter(
          (d: any) => d.address === smartAddress,
        )?.[0];

        init(chainId, myDevice?.name);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);
    initializeSmartWallet();
    getSmartWalletHandler();

    if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  useEffect(() => {
    setTransferData([]);
  }, []);

  useEffect(() => {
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
  }, [chainId, SCW, smartAccountAddress]);

  return (
    <>
      <Header />
      <AccountCard />
      <Tabs />

      {isLoading || !isConnected ? <Loader /> : <></>}
    </>
  );
}

export default Dashboard;
