import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "react-feather";
import { useRecoilValue } from "recoil";
import {
  AccountDefault,
  UserSettingsDefault,
} from "../constants/TypesDefaults";
import { PAGE_TITLE_BUTTON_TYPE, STORAGE_KEYS } from "../constants/Enums";
import { AccountType, UserSettingsType } from "../constants/Types";
import { supportedChainsState } from "../state/SupportedChainsState";
import PageTitle from "../components/PageTitle";
import {
  getExplorerAddressUrl,
  getItemFromStorage,
  getUserSettingsData,
  getActiveUserDevice,
  getCoinBalance,
  fixPrecisionToDigits,
  log,
} from "../utils/helper";
import SwaAddressCard from "../components/SwaAddressCard";
import { Button } from "../components/ui/button";
import useWallet from "../lib/store/hooks/useWallet";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchBar = ({ value, onChange }: SearchBarProps) => (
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
  const [explorerUrl, setExplorerUrl] = useState<string>("");
  const [activeWallet, setActiveWallet] =
    useState<UserSettingsType>(UserSettingsDefault);
  // const [devices, setDevices] = useState(getDevicesFromStorage());
  const [allWallets, setAllWallets] = useState<UserSettingsType[]>([
    UserSettingsDefault,
  ]);
  const [listOfAccounts, setListOfAccounts] = useState<AccountType[]>([
    AccountDefault,
  ]);
  const [balanceList, setBalanceList] = useState<any[]>([]);

  // TODO - Kunal: Remove this log
  log("balanceList", balanceList);
  const chainIDFromStorage = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const smartAccountAddressInStorage = getItemFromStorage(
    STORAGE_KEYS.SMART_ACCOUNT,
  );
  const eoaAddressInStorage = getItemFromStorage(STORAGE_KEYS.SIGNER);

  const { eoaAddress, smartAccountAddress, getProvider, init, addNewAccount } =
    useWallet();
  const provider = getProvider();

  const chains = useRecoilValue(supportedChainsState);

  const location = useLocation();
  const navigate = useNavigate();

  const setAllWalletsFromUserSettings = async () => {
    const allWalletsInStorage: UserSettingsType[] = await getUserSettingsData();

    setAllWallets(allWalletsInStorage);

    const activeWalletInStorage = await getActiveUserDevice(
      eoaAddress || eoaAddressInStorage,
    );

    setActiveWallet(activeWalletInStorage);
  };

  useEffect(() => {
    setExplorerUrl(
      getExplorerAddressUrl(
        chainIDFromStorage,
        smartAccountAddress || smartAccountAddressInStorage,
        chains,
      ),
    );

    setAllWalletsFromUserSettings();
  }, [
    smartAccountAddress,
    smartAccountAddressInStorage,
    chains,
    listOfAccounts.length,
    allWallets.length,
  ]);

  // TODO - Kunal: Remove this useEffect and fetch the balance in the SwaAddressCard
  useEffect(() => {
    setListOfAccounts(activeWallet.accounts);

    const getBalances = async () => {
      const listOfBalances = [];

      // eslint-disable-next-line security-node/detect-unhandled-async-errors
      for (let i = 0; i < activeWallet?.accounts?.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        let balance = await getCoinBalance(
          activeWallet?.accounts[i].address,
          provider,
        );

        balance = `${fixPrecisionToDigits(Number(balance), 5)}`;
        listOfBalances.push(balance);
      }
      setBalanceList(listOfBalances);
    };

    if (provider) getBalances();
  }, [
    activeWallet.address,
    activeWallet.accounts.length,
    allWallets.length,
    listOfAccounts.length,
  ]);

  const selectAccount = (idx: number) => {
    init({
      chainId: chainIDFromStorage,
      walletName: activeWallet.walletName,
      smartAccountIndex: idx,
    });

    navigate("/");
  };

  const addAccount = async () => {
    await addNewAccount();
    await setAllWalletsFromUserSettings();
  };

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
          {listOfAccounts.map((account, index) => (
            <div key={index} onClick={() => selectAccount(index)} className="">
              <SwaAddressCard
                name={account.name}
                address={account.address}
                explorerUrl={explorerUrl}
                from={location.state?.from}
              />
            </div>
          ))}
        </div>

        <div className="absolute bottom-4 left-4 w-full">
          <Button
            onClick={async () => {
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
