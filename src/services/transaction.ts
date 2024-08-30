import { ethers, BigNumber } from "ethers";
import { toast } from "react-hot-toast";
import { BiconomySmartAccountV2, UserOperationStruct } from "@biconomy/account";

import {
  getRawTransactionObject,
  constructTransactionData,
  constructFinalUserOp,
  log,
  checkIsNativeToken,
  getNativeAssetGas,
  getExplorerTxUrl,
  setTransactionDataInLocal,
  formatDateFromTimestamp,
  formatUnixTimestamp,
  getNativeAssetGasForEoa,
  getEoaSigner,
} from "../utils/helper";
import { saveCompletedTxn } from "../utils/api";

import {
  MIXPANEL_KEY,
  TRANSACTION_ERROR,
  TRANSACTION_STATUS,
  DEVICE_AUTH_TYPE,
} from "../constants/Enums";
import {
  SendEoaTransactionParams,
  TransferStateType,
  RawTransactionObjectType,
  TransactionData,
  SendSCGaslessTransactionParams,
  SendBatchTransactionParams,
  SendSCTransactionParams,
  BuildPartialTransactionParams,
  BuildEoaPartialTransactionParams,
} from "../constants/Types";
import MixPanel from "../utils/MixPanel";

export const sendEoaTransaction = async ({
  //   transactionType,
  finalUserOp,
  _isGasless,
  eoaAddress,
  eoaPrivateKey,
  provider,
  chainId,
  transferDataList,
  setProgress,
  setFillStarted,
  setTransactionDrawerDetails,
  transactionId,
  selectedTokenForGas,
  setIsTransactionModalOpen,
}: SendEoaTransactionParams) => {
  try {
    const signer = getEoaSigner(eoaPrivateKey, provider);

    finalUserOp.value = BigNumber.from(finalUserOp?.value);

    const tx = await signer.sendTransaction(finalUserOp);
    const transactionDetails = await tx.wait(2);
    const currentTimestamp: number = Math.floor(Date.now() / 1000);
    const explorerUrl: string = getExplorerTxUrl(chainId);
    const rawTransaction: RawTransactionObjectType[] = [];

    transferDataList.forEach((data: TransferStateType) => {
      const obj = getRawTransactionObject(data, eoaAddress);

      obj.forEach((element: any) => {
        rawTransaction.push(element);
      });
    });

    for (let i = 0; i < rawTransaction.length; i += 1) {
      const currentAmount: string =
        rawTransaction[i]?.args[1]?.toString() ||
        rawTransaction[i]?.value?.toString() ||
        "0";
      const formattedAmount: string = ethers.utils
        .formatUnits(currentAmount, rawTransaction[i]?.decimal)
        .toString();

      const transactionData: TransactionData = {
        date: formatDateFromTimestamp(currentTimestamp),
        time: formatUnixTimestamp(currentTimestamp),
        transaction_id: transactionDetails.transactionHash,
        from_address: transactionDetails.from,
        to_address: rawTransaction[i].to,
        nonce: tx.nonce.toString(),
        amount: formattedAmount.toString(),
        gas_used: transactionDetails.gasUsed.toString(),
        label: `Sent ${
          rawTransaction[i]?.tokenSymbol || rawTransaction[i]?.nftName
        }`,
        status: transactionDetails.status ? "1" : "0",
        explorer: explorerUrl,
        isGasless: _isGasless,
      };

      // eslint-disable-next-line no-await-in-loop
      await setTransactionDataInLocal(
        transactionDetails.from || eoaAddress,
        chainId,
        transactionData,
      );
    }

    setProgress(100);
    setFillStarted(false);

    setTransactionDrawerDetails({
      transactionHash: transactionDetails.transactionHash,
      isError: false,
      data: transactionDetails,
    });

    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: selectedTokenForGas.tokenName,
            contractAddress: selectedTokenForGas.tokenAddress,
            value: selectedTokenForGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      transactionHash: transactionDetails.transactionHash,
      transactionReceipt: transactionDetails,
      transactions: transferDataList,
    });

    const data = {
      address: transactionDetails.from,
      chainId: chainId.toString(),
      transactionHash: transactionDetails.transactionHash,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      receipt: transactionDetails,
      transactions: transferDataList,
    };

    saveCompletedTxn({
      data,
      address:
        transactionDetails.from?.toLowerCase() || eoaAddress?.toLowerCase(),
    });

    setTimeout(() => setIsTransactionModalOpen(true), 500);
  } catch (e) {
    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: selectedTokenForGas.tokenName,
            contractAddress: selectedTokenForGas.tokenAddress,
            value: selectedTokenForGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_FAILED,
      transactions: transferDataList,
    });

    const data = {
      address: eoaAddress,
      chainId: chainId.toString(),
      status: TRANSACTION_STATUS.TRANSACTION_FAILED,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      transactions: transferDataList,
    };

    saveCompletedTxn({
      data,
      address: eoaAddress?.toLowerCase(),
    });

    log("Error while sending batch txn : ", e, "error");
    setTransactionDrawerDetails({
      transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
      isError: true,
      data: e,
    });
    setProgress(0);
    setFillStarted(false);
    setIsTransactionModalOpen(true);
  }
};

export const sendSCTransaction = async ({
  //   transactionType,
  finalUserOp,
  _isGasless,
  chainId,
  transferDataList,
  smartAccountAddress,
  SCW,
  transactionId,
  selectedTokenForGas,
  getSmartAccountProvider,
  setFillStarted,
  setTransactionDrawerDetails,
  setProgress,
  setIsTransactionModalOpen,
}: SendSCTransactionParams) => {
  try {
    const smartAccountProvider: BiconomySmartAccountV2 | null =
      await getSmartAccountProvider();

    if (!smartAccountProvider) throw new Error("Provider not found");

    const userOpResponse = await smartAccountProvider.sendUserOp(finalUserOp);
    const transactionDetails = await userOpResponse.wait();
    const currentTimestamp: number = Math.floor(Date.now() / 1000);

    const explorerUrl: string = getExplorerTxUrl(chainId);

    const rawTransaction: RawTransactionObjectType[] = [];

    transferDataList.forEach((data: TransferStateType) => {
      const obj = getRawTransactionObject(data, smartAccountAddress);

      obj.forEach((element: any) => {
        rawTransaction.push(element);
      });
    });

    for (let i = 0; i < rawTransaction.length; i += 1) {
      const currentAmount: string =
        rawTransaction[i]?.args[1]?.toString() ||
        rawTransaction[i]?.value?.toString() ||
        "0";
      const formattedAmount: string = ethers.utils
        .formatUnits(currentAmount, rawTransaction[i]?.decimal)
        .toString();

      const transactionData: TransactionData = {
        date: formatDateFromTimestamp(currentTimestamp),
        time: formatUnixTimestamp(currentTimestamp),
        transaction_id: transactionDetails.receipt.transactionHash,
        from_address: SCW || smartAccountAddress,
        to_address: rawTransaction[i].to,
        nonce: `${finalUserOp.nonce}`,
        amount: formattedAmount.toString(),
        gas_used: transactionDetails.actualGasUsed,
        label: `Sent ${
          rawTransaction[i]?.tokenSymbol || rawTransaction[i]?.nftName
        }`,
        status: transactionDetails.success ? "1" : "0",
        explorer: explorerUrl,
        isGasless: _isGasless,
      };

      // eslint-disable-next-line no-await-in-loop
      await setTransactionDataInLocal(
        SCW || smartAccountAddress,
        chainId,
        transactionData,
      );
    }

    setProgress(100);
    setFillStarted(false);

    setTransactionDrawerDetails({
      transactionHash: transactionDetails.receipt.transactionHash,
      isError: false,
      data: transactionDetails,
    });

    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: selectedTokenForGas.tokenName,
            contractAddress: selectedTokenForGas.tokenAddress,
            value: selectedTokenForGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      transactionHash: transactionDetails.receipt.transactionHash,
      transactionReceipt: transactionDetails,
      transactions: transferDataList,
    });

    const data = {
      address: SCW || smartAccountAddress,
      chainId: chainId.toString(),
      transactionHash: transactionDetails.receipt.transactionHash,
      status: TRANSACTION_STATUS.TRANSACTION_SUCCESS,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      receipt: transactionDetails,
      transactions: transferDataList,
    };

    saveCompletedTxn({
      data,
      address: SCW?.toLowerCase() || smartAccountAddress?.toLowerCase(),
    });

    setTimeout(() => setIsTransactionModalOpen(true), 500);
  } catch (e) {
    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      // eslint-disable-next-line no-nested-ternary
      gasFeeType: _isGasless
        ? "Gasless"
        : checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: _isGasless
        ? null
        : {
            name: selectedTokenForGas.tokenName,
            contractAddress: selectedTokenForGas.tokenAddress,
            value: selectedTokenForGas.tokenGasValue,
          },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_FAILED,
      transactions: transferDataList,
    });

    const data = {
      address: SCW || smartAccountAddress,
      chainId: chainId.toString(),
      status: TRANSACTION_STATUS.TRANSACTION_FAILED,
      gasFeeType: _isGasless ? "GASLESS" : "GAS",
      transactionId,
      transactions: transferDataList,
    };

    saveCompletedTxn({
      data,
      address: SCW?.toLowerCase() || smartAccountAddress?.toLowerCase(),
    });

    log("Error while sending batch txn : ", e, "error");
    setTransactionDrawerDetails({
      transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
      isError: true,
      data: e,
    });
    setProgress(0);
    setFillStarted(false);
    setIsTransactionModalOpen(true);
  }
};

export const sendBatchTransactionService = async ({
  transactionType,
  transactionId,
  partialTransaction,
  selectedTokenForGas,
  userSettings,
  chainId,
  transferDataList,
  eoaAddress,
  eoaPrivateKey,
  provider,
  walletAuthType,
  credId,
  smartAccountAddress,
  SCW,
  getSmartAccountProvider,
  biometricAuth,
  verifyPassword,
  setAuthError,
  setTransactionInProcess,
  setFillStarted,
  setTransactionDrawerDetails,
  setProgress,
  setIsTransactionModalOpen,
}: SendBatchTransactionParams) => {
  try {
    MixPanel.track(MIXPANEL_KEY.Transaction_Broadcasted, {
      transactionId,
      gasFeeType: checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: {
        name: selectedTokenForGas.tokenName,
        contractAddress: selectedTokenForGas.tokenAddress,
        value: selectedTokenForGas.tokenGasValue,
      },
      chainId,
      transactions: transferDataList,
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
      setAuthError("Authentication Failed");
      return;
    }

    setTransactionInProcess(true);
    setFillStarted(true);

    let finalUserOp: Partial<UserOperationStruct> = partialTransaction;

    if (userSettings?.isEoaSelected) {
      await sendEoaTransaction({
        transactionType,
        finalUserOp,
        _isGasless: false,
        eoaAddress,
        eoaPrivateKey,
        provider,
        chainId,
        transferDataList,
        setProgress,
        setFillStarted,
        setTransactionDrawerDetails,
        transactionId,
        selectedTokenForGas,
        setIsTransactionModalOpen,
      });
    } else {
      const smartAccountProvider: BiconomySmartAccountV2 | null =
        await getSmartAccountProvider();

      if (!smartAccountProvider)
        throw new Error("Unable to initialize SC provider");

      if (!checkIsNativeToken(selectedTokenForGas.tokenAddress)) {
        finalUserOp = await constructFinalUserOp(
          smartAccountProvider,
          finalUserOp,
          selectedTokenForGas.tokenAddress,
        );
      }

      await sendSCTransaction({
        transactionType,
        finalUserOp,
        _isGasless: false,
        chainId,
        transferDataList,
        smartAccountAddress,
        SCW,
        transactionId,
        selectedTokenForGas,
        getSmartAccountProvider,
        setFillStarted,
        setTransactionDrawerDetails,
        setProgress,
        setIsTransactionModalOpen,
      });
    }
  } catch (e) {
    toast.error("Transaction was cancelled.");

    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      gasFeeType: checkIsNativeToken(selectedTokenForGas.tokenAddress)
        ? "Coin"
        : "Erc20",
      gasFeeAsset: {
        name: selectedTokenForGas.tokenName,
        contractAddress: selectedTokenForGas.tokenAddress,
        value: selectedTokenForGas.tokenGasValue,
      },
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_CANCELLED,
      transactions: transferDataList,
    });

    log("Error while making txn : ", e, "error");
    setTransactionDrawerDetails({
      transactionHash: TRANSACTION_ERROR.TRANSACTION_CANCELLED,
      isError: true,
      data: e,
    });
    setProgress(0);
    setFillStarted(false);
    setIsTransactionModalOpen(true);
  }
};

export const sendGaslessTransactionService = async ({
  transactionType,
  gaslessTransactionOp,
  transactionId,
  chainId,
  transferDataList,
  walletAuthType,
  credId,
  SCW,
  smartAccountAddress,
  selectedTokenForGas,
  biometricAuth,
  verifyPassword,
  setAuthError,
  setTransactionInProcess,
  setFillStarted,
  getSmartAccountProvider,
  setTransactionDrawerDetails,
  setProgress,
  setIsTransactionModalOpen,
}: SendSCGaslessTransactionParams) => {
  try {
    MixPanel.track(MIXPANEL_KEY.Transaction_Broadcasted, {
      transactionId,
      gasFeeType: "Gasless",
      gasFeeAsset: null,
      chainId,
      transactions: transferDataList,
    });

    let isValid = false;

    if (walletAuthType === DEVICE_AUTH_TYPE.BOTH) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSKEY) {
      isValid = await biometricAuth(credId);
    } else if (walletAuthType === DEVICE_AUTH_TYPE.PASSWORD) {
      isValid = await verifyPassword();
    } else if (walletAuthType === DEVICE_AUTH_TYPE.NONE) {
      isValid = true;
    }

    if (!isValid) {
      setAuthError("Authentication Failed");
      return;
    }

    setTransactionInProcess(true);
    setFillStarted(true);

    await sendSCTransaction({
      transactionType,
      finalUserOp: gaslessTransactionOp,
      _isGasless: true,
      chainId,
      transferDataList,
      smartAccountAddress,
      SCW,
      transactionId,
      selectedTokenForGas,
      getSmartAccountProvider,
      setFillStarted,
      setTransactionDrawerDetails,
      setProgress,
      setIsTransactionModalOpen,
    });
  } catch (e) {
    toast.error("Gasless Transaction was cancelled.");

    MixPanel.track(MIXPANEL_KEY.Transaction_Completed, {
      transactionId,
      gasFeeType: "Gasless",
      gasFeeAsset: null,
      chainId,
      status: TRANSACTION_STATUS.TRANSACTION_CANCELLED,
      transactions: transferDataList,
    });

    const data = {
      address: SCW || smartAccountAddress,
      chainId: chainId.toString(),
      status: TRANSACTION_STATUS.TRANSACTION_CANCELLED,
      gasFeeType: "GASLESS",
      transactionId,
      transactions: transferDataList,
    };

    saveCompletedTxn({
      data,
      address: SCW?.toLowerCase() || smartAccountAddress?.toLowerCase(),
    });

    log("Error while making gasless txn : ", e, "error");
    setTransactionDrawerDetails({
      transactionHash: TRANSACTION_ERROR.TRANSACTION_CANCELLED,
      isError: true,
      data: e,
    });
    setProgress(0);
    setFillStarted(false);
    setIsTransactionModalOpen(true);
  }
};

export const buildPartialTransactionService = async ({
  transferData,
  smartAccountAddress,
  getSmartAccountProvider,
  setPartialTransaction,
  setNativeAssetGas,
}: BuildPartialTransactionParams) => {
  const rawTransaction: any[] = [];

  transferData.forEach((data: TransferStateType) => {
    const obj = getRawTransactionObject(data, smartAccountAddress);

    obj.forEach((element: any) => {
      rawTransaction.push(element);
    });
  });

  const txns = constructTransactionData(rawTransaction);

  const smartAccountProvider: BiconomySmartAccountV2 | null =
    await getSmartAccountProvider();

  if (!smartAccountProvider)
    throw new Error("Unable to initialize SC provider");

  const partialUserOp: Partial<UserOperationStruct> =
    await smartAccountProvider.buildUserOp(txns);

  setPartialTransaction(partialUserOp);
  getNativeAssetGas(partialUserOp, setNativeAssetGas);
};

export const buildEoaPartialTransactionService = async ({
  transferData,
  eoaAddress,
  provider,
  setPartialTransaction,
  setNativeAssetGas,
}: BuildEoaPartialTransactionParams) => {
  const rawTransaction: any[] = [];

  transferData.forEach((data: TransferStateType) => {
    const obj = getRawTransactionObject(data, eoaAddress);

    obj.forEach((element: any) => {
      rawTransaction.push(element);
    });
  });

  const txns = constructTransactionData(rawTransaction);

  const partialUserOp: Partial<UserOperationStruct> = txns[0];

  setPartialTransaction(partialUserOp);

  getNativeAssetGasForEoa(provider, partialUserOp, setNativeAssetGas);
};
