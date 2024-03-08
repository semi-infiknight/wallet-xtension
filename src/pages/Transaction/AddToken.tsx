import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import { Plus, X } from "react-feather";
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
import {
  AssetType,
  NFT,
  Token,
  TransferStateType,
  UIDSForAddingAndRemovingAssetsType,
} from "../../constants/Types";
import { ASSET_TYPE, PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import { Button } from "../../components/ui/button";
import PageTitle from "../../components/PageTitle";

const AddTokens = () => {
  const { smartAccountAddress, chainId } = useConfig();
  const currentChainData = {
    name: getChainDetails(chainId).name,
    logo: getChainDetails(chainId).chainUri,
  };
  const [transferData, setTransferData] = useRecoilState(transferState);

  const navigate = useNavigate();
  const [isAssetSelectionDrawerOpen, setIsAssetSelectionDrawerOpen] =
    useState<boolean>(false);
  const [isRemoveAddressModalOpen, setIsRemoveAddressModalOpen] =
    useState(false);

  const [uidToRemoveAddress, setUidToRemoveAddress] = useState<string>("");
  const [uidsForAddingAsset, setUidsForAddingAsset] =
    useState<UIDSForAddingAndRemovingAssetsType>({
      transactionUID: "",
      assetUID: "",
    });
  const [uidsToRemoveAsset, setUidsToRemoveAsset] =
    useState<UIDSForAddingAndRemovingAssetsType>({
      transactionUID: "",
      assetUID: "",
    });

  const [isRemoveTokenModalOpen, setIsRemoveTokenModalOpen] = useState(false);

  const [enteredAmount, setEnteredAmount] = useState<number>(0);

  const openAssetSelectionDrawer = (
    _transactionUID: string,
    _assetUID: string,
  ) => {
    setUidsForAddingAsset({
      transactionUID: _transactionUID,
      assetUID: _assetUID,
    });
    setIsAssetSelectionDrawerOpen(true);
  };

  const closeAssetSelectionDrawer = (uid: string) => {
    if (uid === uidsForAddingAsset.transactionUID)
      setIsAssetSelectionDrawerOpen(false);
  };

  const handelAmountChange = (
    e: any,
    _transactionUID: string,
    _assetUID: string,
  ) => {
    const _enteredAmount = parseFloat(e.target.value);

    const isAmountValid = transferData.some((transferDetails) => {
      if (transferDetails.uid === _transactionUID && transferDetails.assets) {
        const asset = transferDetails.assets.find(
          (_asset) => _asset.assetUID === _assetUID,
        );

        if (asset && asset.assetType === ASSET_TYPE.TOKEN) {
          const { tokenDetails } = asset;

          if (tokenDetails && tokenDetails.balance) {
            return tokenDetails.balance >= _enteredAmount;
          }
        }
      }

      return false;
    });

    if (isAmountValid) {
      setEnteredAmount(_enteredAmount);
    }
  };

  const updateAmount = (transactionUID: string, assetUID: string) => {
    const updatedAmount = transferData.map(
      (transferDetail: TransferStateType) => {
        const data: TransferStateType = { ...transferDetail };

        if (transferDetail.uid === transactionUID && data.assets) {
          const updatedAssets = data.assets.map((asset) => {
            if (
              asset.assetUID === assetUID &&
              asset.assetType === ASSET_TYPE.TOKEN
            ) {
              const { tokenDetails } = asset;

              if (tokenDetails) {
                return {
                  ...asset,
                  tokenDetails: {
                    ...tokenDetails,
                    amount: enteredAmount,
                  },
                };
              }
            }

            return asset;
          });

          data.assets = updatedAssets;
        }

        return data;
      },
    );

    setTransferData(updatedAmount);
  };

  const openRemoveAssetModal = (transactionUID: string, assetUID: string) => {
    setUidsToRemoveAsset({ transactionUID, assetUID });
    setIsRemoveTokenModalOpen(true);
  };

  const closeRemoveTokenModal = () => {
    setIsRemoveTokenModalOpen(false);
  };

  const handelRemoveToken = () => {
    const { transactionUID, assetUID } = uidsToRemoveAsset;

    const updatedTransferData = transferData.map((transferDetail) => {
      const data = { ...transferDetail };

      if (transferDetail.uid === transactionUID && data.assets) {
        data.assets = data.assets.filter(
          (asset) => asset.assetUID !== assetUID,
        );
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
      new Set(_transferData.flatMap((t) => t.assets.map((a) => a.assetType))),
    );

    const hasNFT = uniqueAssetTypes.includes(ASSET_TYPE.NFT);
    const hasTOKEN = uniqueAssetTypes.includes(ASSET_TYPE.TOKEN);

    if (hasNFT && hasTOKEN) {
      return _transferData.every((transaction) => {
        const hasValidNFT =
          transaction.assets.some(
            (asset) =>
              asset.assetType === ASSET_TYPE.NFT &&
              asset.nftDetails &&
              asset.nftDetails.address &&
              asset.nftDetails.id,
          ) || !hasNFT;

        const hasValidTOKEN =
          transaction.assets.some(
            (asset) =>
              asset.assetType === ASSET_TYPE.TOKEN &&
              asset.tokenDetails &&
              asset.tokenDetails.address &&
              asset.tokenDetails.symbol &&
              asset.tokenDetails.decimal &&
              asset.tokenDetails.balance &&
              asset.tokenDetails.balance > 0 &&
              asset.tokenDetails.amount &&
              asset.tokenDetails.amount > 0 &&
              asset.tokenDetails.amount <= asset.tokenDetails.balance,
          ) || !hasTOKEN;

        return hasValidNFT && hasValidTOKEN;
      });
    }

    if (hasNFT) {
      return _transferData.every((transaction) =>
        transaction.assets.some(
          (asset) =>
            asset.assetType === ASSET_TYPE.NFT &&
            asset.nftDetails &&
            asset.nftDetails.address &&
            asset.nftDetails.id,
        ),
      );
    }

    if (hasTOKEN) {
      return _transferData.every((transaction) => {
        const isValid = transaction.assets.some(
          (asset) =>
            asset.assetType === ASSET_TYPE.TOKEN &&
            asset.tokenDetails &&
            asset.tokenDetails.address &&
            asset.tokenDetails.symbol &&
            asset.tokenDetails.decimal &&
            asset.tokenDetails.balance &&
            asset.tokenDetails.balance > 0 &&
            asset.tokenDetails.amount &&
            asset.tokenDetails.amount <= asset.tokenDetails.balance,
        );

        return isValid;
      });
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
  }, [transferData, enteredAmount]);

  if (transferData.length === 0) navigate("/dashboard/transaction/add-address");

  const generateTokenCard = (
    _token: Token,
    _transactionUID: string,
    _assetUID: string,
  ) => (
    <>
      <div className="group flex relative flex-col gap-2 justify-center items-center w-full py-1 ">
        <div className="flex  w-[95%] place-self-end bg-card-bg2 border  border-black py-1  gap-2 rounded-lg px-2   h-12  justify-between  items-center z-20 ">
          <div
            onClick={() => {
              openAssetSelectionDrawer(_transactionUID, _assetUID);
            }}
            className="flex justify-center items-center gap-2 hover:cursor-pointer"
          >
            <img
              className="h-8  object-scale-down rounded-full  "
              src={_token.logo}
              alt="tokenIcon"
            />

            <div className="flex flex-col items-start z-10 ">
              <div className=" flex flex-col ">
                <div className="flex justify-start items-center gap-1">
                  <p className="text-sm place-self-center text-center font-semibold">
                    {_token.symbol}
                  </p>
                </div>
                <p className="text-xs ">
                  Balance: <span>{Number(_token?.balance).toFixed(5)}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end text-sm  px-1">
            <div className=" flex gap-2 ">
              <input
                className="bg-transparent  border-black outline-none max-w-[50px] text-right "
                type="number"
                min={0}
                placeholder="0"
                defaultValue={`${_token?.amount === 0 ? "" : _token?.amount}`}
                onChange={(e: any) =>
                  handelAmountChange(e, _transactionUID, _assetUID)
                }
                onBlurCapture={() => {
                  updateAmount(_transactionUID, _assetUID);
                  setEnteredAmount(0);
                }}
              />
            </div>

            {/* <p className="text-xs text-gray-200">$0.19 USD</p> */}
          </div>
        </div>

        <button
          onClick={() => {
            openRemoveAssetModal(_transactionUID, _assetUID);
          }}
          className="absolute group top-[-0.15em] right-[-0.1em] bg-neutral-500 border border-black hover:bg-[#b91c1c] font-semibold text-sm -z-10 group-hover:z-20  rounded-full "
        >
          <X size={11} color="black" />
        </button>

        <div className="absolute w-4 h-20 border-l-2 border-b rounded-bl-xl border-neutral-700 top-[-2.75em] left-[0.25em] z-10 "></div>
      </div>
    </>
  );

  const generateNFTCard = (
    _nft: NFT,
    _transactionUID: string,
    _assetUID: string,
  ) => (
    <>
      <div className="group flex relative flex-col gap-2 justify-center items-center w-full py-1">
        <div className="flex  w-[95%] place-self-end bg-card-bg2 border  border-black py-1  gap-2 rounded-lg px-2  h-12  justify-between  items-center z-20 ">
          <div
            onClick={() => {
              openAssetSelectionDrawer(_transactionUID, _assetUID);
            }}
            className="flex justify-center items-center gap-2 hover:cursor-pointer"
          >
            <img
              className="h-8  object-scale-down rounded-lg  "
              src={_nft.imageUrl}
              alt="tokenIcon"
            />

            <div className="flex flex-col items-start z-10 leading-4 ">
              <p className="tracking-wide text-sm font-semibold ">
                {_nft.collectionName} #{_nft.id}
              </p>
              <p className="text-xs">
                <span className="mr-1">Token Address:</span>
                {getShortDisplayString(_nft.address)}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            openRemoveAssetModal(_transactionUID, _assetUID);
          }}
          className="absolute group top-[-0.15em] right-[-0.1em] bg-neutral-500 border border-black hover:bg-[#b91c1c] font-semibold text-sm -z-10 group-hover:z-20  rounded-full "
        >
          <X size={11} color="black" />
        </button>

        <div className="absolute w-4 h-20 border-l-2 border-b rounded-bl-xl border-neutral-700 top-[-2.75em] left-[0.25em] z-10 "></div>
      </div>
    </>
  );

  const generateAssetCard = (_asset: AssetType, _transactionUID: string) => {
    if (_asset.assetType === ASSET_TYPE.TOKEN && _asset.tokenDetails) {
      return generateTokenCard(
        _asset.tokenDetails,
        _transactionUID,
        _asset.assetUID,
      );
    }

    if (_asset.assetType === ASSET_TYPE.NFT && _asset.nftDetails) {
      return generateNFTCard(
        _asset.nftDetails,
        _transactionUID,
        _asset.assetUID,
      );
    }

    return <></>;
  };

  return (
    <>
      <div className="h-full w-full relative mx-auto  bg-primary-bg  ">
        <PageTitle
          title="Add Assets"
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/dashboard/transaction/add-address"
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
        />

        <div className="text-md flex justify-between items-center bg-card-bg2 border border-black  w-full max-w-[325px]  mx-auto py-2 px-3 rounded-xl text-gray-200">
          <div className="flex gap-2">
            <h1 className=" text-gray-300 font-semibold">From</h1>
            <div className="flex gap-1 justify-center items-center">
              <img
                className="h-6 rounded-lg border  border-white"
                src={generateAddressIcon(smartAccountAddress)}
                alt="address icon "
              />
              <p className="font-semibold tracking-wide text-sm">
                {getShortDisplayString(smartAccountAddress)}
              </p>
              {/* <ChevronDown size={20} /> */}
            </div>
          </div>
          <div className="text-gray-200 my-auto flex justify-center item-center gap-2 ">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <img
                    className="h-9  rounded-full p-1 "
                    src={currentChainData.logo}
                    alt={currentChainData.name}
                  />
                </TooltipTrigger>
                <TooltipContent className=" absolute w-fit text-nowrap right-0 top-10 bg-secondary-bg text-white border-black">
                  <p>{currentChainData.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* <p className="flex justify-center items-center text-sm font-semibold w-[85px] ">
              {currentChainData.name}{" "}
            </p> */}
          </div>
        </div>

        <p className=" mt-2 text-sm text-center">Recipients</p>
        <div className="overflow-y-scroll max-h-[450px]  ">
          {transferData.map((transaction) => (
            <div key={transaction.uid}>
              <div className="flex flex-col gap-2 bg-secondary-bg max-w-[325px] border rounded-xl py-2 px-2 border-black mx-auto mt-1 text-white shadow-md text-md">
                <div className=" flex  justify-between   bg-card-bg2 border border-black py-2 px-2 rounded-lg z-30">
                  <div className="flex justify-center item-center gap-2">
                    <img
                      className="h-7 border rounded-lg my-auto"
                      src={generateAddressIcon(transaction.address)}
                      alt="generate it from the token"
                    />
                    {transaction.name === "" &&
                    transaction.usersDomainName === "" ? (
                      <p className="font-medium">
                        {getShortDisplayString(transaction.address)}
                      </p>
                    ) : (
                      <div className="flex  gap-3 font-medium">
                        <p>
                          {transaction.name !== ""
                            ? transaction.name
                            : transaction.usersDomainName}
                        </p>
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
                    <X
                      size={20}
                      className="hover:scale-110 hover:text-red-500"
                    />
                  </button>
                </div>

                {transaction.assets && transaction.assets.length > 0 ? (
                  <>
                    <div>
                      {transaction.assets.map((asset) => (
                        <> {generateAssetCard(asset, transaction.uid)}</>
                      ))}
                    </div>

                    {/* Add More assets  */}
                    <div
                      onClick={() => {
                        openAssetSelectionDrawer(transaction.uid, "");
                      }}
                      className="text-xs flex place-self-end  gap-1 text-gray-100 hover:cursor-pointer group "
                    >
                      <Plus
                        size={13}
                        className="text-gray-100 group-hover:scale-125  "
                      />
                      <p>Add more assets</p>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        openAssetSelectionDrawer(transaction.uid, "");
                      }}
                      className=" self-center  bg-card-bg2 border border-black  px-3 py-1 rounded-md mt-2 text-white  text-sm tracking-widest hover: hover:scale-105"
                    >
                      Select Asset
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          <AssetSelectionDrawer
            isOpen={isAssetSelectionDrawerOpen}
            onClose={closeAssetSelectionDrawer}
            transactionUID={uidsForAddingAsset.transactionUID}
            assetUID={uidsForAddingAsset.assetUID}
          />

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
                    <div className="flex flex-col justify-center items-center w-full ">
                      <Plus
                        className="opacity-75 hover:opacity-100"
                        size={40}
                      />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className=" absolute  top-12 -right-24 bg-secondary-bg text-white border-black">
                    <p className="whitespace-nowrap">Add more addresses</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </button>
          </div>
        </div>

        <div className=" absolute bottom-2  flex justify-center items-center w-full z-40 ">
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
          message="Do you want to delete this transaction ? "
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
