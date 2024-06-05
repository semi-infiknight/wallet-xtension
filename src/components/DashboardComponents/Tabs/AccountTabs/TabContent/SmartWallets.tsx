import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { BeatLoader } from "react-spinners";
import toast from "react-hot-toast";
import { Button } from "../../../../ui/button";
import { validateBiometric } from "../../../../../hooks/functional-hooks";
import { useConfig } from "../../../../../context/ConfigProvider";
import {
  generateAddressIcon,
  getActiveDevice,
  getChainDetails,
  getDevicesFromStorage,
  getItemFromStorage,
  getShortDisplayString,
  fixPrecisionToDigits,
  getCoinBalance,
} from "../../../../../utils/helper";
import { DeviceType } from "../../../../../constants/Types";
import { DeviceDefault } from "../../../../../constants/TypesDefaults";
import { buildNewSmartAccount } from "../../../../../utils/SmartAccountBuild";
import { STORAGE_KEYS } from "../../../../../constants/Enums";
import { supportedChainsState } from "../../../../../state/SupportedChainsState";
import { DEFAULT_NETWORK } from "../../../../../config/env";
import visitExplorer from "../../../../../assets/export.svg";

type SmartWalletsType = {
  onClose: (addressChanged?: boolean) => any;
};
const SmartWallets = ({ onClose }: SmartWalletsType) => {
  const { init, getSmartWalletHandler, signer, smartAccountAddress, provider } =
    useConfig();
  const [balanceList, setBalanceList] = useState<any[]>([]);
  const [listOfAccounts, setListOfAccounts] = useState<DeviceType[]>([
    DeviceDefault,
  ]);
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);
  const biometricAuth = validateBiometric();

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);

  const [devices, setDevices] = useState(getDevicesFromStorage());

  const [Chains] = useRecoilState(supportedChainsState);
  const [explorerUrl, setExplorerUrl] = useState("");

  const getExplorerUrl = () => {
    const currentChain = Chains.find(
      (chain) => chain.chainId === chainIDFromStorage,
    );
    const chainUrl = currentChain?.explorerUrl;

    if (!chainUrl) {
      const defaultChain = Chains.find(
        (chain) => chain.chainId === DEFAULT_NETWORK.CHAIN_ID,
      );

      return `${defaultChain?.explorerUrl || ""}/address/${
        smartAccountAddress || ""
      }`;
    }

    return `${chainUrl}/address/${smartAccountAddress || ""}`;
  };

  useEffect(() => {
    const url = getExplorerUrl();

    setExplorerUrl(url);
  }, [smartAccountAddress]);

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [
    SCW,
    smartAccountAddress,
    devices.length,
    listOfAccounts.length,
    provider,
  ]);

  const addAccount = async () => {
    const isValid = await biometricAuth(activeDevice.id);

    if (!isValid) {
      toast.error("Authentication Failed");
    }

    const newData: any = activeDevice;

    if (newData.address) delete newData.address;

    const chainData = getChainDetails(chainId);

    await buildNewSmartAccount(
      chainData.rpc,
      chainData.bundlerUrl,
      chainData.chainId,
      chainData.paymasterApiKey,
      signer,
      newData,
    );

    setDevices(getDevicesFromStorage());
  };

  useEffect(() => {
    const listOfDevices =
      devices && devices.length
        ? devices?.filter((d: DeviceType) => d?.id === activeDevice.id)
        : [];

    setListOfAccounts(listOfDevices.length ? listOfDevices : [DeviceDefault]);

    async function getBalances() {
      const listOfBalances = [];

      // eslint-disable-next-line security-node/detect-unhandled-async-errors
      for (let i = 0; i < listOfDevices.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        let balance = await getCoinBalance(listOfDevices[i].address, provider);

        balance = `${fixPrecisionToDigits(Number(balance), 5)}`;
        listOfBalances.push(balance);
      }
      setBalanceList(listOfBalances);
    }
    if (provider) getBalances();
  }, [activeDevice.address, devices.length, listOfAccounts.length, provider]);

  const renderBalance = (key: number) => {
    if (balanceList[key]) {
      return balanceList[key];
    }

    return <BeatLoader size={5} loading={true} color="#ffffff" />;
  };

  const selectAccount = (device: DeviceType) => {
    init(chainId, device.name, device.index);
    getSmartWalletHandler();
    setTimeout(() => {
      onClose(true);
    }, 100);
  };

  return (
    <>
      <div className="overflow-y-scroll max-h-[315px] cursor-pointer">
        {listOfAccounts &&
          listOfAccounts.map((account: DeviceType, key: number) => (
            <div
              className={
                "flex gap-1 flex-row items-center hover:bg-gray-700  hover:bg-opacity-50  px-4 pt-3 pb-4  "
              }
              key={key}
              onClick={() => selectAccount(account)}
            >
              <div>
                <img
                  src={generateAddressIcon(account.address)}
                  alt="token Logo"
                  className=" w-9 rounded-full object-cover mr-4 border-2"
                />
              </div>
              <div className="w-full flex justify-between items-center">
                <div>
                  <div className="flex gap-1 items-center ">
                    <span className="text-sm font-semibold">
                      Account {account.index ? account.index + 1 : 1}
                    </span>
                    <a href={explorerUrl} target="_blank">
                      <img
                        className="h-4 ml-1 m-auto cursor-pointer"
                        src={visitExplorer}
                        alt="Explorer"
                      />
                    </a>
                  </div>
                  <p className="text-sm font-semibold overflow-hidden text-gray-400">
                    {getShortDisplayString(account.address)}
                  </p>
                </div>
                <div className="items-end text-md">{renderBalance(key)}</div>
              </div>
            </div>
          ))}
      </div>
      <div className=" flex gap-5 justify-center item-center mt-5 ">
        <Button
          onClick={() => {
            addAccount();
          }}
          variant={"tsxButton"}
          size={"lg"}
        >
          Add Address
        </Button>
      </div>
    </>
  );
};

export default SmartWallets;
