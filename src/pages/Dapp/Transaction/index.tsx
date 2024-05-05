import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import localforage from "localforage";
import { useRecoilState } from "recoil";
import { UserOperation } from "@biconomy/core-types";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../../context/ConfigProvider";
import {
  checkIsNativeToken,
  constructFinalUserOp,
  constructFinalUserOpForGasless,
  generateAddressIcon,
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
import PageTitle from "../../../components/PageTitle";
import { PAGE_TITLE_BUTTON_TYPE } from "../../../constants/Enums";
import { supportedChainsState } from "../../../state/SupportedChainsState";
import * as Config from "../../../config/env";

export default function Transaction() {
  const navigate = useNavigate();
  const [supportedChains] = useRecoilState(supportedChainsState);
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
  const chainDetails = supportedChains.find(
    (chain) => chain.chainId === chainId,
  )
    ? supportedChains.find((chain) => chain.chainId === chainId)
    : supportedChains.find(
        (chain) => chain.chainId === Config.DEFAULT_NETWORK.CHAINID,
      );

  const storeData: any = Store.getState();

  const [transactionGas, setTransactionGas] = useState<SelectedTokenForGasType>(
    chainId
      ? initialSelectedTokenForGas(chainId)
      : SelectedTokenForGasDefault(chainId),
  );
  const [nativeAssetGas, setNativeAssetGas] = useState<string>("loading");

  const [developerMode, setDeveloperMode] = useState(false);

  useEffect(() => {
    async function getDeveloperOptions() {
      const isActive: boolean =
        (await localforage.getItem("DeveloperMode")) || false;

      setDeveloperMode(isActive);
    }
    getDeveloperOptions();
  });

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  useEffect(() => {
    const data: any = Store.getTempState();

    log("Transaction useEffect", { data, transactionData });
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const shouldShowAd = () => {
    if (chainDetails && !chainDetails?.isMainnet)
      if (developerMode) return false;

    return true;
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
    <div>
      <PageTitle
        title="Review"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        leftButtonToolTip=""
        leftButtonToolTipCss=""
        leftDestinationRoute=""
        isLeftButtonDisabled={true}
        rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
        rightButtonToolTip="Cancel"
        rightButtonToolTipCss="fixed top-0 right-5 bg-secondary-bg text-white border-black"
        isRightButtonDisabled={false}
        onRightButtonClick={() => navigate("/")}
      />

      <div className="flex justify-around items-center p-1">
        <div className="flex gap-2 items-center">
          <img
            className="h-6 w-6"
            src={generateAddressIcon(SCW || smartWalletAddress)}
            alt="profile"
          />
          <p>{getShortDisplayString(SCW || smartWalletAddress)}</p>
        </div>
        <div className="p-1 border-2 rounded-full">
          <img className="h-4 w-4" src={arrowRight} alt="arrowRight" />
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

      <hr className="border border-slate-800 my-2" />

      <div className="flex items-center justify-between mt-2 px-2">
        <div className="w-fit py-2">
          <p className="text-sm">{storeData?.connect_origin}</p>
          <p className="px-3 py-1 mt-2 border text-slate-400 border-slate-400 rounded text-sm">
            CONTRACT INTERACTION
          </p>
        </div>
        <div className="flex flex-grow items-center justify-center">
          <img
            className="h-10 w-10 "
            src={chainDetails?.coinUri}
            alt="profile"
          />
        </div>
      </div>

      <hr className="border border-dashed border-slate-800 my-2" />

      <div className="px-2 mt-4 overflow-y-scroll max-h-[238px]">
        <div className="flex items-center justify-between gap-4">
          <p>Data</p>
          <textarea
            className="px-2 py-1 rounded text-left border-[0.5px] bg-transparent"
            disabled
            placeholder="0x"
            value={transactionData?.data}
          />
        </div>

        <div className="flex text-right items-center justify-between mt-4">
          <p className="">Amount</p>
          <div className="flex gap-2 flex-col">
            <p>{transactionData.value || 0}</p>
            <p>
              {transactionData.value || 0} {chainDetails?.nativeAsset}
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 w-full left-0 mb-2">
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
        <div className="flex p-4 py-2 gap-4">
          <button
            onClick={() => handleReject(null)}
            className="w-[46%] flex-grow  border hover:border-gray-500 p-2 rounded"
          >
            Reject
          </button>
          <button
            disabled={isButtonLoading}
            onClick={() => handleConfirm(false)}
            className="w-[46%] flex-grow bg-gray-300 hover:bg-gray-500 text-black p-2 rounded"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
