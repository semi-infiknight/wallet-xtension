import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useRecoilState } from "recoil";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "react-feather";
import { useResolveAddress } from "@lens-protocol/react-web";
import { BeatLoader } from "react-spinners";

import AddressesCard from "../../components/AddressCard";
import search from "../../assets/search.svg";
import { transferState } from "../../state/TransferState";
import RemoveModal from "../../components/Modal";
import { log } from "../../utils/helper";
import { NFT, TransferStateType } from "../../constants/Types";
import { ASSET_TYPE } from "../../constants/Enums";
import { useConfig } from "../../context/ConfigProvider";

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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isCardSelected, setIsCardSelected] = useState<boolean>(false);
  const [isBackModalOpen, setIsBackModalOpen] = useState<boolean>(false);
  const [userHandleAddressLoading, setUserHandleAddressLoading] =
    useState(false);

  const [loader, setLoader] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const { execute } = useResolveAddress();
  const { chainId, provider } = useConfig();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState: NFT = location.state;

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

  // Create a hook for it

  const isEthereumAddress = (address: any) => {
    if (ethers.utils.isAddress(address)) {
      setLoader(false);
      setErrorMessage("");
      setEnteredAddresses("");

      return true;
    }

    return false;
  };

  // ENS AND LENS SUPPORT Create it as a hook

  const resolveLensId = async (_lensId: string) => {
    const lensId = _lensId.split(".");
    const result = await execute({ handle: `lens/${lensId[0]}` });

    if (result.isFailure()) {
      setErrorMessage("Please enter a valid ens or lens id");
      return;
    }

    setUserHandle(_lensId);
    if (result.value) {
      setCardAddress(result.value);
      setUserHandleAddressLoading(false);
      setEnteredAddresses("");

      setErrorMessage("");
    }

    setErrorMessage("Please enter a valid ens or lens id");
  };

  const resolveENSId = async (_ensId: string) => {
    try {
      const address = await provider.resolveName(_ensId);

      if (address !== null) {
        setUserHandle(_ensId);
        setCardAddress(address);
        setUserHandleAddressLoading(false);
        setEnteredAddresses("");

        setErrorMessage("");
      } else {
        setErrorMessage("Please enter a valid ens or lens id");
      }
    } catch (e: any) {
      if (e.message.includes("does not support ENS")) {
        setErrorMessage("Network does not support ENS");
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
      (chainId === 137 || chainId === 80001)
    ) {
      resolveLensId(_userID);
    } else if (
      ensHandle === ".eth" &&
      (chainId !== 1 || chainId !== 11155111 || chainId !== 5)
    ) {
      setErrorMessage("ENS is not supported for this network");
    } else if (
      lensHandle === ".lens" &&
      (chainId !== 137 || chainId !== 80001)
    ) {
      setErrorMessage("Lens is not supported for this network");
    }
  };

  const handleProceed = (address: string, _userHandle?: string) => {
    const uuid = crypto.randomUUID();

    if (locationState) {
      setTransferData((prevAddresses: TransferStateType[]) => [
        ...prevAddresses,
        {
          uid: uuid,
          name: "",
          address: sendToAddresses || address,
          assetType: ASSET_TYPE.NFT,

          nft: {
            address: locationState.address,
            collectionName: locationState.collectionName,
            id: locationState.id,
            imageUrl: locationState.imageUrl,
            name: locationState.name,
            description: locationState.description,
          },
        },
      ]);
    } else {
      setTransferData((prevAddresses) => [
        ...prevAddresses,
        {
          uid: uuid,
          name: _userHandle || "",
          address: sendToAddresses || address,
        },
      ]);
    }

    setLoader(false);
    setErrorMessage("");

    log("Transfer Data : ", transferData, "info");
    navigate("/dashboard/transaction/add-tokens");
  };

  const generateAddressCard = (
    _enteredAddresses: string,
    _userHandle?: string,
  ) => (
    <AddressesCard
      name={_userHandle || ""}
      addresses={_enteredAddresses}
      isSelected={selectedCardIndex === 1}
      getClickedAddress={receivedAddress}
      onClick={() => {
        handleCardClick(1);
        setIsCardSelected(true);

        if (isEthereumAddress(_enteredAddresses)) {
          setSendToAddresses(_enteredAddresses);
        }

        handleProceed(_enteredAddresses, userHandle);
        setErrorMessage("Please enter a valid ens or lens id");
      }}
    />
  );

  const handleInputChange = (e: any) => {
    const inputValue = e.target.value;

    setLoader(true);
    setErrorMessage("");

    setUserHandle("");
    if (chainId === 137 || chainId === 1 || chainId === 80001) {
      validateHandle(inputValue);
    } else if (enteredAddresses.charAt(0) !== "0") {
      setErrorMessage("ENS/Lens handle not supported");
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

  transferData.forEach(({ address, name }) => {
    if (!uniqueAddresses.has(address)) {
      uniqueAddresses.add(address);
      addressesAndHandles.push({ address, name });
    }
  });

  const generateUniqueAddressCards = () =>
    addressesAndHandles.map((addressAndHandles: any, index: number) => (
      <AddressesCard
        key={index}
        name={addressAndHandles.name}
        addresses={addressAndHandles.address}
        isSelected={selectedCardIndex === index}
        getClickedAddress={receivedAddress}
        onClick={() => {
          handleCardClick(index);
          setIsCardSelected(true);
          if (isEthereumAddress(addressAndHandles.address)) {
            setSendToAddresses(addressAndHandles.address);
          }

          handleProceed(addressAndHandles.address, addressAndHandles.name);
        }}
      />
    ));

  useEffect(() => {
    setIsValid(isEthereumAddress(enteredAddresses));
    setIsValid(isEthereumAddress(cardAddress));
    if (isValid === true) {
      setSendToAddresses(cardAddress);
      setLoader(false);
      setErrorMessage("");
      setEnteredAddresses("");
    } else if (
      isValid === false &&
      enteredAddresses !== "" &&
      enteredAddresses.charAt(0) === "0"
    ) {
      setErrorMessage("Please enter a valid ethereum address");
    }
  }, [
    enteredAddresses,
    cardAddress,
    selectedCardIndex,
    sendToAddresses,
    userHandleAddressLoading,
  ]);

  useEffect(() => {
    if (enteredAddresses === "") {
      setErrorMessage("");
      setLoader(false);
    }
  }, [enteredAddresses]);

  return (
    <div className="max-w-[350px]  mx-auto overflow-hidden no-scrollbar bg-[#1f1f20] h-full text-white">
      <header className="mb-4">
        <div className="relative flex items-center py-2">
          <button className="left-0 absolute " onClick={() => openBackModal()}>
            <ArrowLeft color="white" className="h-11 w-6 mx-3" />
          </button>
          <h1 className="text-xl font-semibold mx-auto">Select Address</h1>
          {transferData.length > 0 && (
            <button
              className="absolute right-0"
              onClick={() => goToAddTokens()}
            >
              <ArrowRight color="white" className="h-11 w-6 mx-3" />
            </button>
          )}
        </div>
      </header>

      <div className="flex items-center max-w-[325px] mx-auto border border-gray-300 rounded-lg my-4 p-2">
        <button className="min-w-fit pb-1 pr-1 opacity-60 ">
          <img className="h-6 mt-1" src={search} alt="searchIcon" />
        </button>
        <input
          type="text"
          placeholder="Enter address or ENS or Lens ID"
          className="w-full focus:outline-none pl-1 bg-transparent pr-2"
          value={enteredAddresses}
          onChange={handleInputChange}
          onFocus={handleFocus}
        />
      </div>

      <div className="relative">
        {loader === true || errorMessage !== "" || enteredAddresses !== "" ? (
          <div className=" absolute w-full ">
            {errorMessage !== "" ? (
              <>
                <p className="text-red-500 text-center">{errorMessage}</p>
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
                className={`absolute w-full transform transition-opacity duration-1000 ease-in opacity-0 ${
                  isValid && "opacity-100"
                } `}
              >
                {generateAddressCard(cardAddress, userHandle)}
              </div>
            )}
          </>
        )}
        {transferData.length > 0 && (
          <div
            className={`  ${
              enteredAddresses !== "" || userHandle !== "" || isValid === true
                ? " translate-y-24"
                : ""
            } transition duration-[4000]  translate`}
          >
            <p className="text-xl text-center font-semibold text-gray-500">
              Addresses
            </p>
            {generateUniqueAddressCards()}
          </div>
        )}
      </div>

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
