import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import toast from "react-hot-toast";
import { PaymasterFeeQuote } from "@biconomy/paymaster";
import { v4 } from "uuid";
import GasToken from "./GasToken";
import Gasless from "./Gasless/index";
import GasTokenSelectionDrawer from "../GasTokenSelectionDrawer";
import {
  SelectedTokenForGasType,
  GasManagementType,
  TransferStateType,
  RawTransactionObjectType,
  GasStateType,
} from "../../constants/Types";
import {
  constructTransactionData,
  getRawTransactionObject,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import MixPanel from "../../utils/MixPanel";
import { supportedChainsState } from "../../state/SupportedChainsState";

const GasManagement = ({
  transactionId,
  transactionInProcess,
  selectedTokenForGas,
  setSelectedTokenForGas,
  isDappTransaction,
  transferDataList,
  partialTransaction,
  sendGaslessTransaction,
  nativeAssetGas,
  shouldShowAd,
}: GasManagementType) => {
  const [chains] = useRecoilState(supportedChainsState);
  const [isGaslessInactive, setIsGaslessInactive] = useState<boolean>(false);
  const [isGasDrawerVisible, setIsGasDrawerVisible] = useState<boolean>(false);
  const [gasSupportedTokens, setGasSupportedTokens] = useState<
    GasStateType[] | null
  >([]);
  const { smartAccountProvider, smartAccountAddress, chainId } = useConfig();
  const { isERC20GasPaymentSupported } = chains.filter(
    (d) => d.chainId === chainId,
  )[0];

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
        { mode: "ERC20", tokenList: [] },
      );

      const supportedTokens: GasStateType[] = [];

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

      try {
        await paymaster.getPaymasterFeeQuotesOrData(userOp, {
          mode: "SPONSORED",
          tokenList: [],
        });
      } catch (e: any) {
        toast.error(
          "Unable to process gasless transaction at this moment. Please proceed with native transaction.",
        );

        setIsGaslessInactive(true);
      }
    } catch (e: any) {
      setGasSupportedTokens(null);
    }
  };

  useEffect(() => {
    supportedTokensForGas(transferDataList);
  }, [transferDataList.length]);

  return (
    <div className=" w-full h-full flex flex-col justify-center items-center  ">
      <div
        className={` flex  flex-col w-full h-full bottom-0 justify-end items-center  transition duration-500`}
      >
        <Gasless
          partialTransaction={partialTransaction}
          sendGaslessTransaction={sendGaslessTransaction}
          isGaslessInactive={isGaslessInactive}
          track={{
            tracker: MixPanel,
            transactionId,
            transferDataList,
          }}
          shouldShowAd={shouldShowAd}
        />
        <GasToken
          transactionInProcess={transactionInProcess}
          openGasSelectionDrawer={openGasSelectionDrawer}
          selectedTokenForGas={selectedTokenForGas}
          isERC20TokenGasSupported={isERC20GasPaymentSupported}
          nativeAssetGas={nativeAssetGas}
        />
      </div>
      {isERC20GasPaymentSupported && (
        <GasTokenSelectionDrawer
          isOpen={isGasDrawerVisible}
          updateGasToken={updateSelectedTokenForGas}
          selectedTokenForGas={selectedTokenForGas}
          onClose={closeGasSelectionDrawer}
          gasSupportedTokens={gasSupportedTokens || null}
          nativeAssetGas={nativeAssetGas}
        />
      )}
    </div>
  );
};

export default GasManagement;
