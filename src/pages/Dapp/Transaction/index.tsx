import { useEffect, useState } from "react";
import { UserOperation } from "@biconomy/core-types";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../../context/ConfigProvider";
import {
  checkIsNativeToken,
  constructFinalUserOp,
  constructFinalUserOpForGasless,
  generateAddressIcon,
  getChainDetails,
  getItemFromStorage,
  getShortDisplayString,
  initialSelectedTokenForGas,
  log,
  getNativeAssetGas,
  getDevicesFromStorage,
  getActiveDevice,
} from "../../../utils/helper";
import {
  SelectedTokenForGasDefault,
  DeviceDefault,
} from "../../../constants/TypesDefaults";
import { SelectedTokenForGasType, DeviceType } from "../../../constants/Types";
import { validateBiometric } from "../../../hooks/functional-hooks";
import arrowRight from "../../../assets/arrow-right-white.svg";
import GasManagement from "../../../components/GasManagement";

export default function SignatureRequest() {
  const [isButtonLoading, setIsButtonLoading] = useState<boolean>(false);
  const [partialTransaction, setPartialTransaction] = useState<
    Partial<UserOperation>
  >({ sender: "" });
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [transactionData, setTransactionData] = useState<any>({});
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isGasless, setIsGasless] = useState<boolean>(false);

  const biometricAuth = validateBiometric();
  const devices = getDevicesFromStorage();
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);

  const {
    smartAccountProvider,
    getSmartWalletHandler,
    smartAccountAddress,
    init,
  } = useConfig();
  const item = getItemFromStorage("smartAccount");
  const chainIDFromStorage = getItemFromStorage("network");

  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);
  const chainDetails = getChainDetails(chainIDFromStorage);
  const storeData: any = Store.getState();

  const [transactionGas, setTransactionGas] = useState<SelectedTokenForGasType>(
    chainId
      ? initialSelectedTokenForGas(chainId)
      : SelectedTokenForGasDefault(chainId),
  );
  const [nativeAssetGas, setNativeAssetGas] = useState<string>("loading");

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  useEffect(() => {
    const data: any = Store.getTempState();

    log("SignatureRequest useEffect", { data, transactionData });
    if (data)
      setTransactionData({
        ...data.transactionData,
      });
  }, [
    transactionData.data,
    transactionData.from,
    transactionData.to,
    transactionData.value,
  ]);

  const handleReject = (reason: string | null = null) => {
    EthProvider.onCancel(reason);
  };

  useEffect(() => {
    async function initializeSmartWallet() {
      if (!smartAccountAddress) {
        init(chainId);
      }
    }

    setSmartWalletAddress(SCW || smartAccountAddress);

    initializeSmartWallet();
    getSmartWalletHandler();
    getNativeAssetGas(partialTransaction, setNativeAssetGas);

    // if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  const handleConfirm = async (_isGasless = false) => {
    try {
      if (
        transactionData?.from.toLowerCase() !==
        (SCW.toLowerCase() || smartAccountAddress.toLowerCase())
      ) {
        setTimeout(() => {
          handleReject("Not the correct signer address");
        }, 6000);
        return;
      }

      const isValid = await biometricAuth(activeDevice.id);

      if (!isValid) {
        handleReject("Authentication Failed");
        return;
      }

      let finalUserOp = partialTransaction;

      if (_isGasless) {
        finalUserOp = await constructFinalUserOpForGasless(
          smartAccountProvider,
          finalUserOp,
        );
      } else if (!checkIsNativeToken(transactionGas.tokenAddress)) {
        finalUserOp = await constructFinalUserOp(
          smartAccountProvider,
          finalUserOp,
          transactionGas.tokenAddress,
        );
      }

      try {
        const userOpResponse = await smartAccountProvider.sendUserOp(
          finalUserOp,
        );

        const transactionDetails = await userOpResponse.wait();

        log("Transaction Details : ", transactionDetails, "success");
        EthProvider.onAccept(transactionDetails);
      } catch (e: any) {
        log("Error while sending batch txn : ", { e, msg: e.message }, "error");
        EthProvider.onCancel(e.message);
      }
    } catch (e: any) {
      log("Error while sending dapp txn : ", { e, msg: e.message }, "error");
      EthProvider.onCancel(e.message);
    }
  };

  const buildPartialTransaction = async (transferData: any) => {
    const transactions: any[] = [];
    const obj: any = {};

    obj.to = transferData.to;
    obj.value = transferData.value || "0";
    obj.from = transferData.from;
    obj.data = transferData.data || "0x";

    transactions.push(obj);

    const partialUserOp: Partial<UserOperation> =
      await smartAccountProvider.buildUserOp(transactions);

    setPartialTransaction(partialUserOp);
    getNativeAssetGas(partialUserOp, setNativeAssetGas);
  };

  useEffect(() => {
    async function buildAndSetPartialData() {
      if (
        transactionData &&
        transactionData.data &&
        transactionData.from &&
        transactionData.to &&
        transactionData.value
      ) {
        try {
          await buildPartialTransaction(transactionData);
        } catch (e: any) {
          log(
            "Error while building partial txn : ",
            { e, msg: e?.message },
            "error",
          );
        }
      }
    }

    buildAndSetPartialData();
  }, [
    transactionData.data,
    transactionData.from,
    transactionData.to,
    transactionData.value,
  ]);

  return (
    <div className="text-white">
      <hr className="border-slate-600" />

      <div className="flex justify-end p-2">
        <p className="w-min whitespace-nowrap p-1 px-2 border rounded-full">
          {chainDetails.name}
        </p>
      </div>
      <hr className="border-slate-600" />

      <div className="flex justify-around items-center p-1">
        <div className="flex gap-2 items-center">
          <img
            className="h-6 w-6"
            src={generateAddressIcon(SCW || smartWalletAddress)}
            alt="profile"
          />
          <p>{getShortDisplayString(SCW || smartWalletAddress)}</p>
        </div>
        <div className="p-1 border rounded-full">
          <img className="h-5 w-5" src={arrowRight} alt="arrowRight" />
        </div>
        <div className="flex gap-2 items-center">
          <img
            className="h-6 w-6"
            src={generateAddressIcon(transactionData.to)}
            alt="profile"
          />
          <p>{getShortDisplayString(transactionData.to)}</p>
        </div>
      </div>
      <hr className="border-slate-600" />

      <div className="py-2 px-4">
        <p className="mb-2">{storeData?.connect_origin}</p>
        <p className="p-1 w-min whitespace-nowrap border rounded-sm">
          CONTRACT INTERACTION
        </p>
      </div>
      <hr className="border-slate-600" />
      <div>
        <button className="p-2">DETAILS</button>
        <button>DATA</button>
      </div>
      <hr className="border-slate-600" />

      <div className="p-3">
        <p className="mb-2 text-right">{"Market >"}</p>

        <div className="flex justify-between">
          <p className="font-bold text-lg">{"Amount"}</p>
          <div className="flex flex-col justify-end mb-2">
            <p className="text-right">{transactionData.value || 0}</p>
            <p>
              {transactionData.value || 0} {chainDetails.nativeAsset}
            </p>
          </div>
        </div>

        <div className="flex justify-between">
          <p className="font-bold text-lg">{"Gas (estimated)"}</p>
          <div className="flex flex-col justify-end mb-2">
            <p className="text-right">{transactionGas.tokenGasValue}</p>
            <p>
              {transactionGas.tokenGasValue} {transactionGas.tokenSymbol}
            </p>
          </div>
        </div>

        <div className="flex justify-between">
          <p className="text-green-700">{"Likely in <30 seconds"}</p>
          <p>
            Max fee: {transactionGas.tokenGasValue} {transactionGas.tokenSymbol}
          </p>
        </div>

        <hr className=" border-slate-600 mb-2" />
        <div className="flex justify-between">
          <p className="font-bold text-lg">Total</p>
          <div className="flex flex-col justify-end">
            <p className="text-right">{transactionGas.tokenGasValue}</p>
            <p>
              {transactionGas.tokenGasValue} {transactionGas.tokenSymbol}
            </p>
          </div>
        </div>

        <div className="flex justify-between mb-2">
          <p>Amount + gas fee</p>
          {transactionGas.tokenSymbol.toLowerCase() ===
          chainDetails.nativeAsset.toLowerCase() ? (
            <p>
              Max amount:{" "}
              {transactionData.value || 0 + transactionGas.tokenGasValue}{" "}
              {chainDetails.nativeAsset}
            </p>
          ) : (
            <p>
              Max amount: {transactionData.value || 0}{" "}
              {chainDetails.nativeAsset} + {transactionGas.tokenGasValue}{" "}
              {transactionGas.tokenSymbol}
            </p>
          )}
        </div>
      </div>

      <GasManagement
        transactionInProcess={false}
        selectedTokenForGas={transactionGas}
        setSelectedTokenForGas={setTransactionGas}
        isTransactionGasless={(_isGasless) => {
          setIsGasless(_isGasless);
          log("Please remove this", setIsButtonLoading);
        }}
        sendGaslessTransaction={(_isGasless) => handleConfirm(_isGasless)}
        transferDataList={[transactionData]}
        isDappTransaction={true}
        statusOfAd={() => setIsGasless(true)}
        isAdModalOpen={false}
        nativeAssetGas={nativeAssetGas}
      />
      <div className="flex pt-0 p-4 pb-2 gap-4">
        <button
          onClick={() => handleReject(null)}
          className="flex-grow border p-2 rounded"
        >
          Reject
        </button>
        <button
          disabled={isButtonLoading}
          onClick={() => handleConfirm(false)}
          className="flex-grow border p-2 rounded"
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
