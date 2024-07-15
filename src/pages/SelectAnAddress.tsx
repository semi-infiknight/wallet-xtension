import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "react-feather";
import { useRecoilValue } from "recoil";
import { Reorder } from "framer-motion";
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
  setUserSettingsData,
  getActiveUserDevice,
  getCoinBalance,
  fixPrecisionToDigits,
} from "../utils/helper";
import SwaAddressCard from "../components/SwaAddressCard";
import { Button } from "../components/ui/button";
import useWallet from "../lib/store/hooks/useWallet";

const SelectAnAddress = () => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [explorerUrl, setExplorerUrl] = useState<string>("");
  const [activeWallet, setActiveWallet] =
    useState<UserSettingsType>(UserSettingsDefault);
  const [allWallets, setAllWallets] = useState<UserSettingsType[]>([
    UserSettingsDefault,
  ]);
  const [listOfAccounts, setListOfAccounts] = useState<AccountType[]>([
    AccountDefault,
  ]);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [isDragged, setIsDragged] = useState<boolean>(false);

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
  const modalRef = useRef<HTMLDivElement>(null);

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
    listOfAccounts,
    allWallets.length,
  ]);

  const updateUserSetting = async (sortedAccounts: AccountType[]) => {
    const usersSettings: UserSettingsType[] = allWallets;

    const userIndex = usersSettings.findIndex(
      (user: UserSettingsType) => user.address === eoaAddress,
    );

    if (userIndex !== -1) {
      usersSettings[userIndex].accounts = sortedAccounts;
      await setUserSettingsData(usersSettings);
    }
  };

  const sortAndSetAccounts = (accounts: AccountType[]) => {
    const sortedAccounts = accounts.sort((a, b) => {
      if (a.position === undefined) return 1;

      if (b.position === undefined) return -1;

      return a.position - b.position;
    });

    setListOfAccounts(sortedAccounts);
  };

  // TODO - Kunal: Remove this useEffect and fetch the balance in the SwaAddressCard
  useEffect(() => {
    sortAndSetAccounts(activeWallet.accounts);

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

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        setActiveModal(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleReorder = (newOrder: any) => {
    setListOfAccounts(newOrder);
  };

  const updatePositions = async (newOrder: any) => {
    const usersSettings: UserSettingsType[] = allWallets;

    const userIndex = usersSettings.findIndex(
      (user: UserSettingsType) => user.address === eoaAddress,
    );

    if (userIndex !== -1) {
      const allAccounts = usersSettings[userIndex].accounts;

      const updatedAccounts = allAccounts.map((account: any) => {
        const newPosition = newOrder.findIndex(
          (newAccount: any) => newAccount.address === account.address,
        );

        if (newPosition !== -1) {
          return { ...account, position: newPosition + 1 };
        }

        return account;
      });

      await updateUserSetting(updatedAccounts);
    }
  };

  const getSelectedAccount = (address: string) => {
    const usersSettings: UserSettingsType[] = allWallets;

    const userIndex = usersSettings.findIndex(
      (user: UserSettingsType) => user.address === eoaAddress,
    );

    if (userIndex !== -1) {
      const allAccounts = usersSettings[userIndex].accounts;

      const accountIndex = allAccounts.findIndex(
        (account: { address: string }) => account.address === address,
      );

      selectAccount(accountIndex);
    }

    return -1;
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
        <div className="flex items-center border border-gray-300 rounded-lg my-4 p-2 text-sm">
          <Search className="h-5 mx-auto my-auto opacity-60" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full focus:outline-none pl-1 bg-transparent"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>

        <Reorder.Group
          axis="y"
          onReorder={(newOrder) => {
            handleReorder(newOrder);
            updatePositions(newOrder);
          }}
          values={listOfAccounts}
          className="h-[400px] overflow-y-auto"
        >
          {listOfAccounts.map((account) => (
            <Reorder.Item key={account.address} value={account}>
              <div
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  if (isDragged) {
                    e.stopPropagation();
                  } else {
                    getSelectedAccount(account.address);
                  }
                }}
                onDragStart={() => setIsDragged(true)}
                onDragEnd={() => setIsDragged(false)}
                className="cursor-pointer mb-2"
              >
                <SwaAddressCard
                  name={account.name}
                  address={account.address}
                  explorerUrl={explorerUrl}
                  from={location.state?.from}
                  isActive={activeModal === account.address}
                  setActiveModal={setActiveModal}
                  modalRef={modalRef}
                />
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>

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
