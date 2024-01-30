import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import {
  getItemFromStorage,
  removeItemFromStorage,
  setItemInStorage,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";

import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
import Header from "../../components/DashboardComponents/Header";
import Tabs from "../../components/DashboardComponents/Tabs/DashboardTabs/Tabs";
import { transferState } from "../../state/TransferState";
import { useAuth } from "../../hooks/system-hooks/useAuth";

function Dashboard() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const setTransferData = useSetRecoilState(transferState);
  const { logout } = useAuth();

  const [isLoading, setIsLoading] = useState<boolean>(true);

  const item = getItemFromStorage("smartAccount");
  const chain = getItemFromStorage("network");
  const [SCW] = useState(item || null);
  const [chainId] = useState(chain || null);

  const navigate = useNavigate();

  const {
    getSmartWalletHandler,
    smartAccountAddress,
    provider,
    init,
    isConnected,
    setSigner,
  } = useConfig();
  const allDevices = getItemFromStorage("devices");
  const smartAddress = getItemFromStorage("smartAccount");
  const storedTime = getItemFromStorage("lastActive");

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

  const difference = Date.now() - storedTime;

  useEffect(() => {
    setTransferData([]);
    // Logout user after 4 hours of un-interactivity
    if (storedTime && difference > 4 * 60 * 60 * 1000) {
      setSigner(null);
      logout();
      setItemInStorage("isLoggedIn", false);
      navigate("/login");
      removeItemFromStorage("lastActive");
    } else {
      setItemInStorage("lastActive", Date.now());
    }
  }, []);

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
