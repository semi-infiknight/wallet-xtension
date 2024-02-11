import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash } from "react-feather";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import {
  generateAddressIcon,
  getShortDisplayString,
  getChainDetails,
} from "../../utils/helper";
import RemoveModal from "../../components/Modal";
import { useConfig } from "../../context/ConfigProvider";
import { transferState } from "../../state/TransferState";
import AssetSelectionDrawer from "../../components/AssetSelectionDrawer";
import { TransferStateType } from "../../constants/Types";
import { ASSET_TYPE } from "../../constants/Enums";
import { Button } from "../../components/ui/button";

import addAddress from "../../assets/add-row-svgrepo-com.svg";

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

  const [uidToRemoveAddress, setUidToRemoveAddress] = useState<string>("");
  const [uidForAddingAsset, setUidForAddingAsset] = useState<string>("");

  const [isRemoveTokenModalOpen, setIsRemoveTokenModalOpen] = useState(false);

  const [uidToRemoveToken, setUidToRemoveToken] = useState<string>("");

  const [enteredAmount, setEnteredAmount] = useState<number>(0);
  const [isEnteredAmountValid, setIsEnteredAmountValid] = useState({
    valid: false,
    uid: "",
  });

  const openAddAssetModal = (uid: string) => {
    setUidForAddingAsset(uid);
    setTokenModalOpen(true);
  };

  const closeAddTokenModal = (uid: string) => {
    if (uid === uidForAddingAsset) setTokenModalOpen(false);
  };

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
    const updatedAmount =
      transferData &&
      transferData.map((transferDetail: TransferStateType) => {
        const data: TransferStateType = { ...transferDetail };

        if (transferDetail.uid === uid) {
          const { token } = data;

          if (token) {
            data.token = {
              ...token,
              amount: enteredAmount,
            };
          }
        }

        return data;
      });

    setTransferData(updatedAmount);
  };

  const openRemoveTokenModal = (uid: string) => {
    setUidToRemoveToken(uid);
    setIsRemoveTokenModalOpen(true);
  };

  const closeRemoveTokenModal = () => {
    setIsRemoveTokenModalOpen(false);
  };

  const handelRemoveToken = () => {
    const updatedTransferData = transferData.map((transferDetail) => {
      const data = { ...transferDetail };

      if (transferDetail.uid === uidToRemoveToken) {
        delete data.assetType;
        delete data.nft;
        delete data.token;
      }

      return data;
    });

    setTransferData(updatedTransferData);

    setIsRemoveTokenModalOpen(false);
  };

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

    if (transferData.length === 0) {
      navigate("/dashboard/transaction/add-address");
    }
  };

  const validateTransferDetails = (_transferData: TransferStateType[]) => {
    const uniqueAssetTypes = Array.from(
      new Set(_transferData.map((t) => t.assetType)),
    );

    if (
      uniqueAssetTypes.includes(ASSET_TYPE.NFT) &&
      uniqueAssetTypes.includes(ASSET_TYPE.TOKEN)
    ) {
      const checkValid: boolean[] = [];

      _transferData.forEach((transaction) => {
        if (
          transaction.assetType === ASSET_TYPE.NFT &&
          transaction.nft &&
          transaction.nft.address &&
          transaction.nft.id
        ) {
          checkValid.push(true);
        } else if (
          transaction.assetType === ASSET_TYPE.TOKEN &&
          transaction.token &&
          transaction.token.address &&
          transaction.token.symbol &&
          transaction.token.decimal &&
          transaction.token.balance &&
          transaction.token.balance > 0 &&
          transaction.token.amount &&
          transaction.token.amount > 0 &&
          transaction.token.amount < transaction.token.balance
        ) {
          checkValid.push(true);
        } else {
          checkValid.push(false);
        }
      });

      return !checkValid.filter((x) => x === false).length;
    }

    if (uniqueAssetTypes.includes(ASSET_TYPE.NFT)) {
      return _transferData.every(
        (transaction) =>
          transaction.assetType === ASSET_TYPE.NFT &&
          transaction.nft &&
          transaction.nft.address &&
          transaction.nft.id,
      );
    }

    if (uniqueAssetTypes.includes(ASSET_TYPE.TOKEN)) {
      return _transferData.every(
        (transaction) =>
          transaction.assetType === ASSET_TYPE.TOKEN &&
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

    return false;
  };

  const handelProceedButton = () => {
    if (validateTransferDetails(transferData) && transferData.length > 0) {
      navigate("/dashboard/transaction/approve-transactions");
    }
  };

  useEffect(() => {
    validateTransferDetails(transferData);
  }, [transferData]);

  if (transferData.length === 0) navigate("/dashboard/transaction/add-address");

  return (
    <>
      <div className="h-full w-full relative mx-auto  bg-primary-bg  ">
        <header className="mb-4">
          <div className="relative py-2 flex flex-row items-center text-white">
            <button
              className="absolute left-0"
              onClick={() => navigate("/dashboard/transaction/add-address")}
            >
              <ArrowLeft className="h-11 w-6 mx-3" />
            </button>
            <h1 className="text-lg font-semibold mx-auto">Add Assets</h1>
          </div>
        </header>

        <div className="text-md flex justify-between items-start bg-card-bg2 border border-black  w-full max-w-[325px]  mx-auto py-2 px-3 rounded-xl text-gray-200">
          <div>
            <h1 className=" text-gray-300 font-semibold">From</h1>
            <div className="flex gap-2 justify-center items-center">
              <img
                className="h-6 rounded-lg border  border-white"
                src={generateAddressIcon(smartAccountAddress)}
                alt="address icon "
              />
              <p className="font-semibold tracking-wide text-sm">
                {getShortDisplayString(smartAccountAddress)}
              </p>
            </div>
          </div>
          <div className="text-gray-200 my-auto flex justify-center item-center gap-2 ">
            <img
              className="h-9 border rounded-full p-1 "
              src={currentChainData.logo}
              alt={currentChainData.name}
            />
            <p className="text-sm font-semibold w-[85px]">
              {currentChainData.name}{" "}
            </p>
          </div>
        </div>

        <div className="overflow-y-scroll max-h-[450px]  mt-2">
          {transferData.map((transaction) => (
            <div key={transaction.uid}>
              <div className="flex flex-col gap-2 bg-secondary-bg max-w-[325px] border rounded-xl py-2 px-2 border-black mx-auto mt-5 text-white shadow-md text-md">
                <div className=" flex  justify-between   bg-card-bg2 border border-black py-2 px-2 rounded-lg">
                  <div className="flex justify-center item-center gap-2">
                    <img
                      className="h-7 border rounded-lg my-auto"
                      src={generateAddressIcon(transaction.address)}
                      alt="generate it from the token"
                    />
                    {transaction.name === "" ? (
                      <p className="font-medium">
                        {getShortDisplayString(transaction.address)}
                      </p>
                    ) : (
                      <div className="flex  gap-3 font-medium">
                        <p>{transaction.name} </p>
                        <p className="text-sm my-auto">
                          ({getShortDisplayString(transaction.address)})
                        </p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      openRemoveAddressModal(transaction.uid);
                    }}
                  >
                    <Trash className="h-6 w-6" />
                  </button>
                </div>

                {isEnteredAmountValid.valid === false &&
                isEnteredAmountValid.uid === transaction.uid &&
                transaction.assetType === ASSET_TYPE.TOKEN ? (
                  <div>
                    <h1 className="font-semibold text-xs text-red-500 px-2 tracking-wide  text-center">
                      Amount exceeds available balance. Please adjust.
                    </h1>
                  </div>
                ) : (
                  <></>
                )}

                {transaction.assetType ? (
                  <>
                    <div className="flex bg-card-bg2 border  border-black py-3  gap-2 rounded-lg px-2   justify-between w-full items-center ">
                      <div
                        onClick={() => {
                          openAddAssetModal(transaction.uid);
                        }}
                        className="flex justify-center items-center gap-2"
                      >
                        <img
                          className="h-8 w-8 object-scale-down "
                          src={
                            transaction.assetType === ASSET_TYPE.TOKEN
                              ? transaction.token?.logo
                              : transaction.nft?.imageUrl
                          }
                          alt="tokenIcon"
                        />

                        <div className="flex flex-col items-start ">
                          {transaction.assetType === ASSET_TYPE.TOKEN ? (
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
                              <p className="text-sm">
                                <span className="mr-1">Token Address:</span>
                                {getShortDisplayString(
                                  transaction.nft?.address,
                                )}
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {transaction.assetType === ASSET_TYPE.TOKEN ? (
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
                            <p className="text-sm "></p>
                          </div>
                        </>
                      ) : (
                        <></>
                      )}
                    </div>

                    <div className="flex justify-between px-2 text-sm">
                      <p className="font-semibold text-sm">
                        {transaction.assetType === ASSET_TYPE.TOKEN ? (
                          <>
                            Balance{" "}
                            <span className="text-sm">
                              {transaction.token?.balance}
                            </span>
                          </>
                        ) : (
                          <>{transaction.nft?.collectionName}</>
                        )}
                      </p>

                      <button
                        onClick={() => {
                          openRemoveTokenModal(transaction.uid);
                        }}
                        className="text-red-500 font-semibold text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="self-center  bg-card-bg2 border border-black  px-2 py-1 rounded-lg mt-2 text-white  ">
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
              </div>
              <AssetSelectionDrawer
                isOpen={
                  isTokenModalOpen && uidForAddingAsset === transaction.uid
                }
                onClose={closeAddTokenModal}
                uid={transaction.uid}
              />
            </div>
          ))}

          <div className="flex justify-center item-center mt-10 pb-28  ">
            <button
              onClick={() => {
                navigate("/dashboard/transaction/add-address");
              }}
              className="relative"
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <img
                      src={addAddress}
                      alt="add more addresses"
                      className="h-11"
                    />
                  </TooltipTrigger>
                  <TooltipContent className=" absolute  top-12 -right-24 bg-secondary-bg text-white border-black">
                    <p className="whitespace-nowrap">Add more addresses</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </button>
          </div>
        </div>

        <div className=" absolute bottom-2  flex justify-center items-center w-full  ">
          <Button
            disabled={!validateTransferDetails(transferData)}
            onClick={() => handelProceedButton()}
            size={"tsx"}
            variant={"tsxButton"}
          >
            Proceed
          </Button>
        </div>

        <RemoveModal
          onCancel={closeRemoveAddressModal}
          onRemove={handleRemoveAddress}
          isOpen={isRemoveAddressModalOpen}
          message="Do you want to delete the address for the transaction"
          actionBtnName="Delete"
        />
        <RemoveModal
          onCancel={closeRemoveTokenModal}
          onRemove={handelRemoveToken}
          isOpen={isRemoveTokenModalOpen}
          message="Do you want to remove the token?"
          actionBtnName="Remove"
        />
      </div>
    </>
  );
};

export default AddTokens;
