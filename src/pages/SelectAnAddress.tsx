import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router";
import { Search } from "react-feather";
import { useRecoilValue } from "recoil";
import { useConfig } from "../context/ConfigProvider";
import { DeviceDefault } from "../constants/TypesDefaults";
import { PAGE_TITLE_BUTTON_TYPE, STORAGE_KEYS } from "../constants/Enums";
import { DeviceType } from "../constants/Types";
import { supportedChainsState } from "../state/SupportedChainsState";
import PageTitle from "../components/PageTitle";
import {
  getExplorerAddressUrl,
  getItemFromStorage,
  getChainDetails,
  getDevicesFromStorage,
  getActiveDevice,
} from "../utils/helper";
import SwaAddressCard from "../components/SwaAddressCard";
import { Button } from "../components/ui/button";
import { buildNewSmartAccount } from "../utils/SmartAccountBuild";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => (
  <div className="flex items-center border border-gray-300 rounded-lg my-4 p-2 text-sm">
    <Search className="h-5 mx-auto my-auto opacity-60" />
    <input
      type="text"
      placeholder="Search..."
      className="w-full focus:outline-none pl-1 bg-transparent"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const SelectAnAddress: React.FC = () => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [name, setName] = useState<string>("sandeep");
  const [explorerUrl, setExplorerUrl] = useState<string>("");
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [chainId] = useState(chainIDFromStorage || null);
  const [devices, setDevices] = useState(getDevicesFromStorage());
  const [listOfAccounts, setListOfAccounts] = useState<DeviceType[]>([
    DeviceDefault,
  ]);

  const { init, getSmartWalletHandler, signer, smartAccountAddress } =
    useConfig();
  const chains = useRecoilValue(supportedChainsState);

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const [SCW] = useState(item || null);

  const location = useLocation();

  useEffect(() => {
    const listOfDevices =
      devices && devices.length
        ? devices?.filter((d: DeviceType) => d?.id === activeDevice.id)
        : [];

    setListOfAccounts(listOfDevices.length ? listOfDevices : [DeviceDefault]);
  }, [activeDevice.address, devices.length, listOfAccounts.length]);

  useEffect(() => {
    setExplorerUrl(
      getExplorerAddressUrl(chainIDFromStorage, smartAccountAddress, chains),
    );

    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [smartAccountAddress, chains]);

  const selectAccount = (device: DeviceType) => {
    if (location.state?.from === "/setting/edit-account") return;

    init(chainId, device.name, device.index);
    getSmartWalletHandler();
  };

  const handleNameChange = useCallback((newName: string) => {
    setName(newName);
  }, []);

  const addAccount = async () => {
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

  const renderListOfAccounts = () =>
    listOfAccounts.map((account) => (
      <div onClick={() => selectAccount(account)} className="">
        <SwaAddressCard
          name={name}
          address={account.address}
          explorerUrl={explorerUrl}
          onNameChange={handleNameChange}
          from={location.state?.from}
        />
      </div>
    ));

  return (
    <div className="h-full select-none">
      <PageTitle
        title={
          location.state?.from === "/setting/edit-account"
            ? "Smart Addresses"
            : "Wallets"
        }
        leftButtonIcon={
          location.state?.from === "/setting/edit-account"
            ? PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT
            : PAGE_TITLE_BUTTON_TYPE.NONE
        }
        leftDestinationRoute={location.state?.from || ""}
        rightButtonIcon={
          location.state?.from === "/setting/edit-account"
            ? PAGE_TITLE_BUTTON_TYPE.NONE
            : PAGE_TITLE_BUTTON_TYPE.X
        }
        rightDestinationRoute={location.state?.from || "/dashboard"}
      />

      <div className="px-2 ">
        <SearchBar value={searchValue} onChange={setSearchValue} />

        <div className="flex flex-col gap-2 h-[400px] overflow-y-auto">
          {renderListOfAccounts()}
        </div>

        <div className="absolute bottom-4 left-4 w-full">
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
      </div>
    </div>
  );
};

export default SelectAnAddress;
