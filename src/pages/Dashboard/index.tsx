/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";

import { transferState } from "../../state/TransferState";
import { getItemFromStorage, getChainDetails } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import Chains from "../../constants/chains";
import { useCoinBalance } from "../../hooks/functional-hooks";

import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
import Header from "../../components/DashboardComponents/Header";
import Tabs from "../../components/DashboardComponents/Tabs/DashboardTabs/Tabs";

function Dashboard() {
  const [transferData, setTransferData] = useRecoilState(transferState);
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [currentCoinName, setCurrentCoinName] = useState<string>("");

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
  const navigate = useNavigate();
  const storageChainId = getItemFromStorage("network");
  const chainDetails = getChainDetails(storageChainId);
  const allDevices = getItemFromStorage("devices");
  const smartAddress = getItemFromStorage("smartAccount");
  const { balance } = useCoinBalance(
    SCW || smartAccountAddress,
    true,
    chainDetails.wssRpc
  );

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        const myDevice = allDevices?.filter(
          (d: any) => d.address == smartAddress
        )?.[0];
        init(chainId, myDevice?.name);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    setTransferData([]);

    initializeSmartWallet();
    getSmartWalletHandler();

    if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  useEffect(() => {
    if (storageChainId) {
      const currentChain = Chains.filter((ch) => ch.chainId === storageChainId);
      setCurrentCoinName(currentChain?.[0]?.nativeAsset);
    } else {
      setCurrentCoinName(Chains?.[0]?.nativeAsset);
    }
  }, [storageChainId]);

  async function sendTx() {
    navigate(`/dashboard/transaction/add-address`);
  }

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
