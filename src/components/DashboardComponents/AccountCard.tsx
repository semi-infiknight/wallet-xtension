import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import {
  getItemFromStorage,
  getShortDisplayString,
  copyToClipboard,
  fixPrecisionToDigits,
  getCoinBalance,
  getAccentColor,
  getExplorerAddressUrl,
} from "../../utils/helper";
import { supportedChainsState } from "../../state/SupportedChainsState";
import { useConfig } from "../../context/ConfigProvider";
import copy from "../../assets/copy-blue.svg";
import refresh from "../../assets/refresh.svg";
import dashboard from "../../assets/dashboard.svg";
import send from "../../assets/diagonal-right-up-arrow.svg";
import visitExplorer from "../../assets/export.svg";
import Loader from "../common/Loader";
import { STORAGE_KEYS } from "../../constants/Enums";
import * as Config from "../../config/env";

const AccountCard = () => {
  const {
    getSmartWalletHandler,
    smartAccountAddress,
    provider,
    init,
    chainId: chainIdFromConfig,
  } = useConfig();

  const [Chains] = useRecoilState(supportedChainsState);
  const [explorerUrl, setExplorerUrl] = useState<string>("");
  const [balance, setBalance] = useState<string>("");
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [currentChainLogo, setCurrentChainLogo] = useState<string>("");
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentCoinName, setCurrentCoinName] = useState<string>("");
  const accentColor = getAccentColor(chainIdFromConfig);

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);

  const [SCW, setSCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);

  useEffect(() => {
    setExplorerUrl(
      getExplorerAddressUrl(
        chainIDFromStorage,
        smartAccountAddress || SCW,
        Chains,
      ),
    );

    if (provider)
      getCoinBalance(
        smartAccountAddress || smartWalletAddress || SCW,
        provider,
        setBalance,
      );
  }, [
    provider,
    smartAccountAddress,
    smartWalletAddress,
    currentChainLogo,
    chainIDFromStorage,
  ]);

  useEffect(() => {
    setSCW(getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT));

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
    setSmartWalletAddress(SCW || smartAccountAddress);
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
        smartAccountAddress || smartWalletAddress || SCW,
        provider,
        setBalance,
      );
  }, [currentChainLogo, chainIDFromStorage, provider, SCW]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <div className=" flex flex-col gap-3 mb-2 mt-20 pt-2 text-md">
            <div className="max-w-fit px-3 py-1 flex flex-col items-center justify-center mx-auto bg-gray-500 tracking-wide bg-opacity-25  rounded-2xl ">
              <p className="flex text-sm gap-1 text-gray-200 select-none">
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
                <span className=" m-auto">
                  <a href={explorerUrl} target="_blank">
                    <img
                      className="h-4 ml-1 m-auto cursor-pointer"
                      src={visitExplorer}
                      alt="Explorer"
                    />
                  </a>
                </span>
                <span className=" m-auto">
                  <img
                    onClick={() => navigate("/dashboard")}
                    className="h-4 ml-1 m-auto cursor-pointer"
                    src={refresh}
                    alt="refresh btn"
                  />
                </span>
              </p>
            </div>

            <div className="text-center text-2xl select-none">
              <>
                {balance && Number(balance) > 0 ? (
                  <>{fixPrecisionToDigits(Number(balance), 4)} </>
                ) : (
                  <>{fixPrecisionToDigits(Number(balance), 4)} </>
                )}
                {currentCoinName}
              </>
            </div>
          </div>

          <div className="flex justify-center text-sm gap-1 items-center mx-auto w-full mb-2">
            <div
              onClick={() => navigate("/dashboard/transaction/add-address")}
              className="flex flex-col gap-2 justify-center items-center cursor-pointer"
            >
              <img
                src={send}
                alt="Send"
                className={`  h-9    rounded-full p-2 mx-3`}
                style={{ background: accentColor }}
              />
              <span className="text-gray-200 text-xs  ">Send</span>
            </div>

            <div
              onClick={() => navigate("/dashboard/receive")}
              className="flex flex-col gap-2 justify-center items-center group cursor-pointer"
            >
              <img
                src={send}
                alt="Receive"
                className={`  h-9    rounded-full p-2 rotate-180 mx-3`}
                style={{ background: accentColor }}
              />
              <span className="text-gray-200 text-xs">Receive</span>
            </div>
            <a
              href={`${Config.USER_DASHBOARD_URL}`}
              target="_blank"
              className="flex flex-col gap-2 justify-center items-center group cursor-pointer"
            >
              <div>
                <img
                  src={dashboard}
                  alt="Receive"
                  className={`  h-9    rounded-full p-2 rotate-180 mx-3`}
                  style={{ background: accentColor }}
                />
              </div>
              <div className="text-gray-200 text-xs flex items-center">
                Dashboard
                <img src={send} alt="Receive" className={`h-3`} />
              </div>
            </a>
          </div>
        </>
      )}
    </>
  );
};

export default AccountCard;
