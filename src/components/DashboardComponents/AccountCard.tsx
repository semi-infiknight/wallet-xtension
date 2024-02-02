import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  getItemFromStorage,
  getShortDisplayString,
  getChainDetails,
  copyToClipboard,
  fixPrecisionToDigits,
  getCoinBalance,
} from "../../utils/helper";
import { useCoinBalance } from "../../hooks/functional-hooks";
import { useConfig } from "../../context/ConfigProvider";
import Chains from "../../constants/chains";
import copy from "../../assets/copy-blue.svg";
import send from "../../assets/diagonal-right-up-arrow.svg";
import Loader from "../common/Loader";

const AccountCard = () => {
  const [balance, setBalance] = useState<string>("");
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  const { getSmartWalletHandler, smartAccountAddress, provider, init } =
    useConfig();
  const item = getItemFromStorage("smartAccount");
  const chainIDFromStorage = getItemFromStorage("network");

  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);
  const chainDetails = getChainDetails(chainIDFromStorage);

  const { balance: balanceFromHook } = useCoinBalance(
    SCW || smartAccountAddress,
    true,
    chainDetails.wssRpc,
  );

  useEffect(() => {
    setBalance(balanceFromHook);
  }, [
    balanceFromHook,
    smartAccountAddress,
    smartWalletAddress,
    currentChainLogo,
    chainIDFromStorage,
  ]);

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init(chainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
    getSmartWalletHandler();

    if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  useEffect(() => {
    if (chainIDFromStorage) {
      const currentChain = Chains.filter(
        (ch) => ch.chainId === chainIDFromStorage,
      );

      setCurrentCoinName(currentChain?.[0]?.nativeAsset);
    } else {
      setCurrentCoinName(Chains?.[0]?.nativeAsset);
    }
  }, [chainIDFromStorage]);

  useEffect(() => {
    if (chainIDFromStorage) {
      const currentChain = Chains.filter(
        (ch) => ch.chainId === chainIDFromStorage,
      );

      setCurrentChainLogo(currentChain?.[0]?.chainUri);
      setCurrentCoinName(currentChain?.[0]?.nativeAsset);
    } else {
      setCurrentChainLogo(Chains[0]?.chainUri);
      setCurrentCoinName(Chains?.[0]?.nativeAsset);
    }

    if (provider)
      getCoinBalance(
        smartWalletAddress || SCW || smartAccountAddress,
        provider,
        setBalance,
      );
  }, [currentChainLogo, chainIDFromStorage, provider]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <div className=" flex flex-col gap-3 mb-2 mt-20 pt-2 ">
            <div className="max-w-fit px-3 py-1 flex flex-col items-center justify-center mx-auto bg-blue-500 tracking-wide bg-opacity-25  rounded-2xl ">
              <p className="flex text-[13px] gap-1 font-medium   text-blue-600">
                {getShortDisplayString(SCW || smartWalletAddress)}
                <span className=" m-auto">
                  <img
                    onClick={() =>
                      copyToClipboard(
                        SCW || smartAccountAddress,
                        "Address copied successfully",
                      )
                    }
                    className="h-4 ml-1 m-auto cursor-pointer"
                    src={copy}
                    alt="copy and paste"
                  />
                </span>
              </p>
            </div>

            <div className="text-center   text-4xl ">
              <>
                {balance && Number(balance) > 0 ? (
                  <>{fixPrecisionToDigits(Number(balance), 5)} </>
                ) : (
                  <>{fixPrecisionToDigits(Number(balance), 5)} </>
                )}
                {currentCoinName}
              </>
            </div>
          </div>

          {/* This should be created as a component  */}
          <div className="flex justify-center gap-5 items-center mx-auto w-fit mb-2">
            <div
              onClick={() => navigate("/dashboard/transaction/add-address")}
              className=" flex flex-col gap-2 justify-center items-center cursor-pointer"
            >
              <img
                src={send}
                alt="Send"
                className="h-9 bg-blue-500 rounded-full p-2 "
              />
              <span className="text-[13px]  ">Send</span>
            </div>

            {/* This should  be removed after dapp integration is done */}
            <div
              onClick={() => navigate("/dashboard/receive")}
              className="relative flex flex-col gap-2 justify-center items-center group cursor-pointer"
            >
              <img
                src={send}
                alt="Receive"
                className="h-9 bg-blue-500 rounded-full p-2 rotate-180 "
              />
              <span className="text-[13px] ">Receive</span>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default AccountCard;
