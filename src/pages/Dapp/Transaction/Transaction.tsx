import { useEffect, useState } from "react";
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
  log,
} from "../../../utils/helper";
import { SelectedTokenForGasDefault } from "../../../constants/TypesDefaults";
import { SelectedTokenForGasType } from "../../../constants/Types";
import { validateBiometric } from "../../../hooks/functional-hooks";
import arrowRight from "../../../assets/arrow-right.svg";
import GasManagement from "../../../components/GasManagement";

export default function SignatureRequest() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [transactionData, setTransactionData] = useState<any>({});
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [transactionGas, setTransactionGas] = useState<SelectedTokenForGasType>(
    SelectedTokenForGasDefault,
  );
  const [isGasless, setIsGasless] = useState<boolean>(false);

  const biometricAuth = validateBiometric();
  const devices = getItemFromStorage("devices");
  const dName = devices[0];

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

    // if (provider && smartAccountAddress) setIsLoading(false);
  }, [smartAccountAddress, smartWalletAddress]);

  const handleConfirm = async (_isGasless = false) => {
    log("This is gasless", _isGasless);
    if (
      transactionData?.from.toLowerCase() !==
      (SCW.toLowerCase() || smartAccountAddress.toLowerCase())
    ) {
      setTimeout(() => {
        handleReject("Not the correct signer address");
      }, 6000);
      return;
    }

    const isValid = await biometricAuth(dName.id);

    if (!isValid) {
      handleReject("Authentication Failed");
      return;
    }

    const transactions: any[] = [];
    const obj: any = {};

    obj.to = transactionData.to;
    obj.value = transactionData.value;
    obj.from = transactionData.from;
    obj.data = transactionData.data;

    transactions.push(obj);

    const partialUserOp = await smartAccountProvider.buildUserOp(transactions);
    let finalUserOp = partialUserOp;

    if (isGasless) {
      finalUserOp = await constructFinalUserOpForGasless(
        smartAccountProvider,
        finalUserOp,
        transactionGas.tokenAddress,
      );
    } else if (!checkIsNativeToken(transactionGas.tokenAddress)) {
      finalUserOp = await constructFinalUserOp(
        smartAccountProvider,
        finalUserOp,
        transactionGas.tokenAddress,
      );
    }

    try {
      const userOpResponse = await smartAccountProvider.sendUserOp(finalUserOp);

      const transactionDetails = await userOpResponse.wait();

      log("Transaction Details : ", transactionDetails, "success");
      EthProvider.onAccept(transactionDetails);
    } catch (e: any) {
      log("Error while sending batch txn : ", { e, msg: e.message }, "error");
      EthProvider.onCancel(e.message);
    }
  };

  return (
    <div className="text-white">
      {/* <div className="flex items-center">
        <div className="flex-grow text-sm p-1">
          <p className="text-center">1 of 2</p>
          <p className="text-center">requests waiting to be acknowledged</p>
        </div>
        <div>
          <img className="h-6 w-6" src={angle-right} alt="angleRight" />
        </div>
      </div> */}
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
        {/* {isNetworkBusy && (
          <div className=" flex gap-1 border-yellow-400 rounded border-l-2  p-2 bg-[#454130] mb-2">
            <img src={warningYellow} className="h-4 w-4" alt="warning" />
            <p className="">
              Network is busy. Gas prices are high and estimates are less
              accurate.
            </p>
          </div>
        )} */}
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

        {/* {gasNotEnoughTxn && (
          <div className=" flex  gap-1 rounded border-l-2 p-2 border-red-600 bg-[#402a2f]">
            <img src={warningRed} className="h-4 w-4" alt="warning" />
            <p>
              You do not have enough {chainDetails.nativeAsset} in your account to pay for
              transaction fees on Sepolia network. Deposit {chainDetails.nativeAsset} from
              another account.
            </p>
          </div>
        )} */}
      </div>

      <GasManagement
        transactionInProcess={false}
        selectedTokenForGas={transactionGas}
        setSelectedTokenForGas={setTransactionGas}
        isTransactionGasless={() => setIsGasless(false)}
        sendGaslessTransaction={(_isGasless) => handleConfirm(_isGasless)}
        transferDataList={[transactionData]}
        isDappTransaction={true}
        statusOfAd={() => setIsGasless(false)}
        isAdModalOpen={false}
      />
      <div className="flex pt-0 p-4 pb-2 gap-4">
        <button
          onClick={() => handleReject(null)}
          className="flex-grow border p-2 rounded"
        >
          Reject
        </button>
        <button
          onClick={() => handleConfirm(false)}
          className="flex-grow border p-2 rounded"
        >
          Confirm
        </button>
      </div>
      {/* <p onClick={handleRejectAll} className="text-center text-sm">
        REJECT 2 TRANSACTIONS
      </p> */}
    </div>
  );
}
