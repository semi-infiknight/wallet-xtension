import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { X } from "react-feather";
import toast from "react-hot-toast";
import localforage from "localforage";
import { Button } from "../ui/button";
import { INPUT_VALUE } from "../../constants/Enums";
import { log } from "../../utils/helper";
import { AddressInAddressBookType } from "../../constants/Types";
import { useConfig } from "../../context/ConfigProvider";

type AddAddressModalType = {
  isOpen: boolean;
  onClose: () => void;
};

const AddAddressModal = ({ isOpen, onClose }: AddAddressModalType) => {
  const isModalOpen = isOpen;
  const [enteredAddress, setEnteredAddress] = useState<string>("");
  const [enteredName, setEnteredName] = useState<string>("");
  const [isValid, setIsValid] = useState<boolean>(false);
  const { smartAccountAddress } = useConfig();

  const isValidAddresses = (address: any) => {
    if (ethers.utils.isAddress(address)) {
      return true;
    }

    return false;
  };

  const handleInputChange = (type: INPUT_VALUE, e: any) => {
    const inputValue = e.target.value;

    if (type === INPUT_VALUE.ADDRESS) {
      setEnteredAddress(inputValue);
    } else if (type === INPUT_VALUE.NAME) {
      setEnteredName(inputValue);
    }
  };

  const updateAddressBook = async (
    _accountDetails: AddressInAddressBookType,
    _smartAccountAddress: string,
  ) => {
    try {
      const currentAddressBook: any =
        (await localforage.getItem("AddressBook")) || {};

      const addressBookOfSWA = currentAddressBook[_smartAccountAddress] || [];

      // Check if any address in the address book already has the same name
      const existingName = addressBookOfSWA.find(
        (entry: any) => entry.name === _accountDetails.name,
      );

      if (existingName) {
        toast.error(
          `Name "${_accountDetails.name}" is already used for another address.`,
        );
        return;
      }

      // Check if the address is already in the address book
      const existingAddress = addressBookOfSWA.find(
        (entry: any) => entry.address === _accountDetails.address,
      );

      if (existingAddress) {
        toast.error(
          `Address is already added with the name "${existingAddress.name}".`,
        );
        return;
      }

      const updatedAddressBookOfSWA = [...addressBookOfSWA, _accountDetails];

      currentAddressBook[_smartAccountAddress] = updatedAddressBookOfSWA;
      await localforage.setItem("AddressBook", currentAddressBook);

      toast.success("Address is updated in the address book");
    } catch (error) {
      log("Error updating AddressBook:", error, "error");
    }
  };

  const handleSaveBtn = () => {
    const address = enteredAddress;
    const name = enteredName;
    const accountDetails = { address, name };

    updateAddressBook(accountDetails, smartAccountAddress);
    onClose();
  };

  useEffect(() => {
    if (isValidAddresses(enteredAddress)) {
      setIsValid(true);
    } else {
      setIsValid(false);
    }
  }, [enteredAddress]);

  return (
    <>
      {isModalOpen && (
        <div className="fixed top-0 w-full h-full  bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className=" flex flex-col gap-3 p-4 w-[90%]  justify-center items-center  rounded-xl shadow-lg bg-secondary-bg ">
            <div className="relative w-full text-center m-auto">
              <span className=" text-md font-bold text-neutral-200 ">
                Add Address
              </span>
              <button
                className="absolute right-0 hover:opacity-70 "
                onClick={() => {
                  onClose();
                }}
              >
                <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
              </button>
            </div>

            <div className=" w-full flex flex-col gap-2 mb-2 ">
              <label className="w-full flex  flex-col text-md">
                Name:
                <input
                  onChange={(e) => {
                    handleInputChange(INPUT_VALUE.NAME, e);
                  }}
                  className="w-full rounded-md  text-sm px-2 py-2 focus:outline-none bg-transparent border border-neutral-600"
                  type="text"
                  placeholder="Satoshi"
                  maxLength={15}
                />
              </label>
              <label className="w-full flex  flex-col">
                Address:
                <input
                  onChange={(e) => {
                    handleInputChange(INPUT_VALUE.ADDRESS, e);
                  }}
                  className="w-full rounded-md text-sm  px-2 py-2 focus:outline-none bg-transparent border border-neutral-600"
                  type="text"
                  placeholder=" Enter address"
                />
              </label>
            </div>

            <Button
              onClick={() => {
                handleSaveBtn();
              }}
              disabled={!isValid}
              className={`group w-full transition-transform  ${
                enteredAddress === ""
                  ? "bg-card-bg2  hover:bg-card-bg2 "
                  : ` ${
                      isValid === true
                        ? "bg-card-bg2  hover:bg-card-bg2 "
                        : "bg-red-600"
                    }
                  `
              }  `}
            >
              {enteredAddress === "" ? (
                <>
                  <span>Save</span>
                </>
              ) : (
                <>
                  {isValid === true ? (
                    <>
                      <span className="group-hover:scale-110">Save</span>
                    </>
                  ) : (
                    <>
                      <span> Please enter a valid address</span>
                    </>
                  )}
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default AddAddressModal;
