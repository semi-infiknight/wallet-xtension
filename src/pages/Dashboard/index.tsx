/* eslint-disable */
import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import {
  getChainDetails,
  getDevicesFromStorage,
  getItemFromStorage,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";

import Loader from "../../components/common/Loader";
import AccountCard from "../../components/DashboardComponents/AccountCard";
import Header from "../../components/DashboardComponents/Header";
import { transferState } from "../../state/TransferState";
import amountAndBalanceState from "../../state/AmountAndBalanceState";
import gasState from "../../state/GasState";
import TokenList from "../../components/DashboardComponents/TokenList";

import Store from "../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../dapp-connection/js/services/EthProvider";

function findTab(tab: chrome.tabs.Tab) {
  return tab.url === "js/index.html#opened";
}

function Dashboard() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const setTransferData = useSetRecoilState(transferState);
  const setAmountAndBalanceState = useSetRecoilState(amountAndBalanceState);
  const setGasState = useSetRecoilState(gasState);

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
    const tempData: any = Store.getTempState();

    console.log({ tempData });

    setTimeout(async () => {
      const allChrome = await chrome.windows?.getAll({
        windowTypes: ["popup"],
      });

      console.log("sdfasfa", { allChrome });

      //   // find a window that has a tab with the url "popup.html"
      //   let myWindow = allChrome.find((window) =>
      //   window.tabs.some((tab) => findTab(tab)),
      //   );

      //   // find a tab that has the url "popup.html"
      //   let myTab = myWindow?.tabs.find((tab) => findTab(tab));

      //   console.log("sdfasfa", { allChrome, myWindow, myTab });
      //   if (myWindow && myTab) {
      //     // if such tab exists, focus the parent window and the tab
      //     await chrome.windows.update(myWindow.id, {focused: true});
      //     await chrome.tabs.update(myTab.id, {active: true});
      // }
    }, 2000);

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
      <div>
        <p className="font-semibold text-lg pl-4 py-2">Assets</p>
        <TokenList isImportTokenDrawerAvailable={true} />
      </div>

      {isLoading || !isConnected ? <Loader /> : <></>}
    </>
  );
}

export default Dashboard;
