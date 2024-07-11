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
  TransferStateType,
  UIDSForAddingAndRemovingAssetsType,
} from "../../constants/Types";
import { ASSET_TYPE, PAGE_TITLE_BUTTON_TYPE } from "../../constants/Enums";
import { Button } from "../../components/ui/button";
import PageTitle from "../../components/PageTitle";
import AssetCard from "../../components/TransactionComponents/AssetCard";
import PageTransitionWrapper from "../../components/PageTransitionWrapper";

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

  const [isProceedEnable, setIsProceedEnable] = useState(false);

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
          transaction.assets.length > 0 &&
          (transaction.assets.every(
            (asset) =>
              asset.assetType === ASSET_TYPE.NFT &&
              asset.nftDetails &&
              asset.nftDetails.address &&
              asset.nftDetails.id,
          ) ||
            !hasNFT);

        const hasValidTOKEN =
          transaction.assets.length > 0 &&
          (transaction.assets.every(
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
          ) ||
            !hasTOKEN);

        return hasValidNFT && hasValidTOKEN;
      });
    }

    if (hasNFT) {
      return _transferData.every(
        (transaction) =>
          transaction.assets.length > 0 &&
          transaction.assets.every(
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
        const isValid =
          transaction.assets.length > 0 &&
          transaction.assets.every(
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
    if (
      validateTransferDetails(transferData) === true &&
      isProceedEnable &&
      transferData.length > 0
    ) {
      navigate("/dashboard/transaction/approve-transactions");
    }
  };

  useEffect(() => {
    validateTransferDetails(transferData);
    setIsProceedEnable(validateTransferDetails(transferData));
  }, [transferData]);

  if (transferData.length === 0) navigate("/dashboard/transaction/add-address");

  return (
    <PageTransitionWrapper>
      <div className="h-full w-full relative mx-auto  bg-primary-bg  ">
        <PageTitle
          title="Add Assets"
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftDestinationRoute="/dashboard/transaction/add-address"
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.NONE}
          backRouteState={true}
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
                        <AssetCard
                          key={asset.assetUID}
                          asset={asset}
                          transactionUID={transaction.uid}
                          openAssetSelectionDrawer={() =>
                            openAssetSelectionDrawer(
                              transaction.uid,
                              asset.assetUID,
                            )
                          }
                          openRemoveAssetModal={() =>
                            openRemoveAssetModal(
                              transaction.uid,
                              asset.assetUID,
                            )
                          }
                          isProceedEnable={setIsProceedEnable}
                        />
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
            disabled={
              !validateTransferDetails(transferData) && !isProceedEnable
            }
            onClick={() => {
              handelProceedButton();
            }}
            size={"tsx"}
            variant={"tsxButton"}
            style={{
              opacity: isProceedEnable ? 1 : 0.5,
            }}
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
    </PageTransitionWrapper>
  );
};

export default AddTokens;
