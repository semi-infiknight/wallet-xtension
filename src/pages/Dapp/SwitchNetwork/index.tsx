import { useEffect, useState } from "react";
import EthProvider from "../../../dapp-connection/js/services/EthProvider";
import Store from "../../../dapp-connection/js/components/StoreComponent";
import { useConfig } from "../../../context/ConfigProvider";
import logo from "../../../assets/tokens/eth.png";
import angleRight from "../../../assets/angle-right.svg";
import { validateBiometric } from "../../../hooks/functional-hooks";
import {
  getChainDetails,
  getDevicesFromStorage,
  getItemFromStorage,
  setItemInStorage,
  getActiveDevice,
  getCoinBalance,
} from "../../../utils/helper";
import { DeviceDefault } from "../../../constants/TypesDefaults";
import { DeviceType } from "../../../constants/Types";
import { STORAGE_KEYS } from "../../../constants/Enums";
import Loader from "../../../components/common/Loader";

const SwitchNetwork = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const biometricAuth = validateBiometric();
  const devices = getDevicesFromStorage();
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);

  const { smartAccountAddress, provider, init, smartAccountProvider } =
    useConfig();

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [chainDetails, setChainDetails] = useState(
    getChainDetails(chainIDFromStorage),
  );
  const storeData: any = Store.getTempState();

  const [SCW] = useState(item || null);

  useEffect(() => {
    const _chainDetails = getChainDetails(chainIDFromStorage);

    setChainDetails(_chainDetails);
  }, [chainIDFromStorage]);

  useEffect(() => {
    if (provider)
      getCoinBalance(SCW || smartAccountAddress, provider, setBalance);
  }, [provider, smartAccountAddress, chainIDFromStorage]);

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  const rejectConnectionRequest = (reason: string | null = null) => {
    EthProvider.onCancel(reason);
  };

  useEffect(() => {
    const chain = getChainDetails(Number(storeData?.requestedChainId));

    if (!chain?.isEnabled) {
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
    await setItemInStorage(
      STORAGE_KEYS.NETWORK,
      Number(storeData?.requestedChainId),
    );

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

  useEffect(() => {
    if (smartAccountProvider && provider && smartAccountAddress) {
      setIsLoading(false);
    }
  }, [smartAccountProvider, smartAccountAddress, provider]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="p-2 mx-auto w-[341px] h-[600px] text-white relative top-1/2 translate-y-[-50%]">
          <div className="w-[70%] p-2 px-6 mx-auto mt-2 flex justify-center items-center gap-2 border rounded-full">
            <span className="p-[2px] h-[2px] rounded-full bg-slate-300"></span>
            <p>{chainDetails?.name}</p>
          </div>
          <p className=" mt-8 text-center text-lg font-semibold">
            Allow this site to switch the network?
          </p>
          <p className="text-gray-400 mt-2 text-center text-sm">
            This will switch the selected network within WalletX to a previously
            added network:
          </p>

          <div className="mx-auto  mt-[5rem]  w-[70%] flex justify-between items-center this-one-gpt">
            <img
              src={chainDetails?.chainUri || logo}
              alt="logo"
              className="rounded-full h-16"
            />
            <div className="w-full flex items-center">
              <span className="w-full border border-gray-500"></span>
              <img
                src={angleRight}
                alt="logo"
                className="p-1 h-6 bg-blue-500 rounded-full"
              />
              <span className="w-full border border-gray-500"></span>
            </div>
            <img
              src={
                getChainDetails(Number(storeData?.requestedChainId))
                  ?.chainUri || logo
              }
              alt="logo"
              className="h-16 rounded-full"
            />
          </div>

          <div className="py-4 absolute left-0 bottom-0 w-full  border-t border-gray-500  flex justify-around gap-2">
            <button
              className="w-[46%] p-2 px-4  border hover:border-gray-500 shadow-lg rounded-lg"
              onClick={() => rejectConnectionRequest()}
            >
              Cancel
            </button>
            <button
              className="w-[46%] p-2 bg-gray-300 hover:bg-gray-500 shadow-lg text-black whitespace-nowrap rounded-lg"
              onClick={() => handleNetworkSwitch()}
            >
              Confirm
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SwitchNetwork;
