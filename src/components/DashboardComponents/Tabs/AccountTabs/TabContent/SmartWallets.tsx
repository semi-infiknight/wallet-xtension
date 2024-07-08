import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { BeatLoader } from "react-spinners";
import { Button } from "../../../../ui/button";
import { useConfig } from "../../../../../context/ConfigProvider";
import {
  getChainDetails,
  getItemFromStorage,
  getShortDisplayString,
  fixPrecisionToDigits,
  getCoinBalance,
  getExplorerAddressUrl,
  getUserSettingsData,
  // isAddressSame,
  getActiveUserDevice,
} from "../../../../../utils/helper";
import {
  AccountType,
  // DeviceType,
  UserSettingsType,
} from "../../../../../constants/Types";
import {
  AccountDefault,
  // DeviceDefault,
  UserSettingsDefault,
} from "../../../../../constants/TypesDefaults";
import { buildNewSmartAccount } from "../../../../../utils/SmartAccountBuild";
import { STORAGE_KEYS } from "../../../../../constants/Enums";
import { supportedChainsState } from "../../../../../state/SupportedChainsState";
import visitExplorer from "../../../../../assets/export.svg";
import Web3AvatarComponent from "../../../../Web3AvatarComponent";

type SmartWalletsType = {
  onClose: (addressChanged?: boolean) => any;
};
const SmartWallets = ({ onClose }: SmartWalletsType) => {
  const {
    init,
    getSmartWalletHandler,
    signer,
    smartAccountAddress,
    provider,
    EOA,
  } = useConfig();
  const [balanceList, setBalanceList] = useState<any[]>([]);
  const [listOfAccounts, setListOfAccounts] = useState<AccountType[]>([
    AccountDefault,
  ]);
  const [devices, setDevices] = useState<UserSettingsType[]>([
    UserSettingsDefault,
  ]);
  const [activeDevice, setActiveDevice] =
    useState<UserSettingsType>(UserSettingsDefault);
  // const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);

  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const [SCW] = useState(item || null);
  const [chainId] = useState(chainIDFromStorage || null);

  const [Chains] = useRecoilState(supportedChainsState);
  const [explorerUrl, setExplorerUrl] = useState("");
  const { smartWalletAddress } = useConfig();

  async function setUserDevices() {
    const userDevices: UserSettingsType[] = await getUserSettingsData();

    setDevices(userDevices);

    setActiveDevice(await getActiveUserDevice(EOA));
  }

  useEffect(() => {
    const url = getExplorerAddressUrl(
      chainIDFromStorage,
      SCW || smartAccountAddress,
      Chains,
    );

    setExplorerUrl(url);

    // const device = getActiveDevice(devices, SCW || smartAccountAddress);

    // setActiveDevice(device);
    setUserDevices();
  }, [
    SCW,
    smartAccountAddress,
    devices?.length,
    listOfAccounts?.length,
    provider,
  ]);

  const addAccount = async () => {
    const chainData = getChainDetails(chainId);

    await buildNewSmartAccount(
      chainData.rpc,
      chainData.bundlerUrl,
      chainData.chainId,
      chainData.paymasterApiKey,
      signer,
      activeDevice,
    );
    // setIsAccountAdded(!isAccountAdded);
    // setDevices(await getUserSettingsData());
    await setUserDevices();
  };

  useEffect(() => {
    setListOfAccounts(activeDevice?.accounts);

    async function getBalances() {
      const listOfBalances = [];

      // eslint-disable-next-line security-node/detect-unhandled-async-errors
      for (let i = 0; i < activeDevice?.accounts?.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        let balance = await getCoinBalance(
          activeDevice?.accounts[i].address,
          provider,
        );

        balance = `${fixPrecisionToDigits(Number(balance), 5)}`;
        listOfBalances.push(balance);
      }
      setBalanceList(listOfBalances);
    }
    if (provider) getBalances();
  }, [
    activeDevice?.address,
    activeDevice?.accounts.length,
    devices?.length,
    listOfAccounts.length,
    provider,
  ]);

  const renderBalance = (key: number) => {
    if (balanceList[key]) {
      return balanceList[key];
    }

    return <BeatLoader size={5} loading={true} color="#ffffff" />;
  };

  const selectAccount = (idx: number) => {
    init(chainId, activeDevice.walletName, idx);
    getSmartWalletHandler();
    setTimeout(() => {
      onClose(true);
    }, 100);
  };

  return (
    <>
      <div className="overflow-y-scroll max-h-[315px] cursor-pointer">
        {listOfAccounts &&
          listOfAccounts.map((account: AccountType, key: number) => (
            <div
              className={
                "flex gap-1 flex-row items-center hover:bg-gray-700  hover:bg-opacity-50  px-4 pt-3 pb-4  "
              }
              key={key}
              onClick={() => selectAccount(key)}
            >
              <div>
                <Web3AvatarComponent
                  address={SCW || smartWalletAddress}
                  className=" w-9 h-9 mr-2"
                />
              </div>
              <div className="w-full flex justify-between items-center">
                <div>
                  <div className="flex gap-1 items-center ">
                    <span className="text-sm font-semibold">
                      Account {key + 1}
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
