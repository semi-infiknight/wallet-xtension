import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ethers, BigNumber } from "ethers";
import { useRecoilState } from "recoil";
import { BiconomySmartAccountV2, UserOperationStruct } from "@biconomy/account";
import { v4 as uuidv4 } from "uuid";
import MixPanel from "../../../utils/MixPanel";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import TransactionReview from "../../Dapp/components/TransactionReview";
import TransactionDrawer from "../../../components/TransactionDrawer";
import {
  checkIsNativeToken,
  constructFinalUserOp,
  getItemFromStorage,
  initialSelectedTokenForGas,
  log,
  getNativeAssetGas,
  isAddressSame,
  getExplorerTxUrl,
  formatDateFromTimestamp,
  formatUnixTimestamp,
  setTransactionDataInLocal,
  getUserSettingsData,
  getUSDValue,
  getNativeAssetGasForEoa,
  getEoaSigner,
} from "../../../utils/helper";
import {
  SelectedTokenForGasDefault,
  TransactionDrawerDetailsDefault,
} from "../../../constants/TypesDefaults";
import {
  SelectedTokenForGasType,
  TransactionData,
  UserSettingsType,
  TransactionDrawerDetailsType,
} from "../../../constants/Types";
import { validateBiometric } from "../../../hooks/functional-hooks";
import usePasswordVerification from "../../../hooks/functional-hooks/usePasswordVerification";
import {
  ERROR_EVENTS,
  ERROR_MESSAGE,
  MIXPANEL_KEY,
  STORAGE_KEYS,
  TRANSACTION_STATUS,
  DEVICE_AUTH_TYPE,
  TRANSACTION_ERROR,
} from "../../../constants/Enums";
import { supportedChainsState } from "../../../state/SupportedChainsState";
import * as Config from "../../../config/env";
import useWalletConfig from "../../../lib/store/hooks/useWalletConfig";
import { saveCompletedTxn } from "../../../utils/api";
import { useConfig } from "../../../context/ConfigProvider";

export default function Transaction() {
  const [isLoading, setIsLoading] = useState(true);
  const [gasInUSD, setGasInUSD] = useState<number>(0);
  const [nativeAssetInUSD, setNativeAssetInUSD] = useState<number>(0);
  const [supportedChains] = useRecoilState(supportedChainsState);
  const [transactionId, setTransactionId] = useState<string>("");
  const [partialTransaction, setPartialTransaction] = useState<
    Partial<UserOperationStruct>
  >({ sender: "" });
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [transactionData, setTransactionData] = useState<any>({});
  const [credId, setCredId] = useState<string>("");
  const [isTransactionModalOpen, setIsTransactionModalOpen] =
    useState<boolean>(false);
  const [transactionDrawerDetails, setTransactionDrawerDetails] =
    useState<TransactionDrawerDetailsType>(TransactionDrawerDetailsDefault);

  const biometricAuth = validateBiometric();
  const [transactionInProcess, setTransactionInProcess] =
    useState<boolean>(false);
  const [walletAuthType, setWalletAuthType] = useState<DEVICE_AUTH_TYPE | null>(
    null,
  );
  const [activeSmartWallet, setActiveSmartWallet] =
    useState<UserSettingsType | null>(null);
  const {
    getSmartAccountProvider,
    isInitialized,
    smartAccountAddress,
    init,
    provider,
    eoaAddress,
    userSettings,
    eoaPrivateKey,
  } = useWalletConfig();
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);

  const [chainId] = useState(chainIDFromStorage || null);
  const chainDetails = supportedChains.find(
    (chain) => chain.chainId === chainId,
  )
    ? supportedChains.find((chain) => chain.chainId === chainId)
    : supportedChains.find(
        (chain) => chain.chainId === Config.DEFAULT_NETWORK.CHAIN_ID,
      );

  const storeData: any = Store.getState();

  const { wcInstance } = useConfig();

  const { state } = useLocation();
  const { id: requestId, transaction, topic } = state;

  const [transactionGas, setTransactionGas] = useState<SelectedTokenForGasType>(
    chainId
      ? initialSelectedTokenForGas(chainId)
      : SelectedTokenForGasDefault(chainId),
  );
  const [nativeAssetGas, setNativeAssetGas] = useState<string>("loading");
  const [developerMode, setDeveloperMode] = useState(false);

  // Progress bar logic
  const [progress, setProgress] = useState<number>(0);
  const [fillStarted, setFillStarted] = useState<boolean>(false);

  const {
    isVerifyPassModalOpen,
    verifyPassword,
    isVerifying,
    showPasswordError,
  } = usePasswordVerification();

  useEffect(() => {
    async function getGasInUSD() {
      if (nativeAssetGas !== "loading" && chainId === 1) {
        setIsLoading(true);
        const resp = await getUSDValue({
          cryptoAsset: "ETH",
          fiatCurrency: "USD",
        });

        setNativeAssetInUSD(resp);
        setIsLoading(false);
      }
    }

    getGasInUSD();
  }, [nativeAssetGas]);

  useEffect(() => {
    if (nativeAssetInUSD && nativeAssetGas !== "loading") {
      setGasInUSD(Number(nativeAssetGas) * nativeAssetInUSD);
    }
  }, [nativeAssetInUSD, nativeAssetGas]);

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const usersSettings: UserSettingsType[] = await getUserSettingsData();

        const userIndex = usersSettings.findIndex(
          (user: UserSettingsType) => user.address === eoaAddress,
        );

        if (userIndex !== -1) {
          setActiveSmartWallet(usersSettings[userIndex]);

          const { turnOffAds } =
            usersSettings[userIndex].settings.developerMode;

          setDeveloperMode(turnOffAds);

          const { biometrics } = usersSettings[userIndex].settings.security;

          const { approveTransaction } =
            usersSettings[userIndex].settings.transactionSettings;

          setWalletAuthType(approveTransaction);
          setCredId(biometrics || "");
        } else {
          log("User not found in local storage");
        }
      } catch (error) {
        log("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, [walletAuthType, eoaAddress]);

  useEffect(() => {
    if (fillStarted) {
      const startTime = Date.now();

      const fillProgressBar = () => {
        const elapsedTime = Date.now() - startTime;

        if (elapsedTime >= 10000) {
          setProgress(90);
        } else {
          const percentage = (elapsedTime / 10000) * 90;

          setProgress(percentage);
          setTimeout(fillProgressBar, 50);
        }
      };

      fillProgressBar();
    }
  }, [fillStarted]);

  const handleReject = async (reason: string | null = null) => {
    const response = {
      id: requestId,
      jsonrpc: "2.0",
      error: { code: 5000, message: reason },
    };

    setTransactionDrawerDetails({
      transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
      isError: true,
      data: reason,
    });

    await wcInstance.respondSessionRequest({ topic, response });

    setProgress(100);
    setFillStarted(false);

    setTimeout(() => setIsTransactionModalOpen(true), 500);
  };

  const handleError = () => {
    handleReject(ERROR_MESSAGE.DAPP_NETWORK_ERROR);
  };

  useEffect(() => {
    window.addEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
    return () => {
      window.addEventListener(ERROR_EVENTS.SMART_WALLET_ERROR, handleError);
    };
  });

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init({
          walletName: activeSmartWallet?.walletName || "",
          chainId,
        });
      }
    }

    setSmartWalletAddress(smartAccountAddress);

    initializeSmartWallet();
    getNativeAssetGas(partialTransaction, setNativeAssetGas);

    // if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  const sendEoaTransaction = async (
    finalUserOp: Partial<UserOperationStruct> & { value?: any },
    _isGasless: boolean,
  ) => {
    const signer = getEoaSigner(eoaPrivateKey, provider);

    finalUserOp.value = BigNumber.from(finalUserOp?.value);

    const tx = await signer.sendTransaction(finalUserOp);
    const transactionDetails = await tx.wait(2);
    const currentTimestamp: number = Math.floor(Date.now() / 1000);

    const explorerUrl: string = getExplorerTxUrl(chainId);

    const currentAmount: number = transactionData.value ?? 0;
    const formattedAmount: string = ethers.utils.formatEther(currentAmount);

    const txnData: TransactionData = {
      date: formatDateFromTimestamp(currentTimestamp),
      time: formatUnixTimestamp(currentTimestamp),
      transaction_id: transactionDetails.transactionHash,
      from_address: transactionDetails.from,
      to_address: transactionData.to,
      nonce: tx.nonce.toString(),
      amount: formattedAmount.toString(),
      gas_used: transactionDetails.gasUsed.toString(),
      label:
        transactionData.data === "" || transactionData.data === "0x"
          ? `Send`
          : "Contract Interaction",
      status: transactionDetails.status ? "1" : "0",
      explorer: explorerUrl,
      isGasless: _isGasless,
    };

    // eslint-disable-next-line no-await-in-loop
    await setTransactionDataInLocal(
      transactionDetails.from || eoaAddress,
      chainId,
      txnData,
    );

    setProgress(100);
    setFillStarted(false);

    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(transactionGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: transactionGas.tokenName,
            contractAddress: transactionGas.tokenAddress,
            value: transactionGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      transactionHash: transactionDetails.transactionHash,
      transactionReceipt: transactionDetails,
      transactions: transactionData,
    });

    const data = {
      address: transactionDetails.from,
      chainId: chainId.toString(),
      transactionHash: transactionDetails.transactionHash,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      receipt: transactionDetails,
      transactions: [transactionData],
    };

    saveCompletedTxn({
      data,
      address:
        transactionDetails.from?.toLowerCase() || eoaAddress?.toLowerCase(),
    });

    const response = {
      id: requestId,
      result: transactionDetails.transactionHash,
      jsonrpc: "2.0",
    };

    await wcInstance.respondSessionRequest({ topic, response });

    setTransactionDrawerDetails({
      transactionHash: transactionDetails.transactionHash,
      isError: false,
      data: transactionDetails,
    });

    setTimeout(() => setIsTransactionModalOpen(true), 500);
  };

  const sendTransaction = async (
    finalUserOp: Partial<UserOperationStruct>,
    _isGasless: boolean,
  ) => {
    const smartAccountProvider: BiconomySmartAccountV2 | null =
      await getSmartAccountProvider();

    if (!smartAccountProvider) throw new Error("Provider not found");

    const userOpResponse = await smartAccountProvider.sendUserOp(finalUserOp);
    const transactionDetails = await userOpResponse.wait();
    const currentTimestamp: number = Math.floor(Date.now() / 1000);

    const explorerUrl: string = getExplorerTxUrl(chainId);

    const currentAmount: number = transactionData.value ?? 0;
    const formattedAmount: string = ethers.utils.formatEther(currentAmount);

    const txnData: TransactionData = {
      date: formatDateFromTimestamp(currentTimestamp),
      time: formatUnixTimestamp(currentTimestamp),
      transaction_id: transactionDetails.receipt.transactionHash,
      from_address: smartAccountAddress,
      to_address: transactionData.to,
      nonce: `${finalUserOp.nonce}`,
      amount: formattedAmount,
      gas_used: transactionDetails.actualGasUsed,
      label:
        transactionData.data === "" || transactionData.data === "0x"
          ? `Send`
          : "Contract Interaction",
      status: transactionDetails.success ? "1" : "0",
      explorer: explorerUrl,
      isGasless: _isGasless,
    };

    await setTransactionDataInLocal(smartAccountAddress, chainId, txnData);

    setProgress(100);
    setFillStarted(false);

    MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(transactionGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: transactionGas.tokenName,
            contractAddress: transactionGas.tokenAddress,
            value: transactionGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      transactionHash: transactionDetails.receipt.transactionHash,
      transactionReceipt: transactionDetails,
      transactions: transactionData,
    });

    const data = {
      address: smartAccountAddress,
      chainId: chainId.toString(),
      transactionHash: transactionDetails.receipt.transactionHash,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      receipt: transactionDetails,
      transactions: [transactionData],
    };

    saveCompletedTxn({
      data,
      address:
        transactionData.from?.toLowerCase() ||
        smartAccountAddress?.toLowerCase(),
    });

    return transactionDetails;
  };

  const sendGaslessTransaction = async (
    gaslessTransactionOp: Partial<UserOperationStruct>,
  ) => {
    try {
      MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Broadcasted, {
        transactionId,
        gasFeeType: "Gasless",
        gasFeeAsset: null,
        chainId,
        transactions: transactionData,
      });

      let isValid = false;

      if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
        isValid = await biometricAuth(credId);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
        isValid = await biometricAuth(credId);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
        isValid = await verifyPassword();
        return;
      } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
        isValid = true;
      }

      if (!isValid) {
        handleReject("Authentication Failed");
        return;
      }

      setTransactionInProcess(true);
      setFillStarted(true);

      const transactionDetails = await sendTransaction(
        gaslessTransactionOp,
        true,
      );

      const response = {
        id: requestId,
        result: transactionDetails.receipt.transactionHash,
        jsonrpc: "2.0",
      };

      await wcInstance.respondSessionRequest({ topic, response });

      setTransactionDrawerDetails({
        transactionHash: transactionDetails.receipt.transactionHash,
        isError: false,
        data: transactionData,
      });

      setProgress(100);
      setFillStarted(false);

      setTimeout(() => setIsTransactionModalOpen(true), 500);
    } catch (e: any) {
      MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Completed, {
        transactionId,
        gasFeeType: "Gasless",
        gasFeeAsset: null,
        chainId,
        status: TRANSACTION_STATUS.TRANSACTION_FAILED,
        transactions: transactionData,
      });

      log("Error while sending gasless txn in Dapp Interaction : ", e, "error");

      const data = {
        address: smartAccountAddress,
        chainId: chainId.toString(),
        status: TRANSACTION_STATUS.TRANSACTION_FAILED,
        gasFeeType: "GASLESS",
        transactionId,
        transactions: [transactionData],
      };

      saveCompletedTxn({
        data,
        address: smartAccountAddress?.toLowerCase(),
      });

      const response = {
        id: requestId,
        jsonrpc: "2.0",
        error: {
          code: 5000,
          message: `Error while sending gasless txn: ${e.message}`,
        },
      };

      await wcInstance.respondSessionRequest({ topic, response });

      setProgress(100);
      setFillStarted(false);

      setTransactionDrawerDetails({
        transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
        isError: true,
        data: e,
      });

      setTimeout(() => setIsTransactionModalOpen(true), 500);
    }
  };

  const sendBatchTransaction = async (isReject?: boolean) => {
    if (isReject) {
      handleReject(null);
      return;
    }

    try {
      MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Broadcasted, {
        transactionId,
        gasFeeType: checkIsNativeToken(transactionGas.tokenAddress)
          ? "Coin"
          : "Erc20",
        gasFeeAsset: {
          name: transactionGas.tokenName,
          contractAddress: transactionGas.tokenAddress,
          value: transactionGas.tokenGasValue,
        },
        chainId,
        transactions: transactionData,
      });

      let isValid = false;

      if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
        isValid = await biometricAuth(credId);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
        isValid = await biometricAuth(credId);
      } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
        isValid = await verifyPassword();
        return;
      } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
        isValid = true;
      }

      if (!isValid) {
        handleReject("Authentication Failed");
        return;
      }

      setTransactionInProcess(true);
      setFillStarted(true);

      let finalUserOp: Partial<UserOperationStruct> = partialTransaction;

      if (userSettings?.isEoaSelected) {
        await sendEoaTransaction(finalUserOp, false);
      } else {
        const smartAccountProvider: BiconomySmartAccountV2 | null =
          await getSmartAccountProvider();

        if (!smartAccountProvider)
          throw new Error("Unable to initialize SC provider");

        if (!checkIsNativeToken(transactionGas.tokenAddress)) {
          finalUserOp = await constructFinalUserOp(
            smartAccountProvider,
            finalUserOp,
            transactionGas.tokenAddress,
          );
        }

        const transactionDetails = await sendTransaction(finalUserOp, false);

        const response = {
          id: requestId,
          result: transactionDetails.receipt.transactionHash,
          jsonrpc: "2.0",
        };

        await wcInstance.respondSessionRequest({ topic, response });

        setTransactionDrawerDetails({
          transactionHash: transactionDetails.receipt.transactionHash,
          isError: false,
          data: transactionDetails,
        });

        setProgress(100);
        setFillStarted(false);

        setTimeout(() => setIsTransactionModalOpen(true), 500);
      }
    } catch (e: any) {
      MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Completed, {
        transactionId,
        gasFeeType: checkIsNativeToken(transactionGas.tokenAddress)
          ? "Coin"
          : "Erc20",
        gasFeeAsset: {
          name: transactionGas.tokenName,
          contractAddress: transactionGas.tokenAddress,
          value: transactionGas.tokenGasValue,
        },
        chainId,
        status: TRANSACTION_STATUS.TRANSACTION_FAILED,
        transactions: transactionData,
      });

      log("Error while sending txn in Dapp Interaction : ", e, "error");

      const data = {
        address: userSettings?.isEoaSelected ? eoaAddress : smartAccountAddress,
        chainId: chainId.toString(),
        status: TRANSACTION_STATUS.TRANSACTION_FAILED,
        gasFeeType: "GAS",
        transactionId,
        transactions: [transactionData],
      };

      saveCompletedTxn({
        data,
        address: smartAccountAddress?.toLowerCase(),
      });

      setProgress(0);
      setFillStarted(false);
      const response = {
        id: requestId,
        jsonrpc: "2.0",
        error: { code: 5000, message: `Error while sending txn: ${e.message}` },
      };

      await wcInstance.respondSessionRequest({ topic, response });

      setProgress(100);
      setFillStarted(false);

      setTransactionDrawerDetails({
        transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
        isError: true,
        data: e,
      });

      setTimeout(() => setIsTransactionModalOpen(true), 500);
    }
  };

  const buildPartialTransaction = async (transferData: any) => {
    const address = userSettings?.isEoaSelected
      ? eoaAddress
      : smartAccountAddress;

    if (!isAddressSame(transferData?.from, address)) {
      handleReject("Not the correct signer address");
      return;
    }

    const transactions: any[] = [];
    const obj: any = {};

    obj.to = transferData.to;
    obj.value = transferData.value || "0";
    obj.from = transferData.from;
    obj.data = transferData.data || "0x";

    transactions.push(obj);
    const smartAccountProvider: BiconomySmartAccountV2 | null =
      await getSmartAccountProvider();

    if (!smartAccountProvider)
      throw new Error("Unable to initialize SC provider.");

    const partialUserOp: Partial<UserOperationStruct> =
      await smartAccountProvider.buildUserOp(transactions);

    setPartialTransaction(partialUserOp);
    getNativeAssetGas(partialUserOp, setNativeAssetGas);
  };

  const buildEoaPartialTransaction = async (transferData: any) => {
    const address = userSettings?.isEoaSelected
      ? eoaAddress
      : smartAccountAddress;

    if (!isAddressSame(transferData?.from, address)) {
      handleReject("Not the correct signer address");
      return;
    }

    const txn: any = {};

    txn.to = transferData.to;
    txn.value = transferData.value || "0";
    txn.from = transferData.from;
    txn.data = transferData.data || "0x";

    const partialUserOp: Partial<UserOperationStruct> = txn;

    setPartialTransaction(partialUserOp);
    getNativeAssetGasForEoa(provider, partialUserOp, setNativeAssetGas);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const shouldShowAd = () => {
    if (userSettings?.isEoaSelected) return false;

    if (chainDetails && !chainDetails?.isMainnet)
      if (developerMode) return false;

    return true;
  };

  async function buildAndSetPartialData() {
    if (
      transactionData &&
      // transactionData.data &&
      transactionData.from &&
      transactionData.to
      // transactionData.value
    ) {
      try {
        if (userSettings?.isEoaSelected) {
          buildEoaPartialTransaction(transactionData);
        } else {
          await buildPartialTransaction(transactionData);
        }
      } catch (e: any) {
        log(
          "Error while building partial txn : ",
          { e, msg: e?.message },
          "error",
        );

        const response = {
          id: requestId,
          jsonrpc: "2.0",
          error: {
            code: 5000,
            message: `Error while building partial txn: ${e.message}`,
          },
        };

        wcInstance.respondSessionRequest({ topic, response });

        setProgress(100);
        setFillStarted(false);

        setTransactionDrawerDetails({
          transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
          isError: true,
          data: e,
        });

        setTimeout(() => setIsTransactionModalOpen(true), 500);
      }
    }
  }

  useEffect(() => {
    const id = uuidv4();

    setTransactionId(id);
    if (partialTransaction.sender === "") buildAndSetPartialData();

    MixPanel.track(MIXPANEL_KEY.Dapp_Transaction_Initiated, {
      transactionId: id,
      chainId,
      transactions: transactionData,
    });
  }, [
    transactionData.data,
    transactionData.from,
    transactionData.to,
    transactionData.value,
    partialTransaction,
    isInitialized,
  ]);

  useEffect(() => {
    setIsLoading(true);
    if (
      isInitialized && // a error might occur
      partialTransaction.sender !== "" &&
      provider &&
      smartAccountAddress
    ) {
      setIsLoading(false);
    }
  }, [
    partialTransaction,
    partialTransaction.sender,
    isInitialized,
    smartAccountAddress,
    provider,
  ]);

  useEffect(() => {
    if (transaction) {
      setTransactionData(transaction);
    }
  }, [
    transactionData.data,
    transactionData.from,
    transactionData.to,
    transactionData.value,
  ]);

  return (
    <>
      <TransactionReview
        isLoading={isLoading}
        smartWalletAddress={smartWalletAddress}
        transactionData={transactionData}
        storeData={storeData}
        chainDetails={chainDetails}
        handleReject={handleReject}
        transactionId={transactionId}
        transactionInProcess={transactionInProcess}
        progress={progress}
        transactionGas={transactionGas}
        setTransactionGas={setTransactionGas}
        partialTransaction={partialTransaction}
        sendGaslessTransaction={sendGaslessTransaction}
        sendBatchTransaction={sendBatchTransaction}
        nativeAssetGas={nativeAssetGas}
        shouldShowAd={shouldShowAd}
        gasInUSD={gasInUSD}
        isVerifyPassModalOpen={isVerifyPassModalOpen}
        isVerifying={isVerifying}
        showPasswordError={showPasswordError}
      />

      <TransactionDrawer
        isOpen={isTransactionModalOpen}
        transactionDetails={transactionDrawerDetails}
      />
    </>
  );
}
