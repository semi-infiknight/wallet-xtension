import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import { getDevicesFromStorage, getItemFromStorage } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";

import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
import Header from "../../components/DashboardComponents/Header";
import { transferState } from "../../state/TransferState";
import TokenList from "../../components/DashboardComponents/TokenList";
import PullToRefresh from "../../components/common/PullToRefresh";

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
  const allDevices = getDevicesFromStorage();
  const smartAddress = getItemFromStorage("smartAccount");

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress || smartAddress !== smartAccountAddress) {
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

  return (
    <>
      <PullToRefresh />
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
