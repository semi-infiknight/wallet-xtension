import { useEffect, useState } from "react";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import { useConfig } from "../../../context/ConfigProvider";
import logo from "../../../assets/tokens/eth.png";
import angleRight from "../../../assets/angle-right.svg";
import {
  useCoinBalance,
  validateBiometric,
} from "../../../hooks/functional-hooks";
import {
  getChainDetails,
  getDevicesFromStorage,
  getItemFromStorage,
  setItemInStorage,
  getActiveDevice,
} from "../../../utils/helper";
import { DeviceDefault } from "../../../constants/TypesDefaults";
import { DeviceType } from "../../../constants/Types";

const SwitchNetwork = () => {
  const biometricAuth = validateBiometric();
  const devices = getDevicesFromStorage();
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);

  const { smartAccountAddress, init } = useConfig();
  const item = getItemFromStorage("smartAccount");
  const chainIDFromStorage = getItemFromStorage("network");
  const chainDetails = getChainDetails(chainIDFromStorage);
  const storeData: any = Store.getTempState();

  const [SCW] = useState(item || null);

  const { balance } = useCoinBalance(
    SCW || smartAccountAddress,
    true,
    chainDetails.wssRpc,
  );

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  const rejectConnectionRequest = (reason: string | null = null) => {
    EthProvider.onCancel(reason);
  };

  useEffect(() => {
    const chain = getChainDetails(Number(storeData?.requestedChainId));

    if (!chain.isEnabled) {
      rejectConnectionRequest("Chain not supported yet!");
    }
  });

  const handleNetworkSwitch = async () => {
    const isValid = await biometricAuth(activeDevice.id);

    if (!isValid) {
      rejectConnectionRequest("Authentication Failed");
      return;
    }

    init(Number(storeData?.requestedChainId));
    await setItemInStorage("network", Number(storeData?.requestedChainId));

    setTimeout(() => {
      EthProvider.onAccept({
        address: SCW || smartAccountAddress,
        chainId: Number(storeData?.requestedChainId),
        isConnected: true,
        balance,
        chainDetails: getChainDetails(Number(storeData?.requestedChainId)),
      });
    }, 500);
  };

  return (
    <div className="p-2 mx-auto w-[357px] h-[600px] text-white  relative top-1/2 translate-y-[-50%]">
      <div className="p-2 px-6 mx-auto mt-2 flex justify-center items-center gap-2 border w-min rounded-full">
        <span className="p-[2px] h-[2px] rounded-full bg-slate-300"></span>
        <p>Mumbai</p>
      </div>
      <p className=" mt-4 text-center text-2xl font-semibold">
        Allow this site to switch the network?
      </p>
      <p className="text-gray-400 mt-2 text-center text-sm">
        This will switch the selected network within WalletX to a previously
        added network:
      </p>

      <div className="mx-auto mt-6  w-4/5 flex justify-between items-center">
        <img src={logo} alt="logo" className="rounded-full h-20" />
        <div className="w-full flex items-center">
          <span className="w-full border border-gray-500"></span>
          <img
            src={angleRight}
            alt="logo"
            className="p-1 h-8 bg-blue-500 rounded-full"
          />
          <span className="w-full border border-gray-500"></span>
        </div>
        <img src={logo} alt="logo" className="h-20 rounded-full" />
      </div>

      <div className="py-4 absolute left-0 bottom-0 w-full  border-t border-gray-500  flex justify-around gap-2">
        <button
          className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
          onClick={() => rejectConnectionRequest()}
        >
          Cancel
        </button>
        <button
          className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
          onClick={() => handleNetworkSwitch()}
        >
          Switch Network
        </button>
      </div>
    </div>
  );
};

export default SwitchNetwork;
