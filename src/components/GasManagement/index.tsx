import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PaymasterFeeQuote } from "@biconomy/paymaster";
import { ethers } from "ethers";
import { v4 } from "uuid";
import { X } from "react-feather";
import { CountdownCircleTimer } from "react-countdown-circle-timer";
import {
  checkIsNativeToken,
  constructTransactionData,
  getChainDetails,
} from "../../utils/helper";
import GasToken from "./GasToken";
import Gasless from "./Gasless";
import GasTokenSelectionDrawer from "../GasTokenSelectionDrawer";
import {
  SelectedTokenForGasType,
  GasManagementType,
  TransferStateType,
  RawTransactionObjectType,
  GasStateType,
} from "../../constants/Types";
import { useConfig } from "../../context/ConfigProvider";
import { ASSET_TYPE } from "../../constants/Enums";
import MixPanel from "../../utils/MixPanel";
import chains from "../../constants/chains";

const GasManagement = ({
  transactionInProcess,
  selectedTokenForGas,
  setSelectedTokenForGas,
  transferDataList,
  isDappTransaction,
  isTransactionGasless,
  statusOfAd,
  isAdModalOpen,
  nativeAssetGas,
  setIsButtonLoading,
}: GasManagementType) => {
  const [isGasless, setIsGasless] = useState<boolean>(false);
  const [isGasDrawerVisible, setIsGasDrawerVisible] = useState<boolean>(false);
  const [showIframe, setShowIframe] = useState<string>("");
  const [isAdCompleted, setIsAdCompleted] = useState<boolean>(false);
  const [gasSupportedTokens, setGasSupportedTokens] = useState<
    GasStateType[] | null
  >([]);
  const { smartAccountProvider, smartAccountAddress, chainId } = useConfig();

  const { isERC20GasPaymentSupported } = chains.filter(
    (d) => d.chainId === chainId,
  )[0];

  const chainDetails = getChainDetails(chainId);

  const toggleSwitch = () => {
    if (chainDetails.isGaslessEnabled) {
      setIsGasless(!isGasless);
      isTransactionGasless(!isGasless);
    } else {
      toast.success(`Coming super soon on\n${chainDetails.name} !`, {
        icon: "🔥",
        duration: 3000,
      });
    }
  };

  const openGasSelectionDrawer = () => {
    setIsGasDrawerVisible(true);
  };
  const closeGasSelectionDrawer = () => {
    setIsGasDrawerVisible(false);
  };

  const updateSelectedTokenForGas = ({
    icon,
    tokenName,
    tokenSymbol,
    tokenAddress,
    tokenGasValue,
  }: SelectedTokenForGasType) => {
    setSelectedTokenForGas({
      icon,
      tokenName,
      tokenSymbol,
      tokenAddress,
      tokenGasValue,
    });
    closeGasSelectionDrawer();
  };

  const supportedTokensForGas = async (
    transferData: TransferStateType[] | any[],
  ) => {
    setIsButtonLoading(true);
    try {
      const rawTransaction: RawTransactionObjectType[] = [];
      const dappRawTransactions: any[] = [];

      if (isDappTransaction) {
        transferData.forEach((data: any) => {
          const obj: any = {};

          obj.to = data.to;
          obj.value = data.value;
          obj.from = data.from;
          obj.data = data.data;

          dappRawTransactions.push(obj);
        });
      } else {
        transferData.forEach((data: TransferStateType) => {
          const obj: RawTransactionObjectType = {
            to: "",
            args: [],
            value: "0",
            from: smartAccountAddress,
            assetType: ASSET_TYPE.TOKEN,
          };

          if (data.token && data.token.amount) {
            obj.assetType = ASSET_TYPE.TOKEN;

            const isCoin = checkIsNativeToken(data.token?.address);

            obj.to = isCoin ? data.address : data.token.address;
            obj.args = isCoin
              ? []
              : [
                  data.address,
                  ethers.utils
                    .parseUnits(
                      data.token.amount.toString(),
                      data.token.decimal,
                    )
                    .toString(),
                ];
            obj.value = isCoin
              ? ethers.utils.parseEther(data.token.amount.toString()).toString()
              : "0";
            obj.from = smartAccountAddress;
          } else if (data.nft && data.address && smartAccountAddress) {
            obj.assetType = ASSET_TYPE.NFT;
            obj.to = data.nft.address;
            obj.args = [smartAccountAddress, data.address, data.nft.id, "0x"];
            obj.from = smartAccountAddress;
          }

          rawTransaction.push(obj);
        });
      }

      let txns = dappRawTransactions;

      if (!isDappTransaction) {
        txns = constructTransactionData(rawTransaction);
      }

      const userOp = await smartAccountProvider.buildUserOp(txns);

      const { paymaster } = smartAccountProvider;
      const feeQuotesResponse = await paymaster.getPaymasterFeeQuotesOrData(
        userOp,
        { mode: isGasless ? "SPONSORED" : "ERC20", tokenList: [] },
      );

      const supportedTokens: GasStateType[] = [];

      if (!isGasless)
        feeQuotesResponse.feeQuotes.map((token: PaymasterFeeQuote) => {
          const tokenObj: GasStateType = {
            tokenUID: v4(),
            tokenLogo: token.logoUrl || "",
            tokenName: token.symbol,
            tokenSymbol: token.symbol,
            tokenAddress: token.tokenAddress,
            tokenBalance: 0,
            tokenGas: token.maxGasFee,
            tokenGasValue: token.maxGasFeeUSD || 0,
          };

          return supportedTokens.push(tokenObj);
        });

      setGasSupportedTokens(supportedTokens);
      setIsButtonLoading(false);
    } catch (e: any) {
      if (isGasless && !e.message.includes("No tokens are supported")) {
        toast.error(
          "Unable to process gasless transaction at this moment. Please proceed with native transaction.",
        );
        toggleSwitch();
      }

      setGasSupportedTokens(null);
      setIsButtonLoading(false);
    }
  };

  useEffect(() => {
    supportedTokensForGas(transferDataList);
  }, [transferDataList]);

  useEffect(() => {
    if (isGasless) supportedTokensForGas(transferDataList);
  }, [isGasless]);

  useEffect(() => {
    if (isAdModalOpen === true) {
      MixPanel.track("Gasless:Video start");
      setShowIframe("https://getwalletx.com/dummy_advertisement.mp4");
    }
  }, [isAdModalOpen]);

  const renderTime = ({ remainingTime }: any) => {
    if (remainingTime === 0) {
      return (
        <div className="timer w-full h-full flex justify-center text-center  ">
          <button
            onClick={() => {
              statusOfAd();
              setIsAdCompleted(true);
              MixPanel.track("Gasless:Video Finished");
              setShowIframe("");
            }}
          >
            <X />
          </button>
        </div>
      );
    }

    return (
      <div className="timer">
        <div className="value text-md">{remainingTime}</div>
      </div>
    );
  };

  return (
    <div className=" w-full h-full flex flex-col justify-center items-center  ">
      <div
        className={` ${
          isGasless === true ? " translate-y-10 " : ""
        }  flex  flex-col w-full h-full bottom-0 justify-end items-center  transition duration-500`}
      >
        <Gasless
          isAdCompleted={isAdCompleted}
          isGasless={isGasless}
          toggleSwitch={toggleSwitch}
        />
        <GasToken
          transactionInProcess={transactionInProcess}
          openGasSelectionDrawer={openGasSelectionDrawer}
          isGasless={isGasless}
          selectedTokenForGas={selectedTokenForGas}
          isERC20TokenGasSupported={isERC20GasPaymentSupported}
          nativeAssetGas={nativeAssetGas}
        />
      </div>
      {isERC20GasPaymentSupported ? (
        <GasTokenSelectionDrawer
          isOpen={isGasDrawerVisible}
          updateGasToken={updateSelectedTokenForGas}
          selectedTokenForGas={selectedTokenForGas}
          onClose={closeGasSelectionDrawer}
          gasSupportedTokens={gasSupportedTokens || null}
          nativeAssetGas={nativeAssetGas}
        />
      ) : (
        <></>
      )}
      <div
        className={` ${
          showIframe !== "" ? "" : "hidden"
        } fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black z-50 bg-opacity-85 text-white`}
      >
        <div className="absolute top-1 right-1  flex justify-center items-center">
          <CountdownCircleTimer
            isPlaying={showIframe !== ""}
            duration={30}
            colors={"#2563eb"}
            onComplete={() => ({ shouldRepeat: false, delay: 1 })}
            size={37}
            strokeWidth={2}
          >
            {renderTime}
          </CountdownCircleTimer>
        </div>
        <video
          className="max-w-[270px]"
          src={showIframe}
          autoPlay={true}
          controls={false}
        ></video>
      </div>
    </div>
  );
};

export default GasManagement;
