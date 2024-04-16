import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useRecoilState } from "recoil";
import { useLocation, useNavigate } from "react-router-dom";
import { useResolveAddress } from "@lens-protocol/react-web";
import { BeatLoader } from "react-spinners";
import { Users } from "react-feather";
import localforage from "localforage";

import AddressesCard from "../../components/AddressCard";
import { transferState } from "../../state/TransferState";
import RemoveModal from "../../components/Modal";
import { getAccentColor, log } from "../../utils/helper";
import {
  AddressInAddressBookType,
  AssetType,
  NFT,
  TransferStateType,
} from "../../constants/Types";
import { ASSET_TYPE, PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import { ERROR_MESSAGES } from "../../constants/Messages";
import { useConfig } from "../../context/ConfigProvider";
import PageTitle from "../../components/PageTitle";
import AddressBookEntries from "../../components/AddressBookEntries";

const AddAddresses = () => {
  const [transferData, setTransferData] = useRecoilState(transferState);

  const [enteredAddresses, setEnteredAddresses] = useState<string>("");
  const [sendToAddresses, setSendToAddresses] = useState<string>("");
  const [isValid, setIsValid] = useState<boolean>(false);
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(
    null,
  );
  const [userHandle, setUserHandle] = useState<string>("");
  const [cardAddress, setCardAddress] = useState<string>("");
  const [isBackModalOpen, setIsBackModalOpen] = useState<boolean>(false);
  const [userHandleAddressLoading, setUserHandleAddressLoading] =
    useState(false);

  const [loader, setLoader] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isAddressBookButtonClicked, setIsAddressBookButtonClicked] =
    useState<boolean>(false);

  const [isAddAddressModalActive, setIsAddAddressModalActive] = useState(false);
  const [addressBookEntries, setAddressBookEntries] = useState<
    AddressInAddressBookType[]
  >([]);

  const { execute } = useResolveAddress();
  const { chainId, provider, smartAccountAddress } = useConfig();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState: NFT = location.state;
  const accentColor = getAccentColor(chainId);

  const openBackModal = () => {
    if (transferData.length > 0) {
      setIsBackModalOpen(true);
    } else {
      navigate("/dashboard");
    }
  };

  const goToAddTokens = () => {
    navigate("/dashboard/transaction/add-tokens");
  };

  const closeBackModal = () => {
    setIsBackModalOpen(false);
  };

  const handleBack = () => {
    setTransferData([]);
    navigate("/dashboard");
  };

  const receivedAddress = (address: string) => {
    setSendToAddresses(address);
  };

  const handleCardClick = (index: any) => {
    if (selectedCardIndex === index) {
      setSelectedCardIndex(null);
      setSendToAddresses("");
    } else {
      setSelectedCardIndex(index);
    }

    setEnteredAddresses("");
  };

  const isEthereumAddress = (address: any) => {
    if (ethers.utils.isAddress(address)) {
      setLoader(false);
      setErrorMessage("");

      return true;
    }

    return false;
  };

  const resolveLensId = async (_lensId: string) => {
    const lensId = _lensId.split(".");
    const result = await execute({ handle: `lens/${lensId[0]}` });

    if (result.isFailure()) {
      setErrorMessage(ERROR_MESSAGES.LENS_NOT_FOUND);
      return;
    }

    setUserHandle(_lensId);
    if (result.value) {
      setCardAddress(result.value);
      setUserHandleAddressLoading(false);

      setLoader(false);
      setErrorMessage("");
    }

    setErrorMessage(ERROR_MESSAGES.LENS_NOT_FOUND);
  };

  const resolveENSId = async (_ensId: string) => {
    try {
      const address = await provider.resolveName(_ensId);

      if (address !== null) {
        setUserHandle(_ensId);
        setCardAddress(address);
        setUserHandleAddressLoading(false);

        setLoader(false);
        setErrorMessage("");
      } else {
        setErrorMessage(ERROR_MESSAGES.ENS_NOT_FOUND);
      }
    } catch (e: any) {
      if (e.message.includes("does not support ENS")) {
        setErrorMessage(ERROR_MESSAGES.ENS_NOT_SUPPORTED);
      }
    }
  };

  const validateHandle = (_userID: string) => {
    const ensHandle = _userID.substring(_userID.length - 4);
    const lensHandle = _userID.substring(_userID.length - 5);

    setUserHandleAddressLoading(true);

    if (
      ensHandle === ".eth" &&
      (chainId === 1 || chainId === 11155111 || chainId === 5)
    ) {
      resolveENSId(_userID);
    } else if (
      lensHandle === ".lens" &&
      (chainId === 137 || chainId === 80002)
    ) {
      resolveLensId(_userID);
    } else if (
      ensHandle === ".eth" &&
      (chainId !== 1 || chainId !== 11155111 || chainId !== 5)
    ) {
      setErrorMessage(ERROR_MESSAGES.ENS_NOT_SUPPORTED);
    } else if (
      lensHandle === ".lens" &&
      (chainId !== 137 || chainId !== 80002)
    ) {
      setErrorMessage(ERROR_MESSAGES.LENS_NOT_SUPPORTED);
    }
  };

  const handleProceed = (
    _address: string,
    _name: string,
    _userHandle: string,
  ) => {
    const uuid = crypto.randomUUID();
    let address = "";

    if (sendToAddresses === "") {
      address = _address;
    } else {
      address = sendToAddresses;
    }

    if (locationState) {
      const assets: AssetType = {
        assetUID: crypto.randomUUID(),
        assetType: ASSET_TYPE.NFT,
        nftDetails: {
          address: locationState.address,
          collectionName: locationState.collectionName,
          id: locationState.id,
          imageUrl: locationState.imageUrl,
          name: locationState.name,
          description: locationState.description,
        },
      };

      setTransferData((prevAddresses: TransferStateType[]) => [
        ...prevAddresses,
        {
          uid: uuid,
          name: _name || "",
          address,
          usersDomainName: _userHandle || "",
          assets: [assets],
        },
      ]);
    } else {
      setTransferData((prevAddresses) => [
        ...prevAddresses,
        {
          uid: uuid,
          name: _name || "",
          usersDomainName: _userHandle || "",
          address,
          assets: [],
        },
      ]);
    }

    setLoader(false);
    setErrorMessage("");

    log("Transfer Data : ", transferData, "info");
    navigate("/dashboard/transaction/add-tokens");
  };

  const getUseNameFromAddressBookIfAvaliable = (_address: string) => {
    let name = "";

    try {
      const addressBookOfSWA = addressBookEntries || [];

      const existingAddressIndex = addressBookOfSWA.findIndex(
        (entry: AddressInAddressBookType) => entry.address === _address,
      );

      if (existingAddressIndex !== -1) {
        // Address already exists, update the name
        const updatedAddressBookOfSWA = [...addressBookOfSWA];

        name = updatedAddressBookOfSWA[existingAddressIndex].name;
      } else {
        return name;
      }

      return name;
    } catch (error) {
      log("this is the error ", error, "warning");
    }

    return name;
  };

  const generateAddressCard = (
    _enteredAddresses: string,
    _userHandle: string,
  ) => {
    const name = getUseNameFromAddressBookIfAvaliable(_enteredAddresses);

    // if (_userHandle && _userHandle !== " ") {
    //   if (name === "") {
    //     name = _userHandle;
    //   }
    // }

    return (
      <AddressesCard
        name={name || ""}
        usersDomainName={_userHandle || ""}
        address={_enteredAddresses}
        isSelected={selectedCardIndex === 1}
        getClickedAddress={receivedAddress}
        onClick={() => {
          handleCardClick(1);

          if (isEthereumAddress(_enteredAddresses)) {
            setSendToAddresses(_enteredAddresses);
          }

          handleProceed(_enteredAddresses, name, _userHandle);
          setErrorMessage(ERROR_MESSAGES.INVALID_LENS_ENS);
        }}
        isAddAddressModalActive={(_isActive) =>
          setIsAddAddressModalActive(_isActive)
        }
      />
    );
  };

  const handleInputChange = (e: any) => {
    const inputValue = e.target.value;

    setLoader(true);
    setErrorMessage("");

    setUserHandle("");
    if (chainId === 137 || chainId === 1 || chainId === 80002) {
      validateHandle(inputValue);
    } else if (enteredAddresses.charAt(0) !== "0") {
      setErrorMessage(ERROR_MESSAGES.LENS_ENS_NOT_SUPPORTED);
    }

    setEnteredAddresses(inputValue);
    setCardAddress(inputValue);
  };

  const handleFocus = () => {
    setSendToAddresses("");
    handleCardClick(null);
  };

  const addressesAndHandles: any = [];
  const uniqueAddresses = new Set();

  transferData.forEach(({ address, name, usersDomainName }) => {
    if (!uniqueAddresses.has(address)) {
      uniqueAddresses.add(address);
      addressesAndHandles.push({ address, name, usersDomainName });
    }
  });

  const generateUniqueAddressCards = () =>
    addressesAndHandles.map((addressAndHandles: any, index: number) => (
      <AddressesCard
        key={index}
        name={addressAndHandles.name}
        address={addressAndHandles.address}
        usersDomainName={addressAndHandles.usersDomainName}
        isSelected={selectedCardIndex === index}
        getClickedAddress={receivedAddress}
        onClick={() => {
          log(
            "this is addres and handles in generateUniqueAddressCards funciotn ",
            addressAndHandles,
            "error",
          );
          handleCardClick(index);
          if (isEthereumAddress(addressAndHandles.address)) {
            setSendToAddresses(addressAndHandles.address);
          }

          handleProceed(
            addressAndHandles.address,
            addressAndHandles.name,
            addressAndHandles.usersDomainName,
          );
        }}
      />
    ));

  const fetchAddressBookEntries = async () => {
    try {
      const currentAddressBook: any =
        (await localforage.getItem("AddressBook")) || {};
      const entries = currentAddressBook[smartAccountAddress] || [];

      setAddressBookEntries(entries);
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  useEffect(() => {
    if (isEthereumAddress(enteredAddresses) || isEthereumAddress(cardAddress))
      setIsValid(true);
    else {
      setErrorMessage(errorMessage || ERROR_MESSAGES.INVALID_USER_ADDRESS);
      setIsValid(false);
    }
  }, [
    enteredAddresses,
    cardAddress,
    selectedCardIndex,
    sendToAddresses,
    userHandleAddressLoading,
  ]);

  useEffect(() => {
    if (isValid === true) {
      setSendToAddresses(cardAddress);
      setLoader(false);
      setErrorMessage("");
    } else setErrorMessage(errorMessage || ERROR_MESSAGES.INVALID_USER_ADDRESS);
  }, [isValid]);

  useEffect(() => {
    if (enteredAddresses === "") {
      setErrorMessage("");
      setLoader(false);
    }
  }, [enteredAddresses]);

  useEffect(() => {
    fetchAddressBookEntries();
  }, [smartAccountAddress, addressBookEntries.length]);

  return (
    <div className="mx-auto overflow-hidden no-scrollbar bg-primary-bg  h-full w-full text-white text-md">
      <PageTitle
        title="Select Address"
        leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
        onLeftButtonClick={() => openBackModal()}
        rightButtonIcon={
          transferData.length > 0
            ? PAGE_TITLE_BUTTON_TYPE.ARROW_RIGHT
            : PAGE_TITLE_BUTTON_TYPE.NONE
        }
        onRightButtonClick={() => goToAddTokens()}
      />

      <div
        className="flex  justify-between  items-center max-w-[325px] mx-auto border border-gray-300 rounded-lg my-4 p-2"
        // style={{ border: `1px solid ${accentColor}` }}
      >
        <input
          type="text"
          placeholder={`Enter a public address or ${
            chainId === 137 || chainId === 80002
              ? "Lens ID"
              : `${
                  (chainId === 1 || chainId === 11155111 || chainId === 5) &&
                  "ENS ID"
                }`
          } `}
          className="w-full focus:outline-none pl-1 bg-transparent pr-2 text-sm"
          value={enteredAddresses}
          onChange={handleInputChange}
          onFocus={handleFocus}
        />
        <Users
          onClick={() =>
            setIsAddressBookButtonClicked(!isAddressBookButtonClicked)
          }
          size={20}
          color={isAddressBookButtonClicked === true ? accentColor : "gray"}
          className={`ml-2   hover:scale-110`}
        />
      </div>

      {!isAddressBookButtonClicked ? (
        <div className="relative">
          {loader === true || errorMessage !== "" ? (
            <div className=" absolute w-full ">
              {errorMessage !== "" ? (
                <>
                  <p className="text-red-500 text-center text-md w-[80%] mx-auto">
                    {errorMessage}
                  </p>
                </>
              ) : (
                <>
                  <BeatLoader
                    color="#2563eb"
                    cssOverride={{ display: "flex", justifyContent: "center" }}
                  />
                </>
              )}
            </div>
          ) : (
            <>
              {isValid === true && (
                <div
                  className={`fixed top-0 left-0 w-full  transform transition-opacity duration-1000 ease-in opacity-0 z-20  ${
                    isValid && "opacity-100"
                  } ${isAddAddressModalActive === true ? "h-full" : ""}  `}
                >
                  <div className="absolute top-28 w-full z-50">
                    {generateAddressCard(cardAddress, userHandle)}
                  </div>
                </div>
              )}
            </>
          )}
          {transferData.length > 0 && (
            <div
              className={`  ${
                enteredAddresses !== "" || userHandle !== "" || isValid === true
                  ? " translate-y-16"
                  : ""
              } transition duration-[4000]  translate`}
            >
              <p className="text-md text-center font-semibold tracking-wide text-neutral-500 pt-2">
                Selected Addresses
              </p>
              {generateUniqueAddressCards()}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full h-full">
          <p className="text-md text-center font-semibold tracking-wide text-neutral-500">
            Address Book
          </p>
          <AddressBookEntries
            onClickOfAddressCard={(_address: string, _name: string) => {
              handleProceed(_address, _name, "");
            }}
          />
        </div>
      )}

      <RemoveModal
        isOpen={isBackModalOpen}
        onCancel={closeBackModal}
        onRemove={handleBack}
        message="Do you want to delete all the transactions?"
        actionBtnName="Delete"
      />
    </div>
  );
};

export default AddAddresses;
