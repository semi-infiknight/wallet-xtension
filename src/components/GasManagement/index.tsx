import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRecoilState } from "recoil";
import { PaymasterFeeQuote } from "@biconomy/paymaster";
import { v4 } from "uuid";
import {
  constructTransactionData,
  getChainDetails,
  getRawTransactionObject,
} from "../../utils/helper";
import GasToken from "./GasToken";
import Gasless from "./Gasless";
import GasTokenSelectionDrawer from "../GasTokenSelectionDrawer";
import { supportedChainsState } from "../../state/SupportedChainsState";
import {
  SelectedTokenForGasType,
  GasManagementType,
  TransferStateType,
  RawTransactionObjectType,
  GasStateType,
} from "../../constants/Types";
import { useConfig } from "../../context/ConfigProvider";
import MixPanel from "../../utils/MixPanel";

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
}: GasManagementType) => {
  const [chains] = useRecoilState(supportedChainsState);
  const [isGasless, setIsGasless] = useState<boolean>(false);
  const [isGasDrawerVisible, setIsGasDrawerVisible] = useState<boolean>(false);
  const [showIframe, setShowIframe] = useState<string>("");
  const [isAdCompleted, setIsAdCompleted] = useState<boolean>(false);
  const [gasSupportedTokens, setGasSupportedTokens] = useState<
    GasStateType[] | null
  >([]);
  const [timerRemainingTime, setTimerRemainingTime] = useState(10);
  const { smartAccountProvider, smartAccountAddress, chainId } = useConfig();

  const { isERC20GasPaymentSupported } = chains.filter(
    (d) => d.chainId === chainId,
  )[0];

  const chainDetails = getChainDetails(chainId);

  const toggleSwitch = () => {
    if (chainDetails.isGaslessEnabled) {
      setIsGasless(!isGasless);
      isTransactionGasless(!isGasless);
    } else if (chainDetails.chainId === 1 && Number(nativeAssetGas) > 0.00032) {
      toast.success(
        `Gasless Transaction not available at the moment for ${chainDetails.name} !`,
        {
          icon: "🔥",
          duration: 3000,
        },
      );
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
          const obj = getRawTransactionObject(data, smartAccountAddress);

          obj.forEach((element: any) => {
            rawTransaction.push(element);
          });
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
    } catch (e: any) {
      if (isGasless && !e.message.includes("No tokens are supported")) {
        toast.error(
          "Unable to process gasless transaction at this moment. Please proceed with native transaction.",
        );
        toggleSwitch();
      }

      setGasSupportedTokens(null);
    }
  };

  useEffect(() => {
    supportedTokensForGas(transferDataList);
  }, [transferDataList]);

  useEffect(() => {
    let interval: any;

    if (showIframe !== "" && timerRemainingTime > 0) {
      interval = setInterval(() => {
        setTimerRemainingTime(timerRemainingTime - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [showIframe, timerRemainingTime]);

  useEffect(() => {
    if (isGasless) supportedTokensForGas(transferDataList);
  }, [isGasless]);

  useEffect(() => {
    if (isAdModalOpen === true) {
      MixPanel.track("Advertisement Started", {
        transactions: transferDataList.map((txn) => ({
          toAddress: txn?.address,
          asset: txn?.assets,
        })),
      });
      setShowIframe("https://getwalletx.com/dummy_advertisement.mp4");
    }
  }, [isAdModalOpen]);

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
          <button
            disabled={!!timerRemainingTime}
            className="border-2 px-4 py-2 rounded-lg hover:bg-accent hover:text-gray-900"
            onClick={() => {
              statusOfAd();
              setIsAdCompleted(true);
              MixPanel.track("Advertisement Served", {
                transactions: transferDataList.map((txn) => ({
                  toAddress: txn?.address,
                  asset: txn?.assets,
                })),
              });
              setShowIframe("");
            }}
          >
            {timerRemainingTime ? (
              <>
                {" "}
                Gasless in{" "}
                <span className="font-bold">{timerRemainingTime}</span>
              </>
            ) : (
              <span className="font-bold">Skip</span>
            )}
          </button>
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
