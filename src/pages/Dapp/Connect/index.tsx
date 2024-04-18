import { useEffect, useState } from "react";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import { useConfig } from "../../../context/ConfigProvider";
import {
  getItemFromStorage,
  getShortDisplayString,
  getChainDetails,
  getDevicesFromStorage,
  getActiveDevice,
} from "../../../utils/helper";
import {
  validateBiometric,
  useCoinBalance,
} from "../../../hooks/functional-hooks";
import angle from "../../../assets/angle-right.svg";
import eye from "../../../assets/eye.svg";
import { DeviceDefault } from "../../../constants/TypesDefaults";
import { DeviceType } from "../../../constants/Types";

type ConnectRequestDataType = {
  connect_title: string | null;
  connect_origin: string | null;
};

export default function DappConnect() {
  const [smartWalletAddress, setSmartWalletAddress] = useState<string>("");
  const [dappData, setDappData] = useState<ConnectRequestDataType>({
    connect_title: null,
    connect_origin: null,
  });
  const biometricAuth = validateBiometric();
  const devices = getDevicesFromStorage();
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);

  const { getSmartWalletHandler, smartAccountAddress, init } = useConfig();
  const item = getItemFromStorage("smartAccount");
  const chainIDFromStorage = getItemFromStorage("network");

  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);

  const chainDetails = getChainDetails(chainIDFromStorage);

  const { balance } = useCoinBalance(
    SCW || smartAccountAddress,
    true,
    chainDetails.wssRpc,
  );

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  useEffect(() => {
    const data: any = Store.getTempState();

    // log("Connect dapp request useEffect", { data, dappData });
    if (data)
      setDappData({
        connect_title: data.connect_title,
        connect_origin: data.connect_origin,
      });
  }, [dappData.connect_title, dappData.connect_origin]);

  const rejectConnectionRequest = (reason: string | null = null) => {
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

  const connectWallet = async () => {
    const isValid = await biometricAuth(activeDevice.id);

    if (!isValid) {
      rejectConnectionRequest("Authentication Failed");
      return;
    }

    EthProvider.onAccept({
      address: SCW || smartAccountAddress,
      chainId,
      isConnected: true,
      balance,
      chainDetails,
    });
  };

  return (
    <div className="p-2 mx-auto w-[357px] h-[600px] text-white  relative top-1/2 translate-y-[-50%]">
      <div className="flex items-center">
        <img src={angle} alt="back" className="rotate-180 h-4" />
        <p className="text-[14px] font-semibold">Back</p>
      </div>
      <p className="p-2 w-[90%] mx-auto mt-4 text-[18px] text-ellipsis text-slate-200 whitespace-nowrap overflow-hidden border border-slate-500 rounded-full ">
        {dappData.connect_origin}
      </p>
      <p className="text-center text-xl font-bold mt-4">Connect to</p>
      <p className="text-center text-xl font-bold">
        {getShortDisplayString(SCW || smartWalletAddress)}
      </p>
      <p className="text-center text-[17px] font-semibold mt-6">
        Allow this site to:
      </p>
      <div className="mt-8 pb-6 flex item-center gap-2 border-b border-slate-500">
        <img
          src={eye}
          alt="eye"
          className="h-8 p-2 bg-blue-400 bg-opacity-10 rounded-full"
        />
        <p className="text-slate-300">
          See address, account balance, activity and suggest transactions to
          approve
        </p>
      </div>
      <div className=" absolute left-0 bottom-0 w-full  ">
        <p className=" mb-2 text-center text-[14px] text-slate-300">
          Only connect with sites you trust.
        </p>
        <div className="py-4 border-t border-gray-500  flex justify-around gap-2">
          <button
            className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
            onClick={() => rejectConnectionRequest()}
          >
            Cancel
          </button>
          <button
            className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
            onClick={connectWallet}
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  );
}
