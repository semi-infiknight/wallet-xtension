import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash } from "react-feather";

import {
  generateAddressIcon,
  getShortDisplayString,
  getChainDetails,
  log,
} from "../../utils/helper";
import RemoveModal from "../../components/Modal";
import { useConfig } from "../../context/ConfigProvider";
import { transferState } from "../../state/TransferState";
import addMoreAddress from "../../assets/addUser.svg";
import AssetSelectionDrawer from "../../components/AssetSelectionDrawer";
import { TransferStateType } from "../../constants/Types";

const AddTokens = () => {
  const { smartAccountAddress, chainId } = useConfig();
  const currentChainData = {
    name: getChainDetails(chainId).name,
    logo: getChainDetails(chainId).chainUri,
  };
  const [transferData, setTransferData] = useRecoilState(transferState);

  const navigate = useNavigate();
  const [isTokenModalOpen, setTokenModalOpen] = useState<boolean>(false);
  const [isRemoveAddressModalOpen, setIsRemoveAddressModalOpen] =
    useState(false);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isTokenAddedForAddresses, setIsTokenAddedForAddresses] =
    useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isTokenAmountValidForAddresses, setIsTokenAmountValidForAddresses] =
    useState<boolean>(false);
  const [uidToRemoveAddress, setUidToRemoveAddress] = useState<string>("");
  const [uidForAddingAsset, setUidForAddingAsset] = useState<string>("");

  const [isRemoveTokenModalOpen, setIsRemoveTokenModalOpen] = useState(false);

  const [uidToRemoveToken, setUidToRemoveToken] = useState<string>("");

  const [enteredAmount, setEnteredAmount] = useState<number>();
  const [isEnteredAmountValid, setIsEnteredAmountValid] = useState({
    valid: false,
    uid: "",
  });

  // ADD TOKEN FUNCTIONS
  const openAddAssetModal = (uid: string) => {
    setUidForAddingAsset(uid);
    setTokenModalOpen(true);
  };

  const closeAddTokenModal = (uid: string) => {
    if (uid === uidForAddingAsset) setTokenModalOpen(false);
  };

  // Adding Amount

  const handelAmountChange = (e: any, uid: string) => {
    setIsEnteredAmountValid({
      valid: true,
      uid,
    });
    const _enteredAmount = parseFloat(e.target.value);

    const isAmountValid = transferData.some(
      (transferDetails) =>
        transferDetails.uid === uid &&
        transferDetails.token?.balance &&
        transferDetails.token.balance >= _enteredAmount,
    );

    if (isAmountValid) {
      setEnteredAmount(_enteredAmount);
    } else {
      setIsEnteredAmountValid({
        valid: false,
        uid,
      });
    }
  };

  const updateAmount = (uid: string) => {
    const updatedAmount = transferData.map(
      (transferDetail: TransferStateType) =>
        transferDetail.uid === uid
          ? {
              ...transferDetail,
              assetType: "token",
              token: {
                amount: enteredAmount,

                address: transferDetail.token?.address,
                decimal: transferDetail.token?.decimal,
                logo: transferDetail.token?.logo,
                name: transferDetail.token?.name,
                symbol: transferDetail.token?.symbol,
                balance: transferDetail.token?.balance,
              },
            }
          : transferDetail,
    );

    setTransferData(updatedAmount);
  };

  //  REMOVE TOKEN FUNCIOTNS
  const openRemoveTokenModal = (uid: string) => {
    setUidToRemoveToken(uid);
    setIsRemoveTokenModalOpen(true);
  };

  const closeRemoveTokenModal = () => {
    setIsRemoveTokenModalOpen(false);
  };

  const handelRemoveToken = () => {
    const updatedTransferData = transferData.map((transferDetail) =>
      transferDetail.uid === uidToRemoveToken
        ? {
            ...transferDetail,
            assetType: "",
            nft: {
              address: "",
              collectionName: "",
              id: "",
              imageUrl: "",
              name: "",
              description: "",
            },
            token: {
              address: "",
              decimal: 0,
              logo: "",
              name: "",
              symbol: "",
              balance: 0,
              amount: 0,
            },
          }
        : transferDetail,
    );

    setTransferData(updatedTransferData);

    setIsRemoveTokenModalOpen(false);
  };

  // Reomve Address Functions
  const openRemoveAddressModal = (uid: string) => {
    setUidToRemoveAddress(uid);
    setIsRemoveAddressModalOpen(true);
  };

  const closeRemoveAddressModal = () => {
    setIsRemoveAddressModalOpen(false);
  };

  const handleRemoveAddress = () => {
    setTransferData((prevAddresses) =>
      prevAddresses.filter(
        (transferDetails) => transferDetails.uid !== uidToRemoveAddress,
      ),
    );
    setIsRemoveAddressModalOpen(false);

    // Check this line and remove it
    if (transferData.length === 0) {
      navigate("/dashboard/transaction/add-address");
    }
  };
  const validateTransferDetails = (_transferData: TransferStateType[]) => {
    const assetTypeArray: any = [];

    _transferData.map((transaction: TransferStateType) => {
      if (transaction.assetType === "nft") {
        assetTypeArray.push("nft");
      } else if (transaction.assetType === "token") {
        assetTypeArray.push("token");
      }

      return null;
    });

    const uniqueAssetTypes = Array.from(new Set(assetTypeArray));

    if (
      uniqueAssetTypes.includes("nft") &&
      uniqueAssetTypes.includes("token")
    ) {
      // Check if every transaction of asset type nft has address and id
      const nftValid = _transferData.every(
        (transaction) =>
          transaction.assetType === "nft" &&
          transaction.nft &&
          transaction.nft.address &&
          transaction.nft.id,
      );

      const tokenValid = _transferData.every(
        (transaction) =>
          transaction.assetType === "token" &&
          transaction.token &&
          transaction.token.address &&
          transaction.token.symbol &&
          transaction.token.decimal &&
          transaction.token.balance &&
          transaction.token.balance > 0 &&
          transaction.token.amount &&
          transaction.token.amount > 0 &&
          transaction.token.amount < transaction.token.balance,
      );

      return !(nftValid && tokenValid);
    }

    if (uniqueAssetTypes.includes("nft")) {
      return _transferData.every(
        (transaction) =>
          transaction.assetType === "nft" &&
          transaction.nft &&
          transaction.nft.address &&
          transaction.nft.id,
      );
    }

    if (uniqueAssetTypes.includes("token")) {
      return _transferData.every(
        (transaction) =>
          transaction.assetType === "token" &&
          transaction.token &&
          transaction.token.address &&
          transaction.token.symbol &&
          transaction.token.decimal &&
          transaction.token.balance &&
          transaction.token.balance > 0 &&
          transaction.token.amount &&
          transaction.token.amount < transaction.token.balance,
      );
    }

    return true; // If no specific asset types found, consider it valid
  };

  const handelProceedButton = () => {
    log(
      "Transfer data before going to approve screen",
      transferData,
      "success",
    );
    if (validateTransferDetails(transferData)) {
      navigate("/dashboard/transaction/approve-transactions");
    }
  };

  useEffect(() => {
    validateTransferDetails(transferData);
  }, [transferData]);

  if (transferData.length === 0) navigate("/dashboard/transaction/add-address");

  return (
    <>
      <div className=" max-w-[350px] mx-auto  bg-[#1f1f20]  ">
        <header className="mb-4">
          <div className="flex flex-row items-center text-white">
            <button
              onClick={() => navigate("/dashboard/transaction/add-address")}
            >
              <ArrowLeft className="h-11 w-6 mx-3" />
            </button>
            <h1 className="text-xl font-semibold mx-auto">Add Assets</h1>
          </div>
        </header>

        {/* Pass the address of our wallet  */}
        <div className="flex justify-between items-start bg-gray-800  border border-gray-700  w-full max-w-[325px] mx-auto py-2 px-3 rounded-xl text-gray-200">
          <div>
            <h1 className="text-xl text-gray-300 font-semibold">From</h1>
            <div className="flex gap-2 justify-center items-center">
              <img
                className="h-6 rounded-lg border  border-white"
                src={generateAddressIcon(smartAccountAddress)}
                alt="address icon "
              />
              <p className="text-base font-semibold tracking-wide ">
                {getShortDisplayString(smartAccountAddress)}
              </p>
            </div>
          </div>
          <div className="text-base text-gray-200 my-auto flex justify-center item-center gap-2 ">
            <img
              className="h-9 border rounded-full p-1 "
              src={currentChainData.logo}
              alt={currentChainData.name}
            />
            <p className="text-[15px] font-semibold w-[85px]">
              {currentChainData.name}{" "}
            </p>
          </div>
        </div>

        {/* CardSection  */}
        <div className="overflow-y-scroll max-h-[450px]  mt-2">
          {transferData.map((transaction) => (
            <div key={transaction.uid}>
              <div className="flex flex-col gap-2 bg-gray-800 max-w-[325px] border rounded-xl py-2 px-2 border-gray-700 mx-auto mt-5 text-white shadow-md text-base">
                <div className=" flex  justify-between   bg-gray-700 border border-gray-700 py-2 px-2 rounded-lg">
                  <div className="flex justify-center item-center gap-2">
                    <img
                      className="h-7 border rounded-lg my-auto"
                      src={generateAddressIcon(transaction.address)}
                      alt="generate it from the token"
                    />
                    <p className="font-medium">
                      {getShortDisplayString(transaction.address)}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      openRemoveAddressModal(transaction.uid);
                    }}
                  >
                    <Trash className="h-6 w-6" />
                  </button>
                </div>
                {/* Amount exceeds available balance. Please adjust
                 Balance too low for the requested amount.
                 Insufficient balance. Please enter a valid amount.
                 Your entered amount exceeds your available balance.
                 */}

                {isEnteredAmountValid.valid === false &&
                isEnteredAmountValid.uid === transaction.uid &&
                transaction.assetType === "token" ? (
                  <div>
                    <h1 className="font-semibold text-sm text-red-500 px-2 tracking-wide  text-center">
                      Amount exceeds available balance. Please adjust.
                    </h1>
                  </div>
                ) : (
                  <></>
                )}

                {/* TOKEN CARD SECTION */}
                {transaction.assetType ? (
                  <>
                    <div className="flex bg-gray-700 border-gray-700 py-3  gap-2 rounded-lg px-2   justify-between w-full items-center ">
                      <div
                        onClick={() => {
                          openAddAssetModal(transaction.uid);
                        }}
                        className="flex justify-center items-center gap-2"
                      >
                        <img
                          className="h-8 w-8 object-scale-down "
                          src={
                            transaction.assetType === "token"
                              ? transaction.token?.logo
                              : transaction.nft?.imageUrl
                          }
                          alt="tokenIcon"
                        />

                        <div className="flex flex-col items-start ">
                          {transaction.assetType === "token" ? (
                            <>
                              <p>{transaction.token?.symbol}</p>
                              <p className="text-sm">
                                {transaction.token?.name}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="tracking-wide">
                                {transaction.nft?.collectionName} #
                                {transaction.nft?.id}
                              </p>
                              <p className="text-[11px]">
                                <span className="font-semibold mr-1">
                                  Token Address:
                                </span>
                                {getShortDisplayString(
                                  transaction.nft?.address,
                                )}
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {transaction.assetType === "token" ? (
                        <>
                          <div className="flex flex-col items-end ">
                            <input
                              className="bg-transparent  border-black outline-none max-w-[80px] text-right"
                              type="number"
                              min={0}
                              placeholder="0"
                              defaultValue={`${
                                transaction.token?.amount === 0
                                  ? ""
                                  : transaction.token?.amount
                              }`}
                              onChange={(e: any) =>
                                handelAmountChange(e, transaction.uid)
                              }
                              onBlurCapture={() =>
                                updateAmount(transaction.uid)
                              }
                            />
                            <p className="text-sm ">$ 00.00</p>
                          </div>
                        </>
                      ) : (
                        <></>
                      )}
                    </div>

                    {/* balance and remove token  */}
                    <div className="flex justify-between px-2 text-sm ">
                      <p className="font-semibold">
                        {transaction.assetType === "token" ? (
                          <>
                            Balance <span>{transaction.token?.balance}</span>
                          </>
                        ) : (
                          <>{transaction.nft?.collectionName}</>
                        )}
                      </p>
                      {/* Make a function to create the data of tokens added from the transferData  */}
                      <button
                        onClick={() => {
                          openRemoveTokenModal(transaction.uid);
                        }}
                        className="text-red-500 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="self-center  bg-gray-900 border border-black  px-2 py-1 rounded-lg mt-2 text-white  ">
                      <button
                        onClick={() => {
                          openAddAssetModal(transaction.uid);
                        }}
                        className="font-semibold tracking-widest "
                      >
                        Select Asset
                      </button>
                    </div>
                  </>
                )}
                {/* MODAL FOR SELECTING THE TOKENS  */}
                <AssetSelectionDrawer
                  isOpen={
                    isTokenModalOpen && uidForAddingAsset === transaction.uid
                  }
                  onClose={closeAddTokenModal}
                  uid={transaction.uid}
                />
              </div>
            </div>
          ))}
          {/* Add more addresses  */}
          <div className="flex justify-center item-center mt-10 pb-28  ">
            <button
              onClick={() => {
                navigate("/dashboard/transaction/add-address");
              }}
            >
              <img
                className="h-12 "
                src={addMoreAddress}
                alt="add more addresses"
              />
            </button>
          </div>
        </div>

        {/* Modal to remove Address  */}
        <RemoveModal
          onCancel={closeRemoveAddressModal}
          onRemove={handleRemoveAddress}
          isOpen={isRemoveAddressModalOpen}
          message="Do you want to delete the address for the transaction"
          actionBtnName="Delete"
        />
        {/* Modal to remove token  */}
        <RemoveModal
          onCancel={closeRemoveTokenModal}
          onRemove={handelRemoveToken}
          isOpen={isRemoveTokenModalOpen}
          message="Do you want to remove the token?"
          actionBtnName="Remove"
        />
      </div>
      {/* ######################## PROCEED SECTION ######################## */}
      <button
        disabled={!validateTransferDetails(transferData)}
        onClick={handelProceedButton}
        className={`${
          isTokenAddedForAddresses && isTokenAmountValidForAddresses
            ? "border-white"
            : "text-opacity-50 "
        } bg-gray-950 border-gray-500 hover:bg-black fixed left-1/2 translate-x-[-50%] bottom-4  flex justify-center items-center shadow-lg  text-white  border-2    rounded-lg  py-2 min-w-[325px] max-w-[350px] 
          ${!validateTransferDetails(transferData) ? "bg-red-600" : ""}
        `}
      >
        <h1 className="text-xl font-semibold tracking-wider">Review</h1>
      </button>
    </>
  );
};

export default AddTokens;
