import { useEffect, useState } from "react";
import localforage from "localforage";
import { useLocation } from "react-router-dom";
import { BeatLoader } from "react-spinners";
import { FolderMinus } from "react-feather";

import { AddressInAddressBookType, UserSettingsType } from "../constants/Types";
import { log } from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import AddressCard from "./AddressCard";

type AddressBookEntriesType = {
  onClickOfAddressCard: (_address: string, _name: string) => void;
};

const AddressBookEntries = ({
  onClickOfAddressCard,
}: AddressBookEntriesType) => {
  const [addressBookEntries, setAddressBookEntries] = useState<
    AddressInAddressBookType[]
  >([]);
  const [loader, setLoader] = useState<boolean>(true);
  const location = useLocation();
  const currentRoute = location.pathname;
  const { EOA } = useConfig();

  const fetchAddressBookEntries = async () => {
    try {
      const usersSettings: UserSettingsType[] =
        (await localforage.getItem<UserSettingsType[]>("usersSettings")) || [];

      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        const userAddressBook = usersSettings[userIndex].settings.addressBook;

        setAddressBookEntries(userAddressBook);
      } else {
        setAddressBookEntries([]);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoader(false);
    }, 1100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    fetchAddressBookEntries();
  }, [EOA, addressBookEntries]);

  return (
    <div className="w-full">
      {loader ? (
        <div className="w-full h-full flex justify-center items-center mt-44">
          <BeatLoader color="gray" className=" text-neutral-200 " size={15} />
        </div>
      ) : (
        <>
          {addressBookEntries && addressBookEntries.length === 0 ? (
            <>
              <div className="flex flex-col gap-2 justify-center items-center    my-auto w-full h-fit px-5 py-6 bg-secondary-bg bg-opacity-50   rounded-2xl mt-28">
                <FolderMinus size={50} className=" text-neutral-200" />
                <p className="text-lg text-gray-200 "> No Addresses Found</p>
                <p className="text-sm text-gray-400 font-medium text-center ">
                  Your address book is currently empty.
                  {currentRoute === "/dashboard/transaction/add-address" ? (
                    <> Go to Address Book in settings and add Addresses.</>
                  ) : (
                    <>Click below to add an address.</>
                  )}
                </p>
              </div>
            </>
          ) : (
            <>
              {addressBookEntries.map((entries: AddressInAddressBookType) => (
                <>
                  <AddressCard
                    name={entries.name}
                    address={entries.address}
                    getClickedAddress={(_address) => log(_address)}
                    onClick={() => {
                      onClickOfAddressCard(entries.address, entries.name);
                    }}
                    isSelected={false}
                    usersDomainName={""}
                  />
                </>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default AddressBookEntries;
