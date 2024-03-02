import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import { ethers } from "ethers";
import { toast } from "react-hot-toast";
import localforage from "localforage";
import supportedChains from "../../constants/chains";

import { transferState } from "../../state/TransferState";
import {
  generateAddressIcon,
  getShortDisplayString,
  constructTransactionData,
  constructFinalUserOp,
  getItemFromStorage,
  log,
  constructFinalUserOpForGasless,
  checkIsNativeToken,
  getActiveDevice,
  getDevicesFromStorage,
} from "../../utils/helper";
import RemoveModal from "../../components/Modal";
import fingerPrint from "../../assets/biometric-identification.svg";

import WatchAds2 from "../../assets/play-video.svg";
import { Button } from "../../../src/components/ui/button";

import { useConfig } from "../../context/ConfigProvider";
import TransactionDrawer from "../../components/TransactionDrawer";
import { validateBiometric } from "../../hooks/functional-hooks";
import {
  ASSET_TYPE,
  PAGE_TITLE_BUTTON_TYPE,
  TRANSACTION_ERROR,
} from "../../constants/Enums";
import {
  DeviceDefault,
  SelectedTokenForGasDefault,
  TransactionDrawerDetailsDefault,
} from "../../constants/TypesDefaults";
import {
  TransferStateType,
  SelectedTokenForGasType,
  RawTransactionObjectType,
  DeviceType,
  TransactionData,
  AllPreviousTransactions,
  TransactionDrawerDetailsType,
  Token,
  NFT,
  AssetType,
} from "../../constants/Types";
import GasManagement from "../../components/GasManagement";
import MixPanel from "../../utils/MixPanel";
import PageTitle from "../../components/PageTitle";

const ApproveTransaction = () => {
  const [transferDataList, setTransferDataList] = useRecoilState(transferState);
  const [activeDevice, setActiveDevice] = useState<DeviceType>(DeviceDefault);
  const [transactionInProcess, setTransactionInProcess] =
    useState<boolean>(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] =
    useState<boolean>(false);
  const [isCancelAllTransactionModalOpen, setIsCancelAllTransactionModalOpen] =
    useState<boolean>(false);
  const [transactionDrawerDetails, setTransactionDrawerDetails] =
    useState<TransactionDrawerDetailsType>(TransactionDrawerDetailsDefault);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isGasless, setIsGasless] = useState<boolean>(false);
  const [isAdCompleted, setIsAdCompleted] = useState<boolean>(false);
  const [openAdModal, setOpenAdModal] = useState<boolean>(false);
  const [nativeAssetgas, setNativeAssetgas] = useState<string>("loading");

  const item = getItemFromStorage("smartAccount");
  const [SCW] = useState(item || null);

  const biometricAuth = validateBiometric();

  const devices = getDevicesFromStorage();

  const navigate = useNavigate();
  const { smartAccountProvider, smartAccountAddress, chainId } = useConfig();

  const [selectedTokenForGas, setSelectedTokenForGas] =
    useState<SelectedTokenForGasType>(SelectedTokenForGasDefault(chainId));

  // Progress bar logic
  const [progress, setProgress] = useState<number>(0);
  const [fillStarted, setFillStarted] = useState<boolean>(false);

  useEffect(() => {
    if (fillStarted) {
      const startTime = Date.now();

      const fillProgressBar = () => {
        const elapsedTime = Date.now() - startTime;

        if (elapsedTime >= 10000) {
          setProgress(90);
        } else {
          const percentage = (elapsedTime / 10000) * 90;

          setProgress(percentage);
          setTimeout(fillProgressBar, 50);
        }
      };

      fillProgressBar();
    }
  }, [fillStarted]);

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    // eslint-disable-next-line no-use-before-define
    getNativeAssetGas(transferDataList);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

  const getNativeAssetGas = async (transferData: any) => {
    const rawTransaction: any[] = [];

    transferData.forEach((data: TransferStateType) => {
      const obj: RawTransactionObjectType = {
        to: "",
        args: [],
        value: "0",
        from: smartAccountAddress,
        assetType: ASSET_TYPE.TOKEN,
      };

      if (data.token && data.token.amount) {
        obj.assetType = ASSET_TYPE.TOKEN;

        const isCoin = checkIsNativeToken(data.token?.address);

        obj.to = isCoin ? data.address : data.token.address;
        obj.args = isCoin
          ? []
          : [
              data.address,
              ethers.utils
                .parseUnits(data.token.amount.toString(), data.token.decimal)
                .toString(),
            ];
        obj.value = isCoin
          ? ethers.utils.parseEther(data.token.amount.toString()).toString()
          : "0";
        obj.from = smartAccountAddress;
      } else if (data.nft && data.address && smartAccountAddress) {
        obj.assetType = ASSET_TYPE.NFT;
        obj.to = data.nft.address;
        obj.args = [smartAccountAddress, data.address, data.nft.id, "0x"];
        obj.from = smartAccountAddress;
      }

      rawTransaction.push(obj);
    });

    const txns = constructTransactionData(rawTransaction);
    const { callGasLimit, maxFeePerGas } =
      await smartAccountProvider.buildUserOp(txns);

    const gasPrice = ethers.utils.formatUnits(
      (maxFeePerGas * callGasLimit).toString(),
      "ether",
    );

    setNativeAssetgas(gasPrice);
  };

  const formatDateFromTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  function formatUnixTimestamp(unixTimestamp: number): string {
    const date = new Date(unixTimestamp * 1000);
    const hours: string = String(date.getUTCHours()).padStart(2, "0");
    const minutes: string = String(date.getUTCMinutes()).padStart(2, "0");
    const seconds: string = String(date.getUTCSeconds()).padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;
  }

  const setDataInLocal = async (transactionData: TransactionData) => {
    const previousTransactions: AllPreviousTransactions =
      (await localforage.getItem("previousTransactions")) || {};

    previousTransactions[smartAccountAddress] =
      previousTransactions[smartAccountAddress] || {};
    previousTransactions[smartAccountAddress][chainId] =
      previousTransactions[smartAccountAddress][chainId] || {};

    previousTransactions[smartAccountAddress][chainId][transactionData.date] =
      previousTransactions[smartAccountAddress][chainId][
        transactionData.date
      ] || [];

    previousTransactions[smartAccountAddress][chainId][
      transactionData.date
    ].unshift(transactionData);
    await localforage.setItem("previousTransactions", previousTransactions);
  };

  // Cancel the whole transaction
  const clearAllTransactions = () => {
    setTransferDataList([]);
    setIsCancelAllTransactionModalOpen(false);
    navigate("/dashboard");
  };

  const openCancelAllTransactionsModal = () => {
    setIsCancelAllTransactionModalOpen(true);
  };

  const closeCancelAllTransactionsModal = () => {
    setIsCancelAllTransactionModalOpen(false);
  };

  async function sendBatchTransaction(
    transferData: TransferStateType[],
    _isGasless: boolean,
  ) {
    try {
      MixPanel.track(
        `${_isGasless ? "Gasless Send :: " : "Send :: "} ${
          transferData.length > 1 ? "Batch Transaction" : "Single Transaction"
        }:Transaction started`,
        {
          transactionDetails: transferDataList,
        },
      );
      const isValid = await biometricAuth(activeDevice.id);

      if (!isValid) {
        setAuthError("Authentication Failed");
        return;
      }

      const rawTransaction: any[] = [];

      setTransactionInProcess(true);
      setFillStarted(true);
      transferData.forEach((data: TransferStateType) => {
        const obj: RawTransactionObjectType = {
          to: "",
          args: [],
          value: "0",
          from: smartAccountAddress,
          assetType: ASSET_TYPE.TOKEN,
        };

        if (data.token && data.token.amount) {
          obj.assetType = ASSET_TYPE.TOKEN;

          const isCoin = checkIsNativeToken(data.token?.address);

          obj.to = isCoin ? data.address : data.token.address;
          obj.args = isCoin
            ? []
            : [
                data.address,
                ethers.utils
                  .parseUnits(data.token.amount.toString(), data.token.decimal)
                  .toString(),
              ];
          obj.value = isCoin
            ? ethers.utils.parseEther(data.token.amount.toString()).toString()
            : "0";
          obj.from = smartAccountAddress;
        } else if (data.nft && data.address && smartAccountAddress) {
          obj.assetType = ASSET_TYPE.NFT;
          obj.to = data.nft.address;
          obj.args = [smartAccountAddress, data.address, data.nft.id, "0x"];
          obj.from = smartAccountAddress;
        }

        rawTransaction.push(obj);
      });

      const txns = constructTransactionData(rawTransaction);
      const partialUserOp = await smartAccountProvider.buildUserOp(txns);

      let finalUserOp = partialUserOp;

      if (_isGasless === true) {
        finalUserOp = await constructFinalUserOpForGasless(
          smartAccountProvider,
          finalUserOp,
        );
      } else if (!checkIsNativeToken(selectedTokenForGas.tokenAddress)) {
        finalUserOp = await constructFinalUserOp(
          smartAccountProvider,
          finalUserOp,
          selectedTokenForGas.tokenAddress,
        );
      }

      try {
        const userOpResponse = await smartAccountProvider.sendUserOp(
          finalUserOp,
        );
        const transactionDetails = await userOpResponse.wait();
        const currentTimestamp: number = Math.floor(Date.now() / 1000);

        const explorerUrl: string = (
          supportedChains.find((chain) => chain.chainId === chainId)
            ?.explorerUrl || ""
        ).concat("/tx/");

        for (let i = 0; i < rawTransaction.length; i += 1) {
          const currentAmount: number = transferDataList[i].token?.amount ?? 0;
          const formattedAmount: number = currentAmount * 10 ** 18;

          const transactionData: TransactionData = {
            date: formatDateFromTimestamp(currentTimestamp),
            time: formatUnixTimestamp(currentTimestamp),
            transaction_id: transactionDetails.receipt.transactionHash,
            from_address: transactionDetails.sender,
            to_address: rawTransaction[i].to,
            nonce: transactionDetails.nonce,
            amount: formattedAmount.toString(),
            gas_used: transactionDetails.actualGasUsed,
            label: `Sent ${
              transferDataList[i].token?.symbol ?? transferDataList[i].nft?.name
            }`,
            status: transactionDetails.success ? "1" : "0",
            explorer: explorerUrl,
            isGasless: _isGasless,
          };

          // eslint-disable-next-line no-await-in-loop
          await setDataInLocal(transactionData);
        }

        setTransactionDrawerDetails({
          transactionHash: transactionDetails.receipt.transactionHash,
          isError: false,
          data: transactionDetails,
        });
        setProgress(100);
        setFillStarted(false);
        setIsTransactionModalOpen(true);
      } catch (e) {
        MixPanel.track(
          `${_isGasless ? "Gasless Send :: " : "Send :: "} ${
            transferData.length > 1 ? "Batch Transaction" : "Single Transaction"
          }:Transaction started`,
          {
            transactionDetails: transferDataList,
          },
        );
        log("Error while sending batch txn : ", e, "error");
        setTransactionDrawerDetails({
          transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
          isError: true,
          data: e,
        });
        setProgress(0);
        setFillStarted(false);
        setIsTransactionModalOpen(true);
      }
    } catch (e) {
      toast.error("Transaction was cancelled.");
      setTransactionDrawerDetails({
        transactionHash: TRANSACTION_ERROR.TRANSACTION_CANCELLED,
        isError: true,
        data: e,
      });
      setProgress(0);
      setFillStarted(false);
      setIsTransactionModalOpen(true);
    }
  }

  if (transferDataList.length === 0) navigate("/dashboard");

  const generateTokenCard = (_token: Token) => (
    <>
      <div className="group flex relative flex-col gap-2 justify-center items-center w-full py-1 ">
        <div className="flex  w-[95%] place-self-end bg-card-bg2 border  border-black py-1  gap-2 rounded-lg px-2   justify-between  items-center z-20 ">
          <div className="flex justify-center items-center gap-2 hover:cursor-pointer">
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
                disabled={true}
              />
            </div>

            {/* <p className="text-xs text-gray-200">$0.19 USD</p> */}
          </div>
        </div>

        <div className="absolute w-4 h-20 border-l-2 border-b rounded-bl-xl border-neutral-700 top-[-2.75em] left-[0.25em] z-10 "></div>
      </div>
    </>
  );

  const generateNFTCard = (_nft: NFT) => (
    <>
      <div className="group flex relative flex-col gap-2 justify-center items-center w-full py-1">
        <div className="flex  w-[95%] place-self-end bg-card-bg2 border  border-black py-1  gap-2 rounded-lg px-2   justify-between  items-center z-20 ">
          <div className="flex justify-center items-center gap-2 hover:cursor-pointer">
            <img
              className="h-8  object-scale-down rounded-full  "
              src={_nft.imageUrl}
              alt="tokenIcon"
            />

            <div className="flex flex-col items-start z-10 ">
              <p className="tracking-wide text-md ">
                {_nft.collectionName} #{_nft.id}
              </p>
              <p className="text-sm">
                <span className="mr-1">Token Address:</span>
                {getShortDisplayString(_nft.address)}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute w-4 h-20 border-l-2 border-b rounded-bl-xl border-neutral-700 top-[-2.75em] left-[0.25em] z-10 "></div>
      </div>
    </>
  );

  const generateAssetCard = (_asset: AssetType) => {
    if (_asset.assetType === ASSET_TYPE.TOKEN && _asset.tokenDetails) {
      return generateTokenCard(_asset.tokenDetails);
    }

    if (_asset.assetType === ASSET_TYPE.NFT && _asset.nftDetails) {
      return generateNFTCard(_asset.nftDetails);
    }

    return <></>;
  };

  return (
    <>
      <div
        className={` ${
          isTransactionModalOpen ? "opacity-60" : ""
        } h-full w-full relative  mx-auto  bg-primary-bg overflow-hidden`}
      >
        <PageTitle
          title="Review"
          leftButtonIcon={PAGE_TITLE_BUTTON_TYPE.ARROW_LEFT}
          leftButtonToolTip="Edit"
          leftButtonToolTipCss="fixed top-2 left-5 bg-secondary-bg text-white border-black "
          leftDestinationRoute="/dashboard/transaction/add-tokens"
          isLeftButtonDisabled={transactionInProcess}
          rightButtonIcon={PAGE_TITLE_BUTTON_TYPE.X}
          rightButtonToolTip="Cancel"
          rightButtonToolTipCss="fixed top-0 right-5 bg-secondary-bg text-white border-black"
          isRightButtonDisabled={transactionInProcess}
          onRightButtonClick={() => openCancelAllTransactionsModal()}
        />

        <div className=" max-w-[325px] mx-auto">
          <div className=" overflow-y-scroll  max-h-[375px] px-2">
            {transferDataList.map((transaction) => (
              <div className="my-2" key={transaction.uid}>
                <div className="flex flex-col gap-2 bg-secondary-bg max-w-[325px] border rounded-xl py-2 px-2 border-black mx-auto mt-1 text-white shadow-md text-md">
                  <div className=" flex  justify-between   bg-card-bg2 border border-black py-2 px-2 rounded-lg z-30">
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
                  </div>

                  {transaction.assets && transaction.assets.length > 0 && (
                    <>
                      <div>
                        {transaction.assets.map((asset) => (
                          <> {generateAssetCard(asset)}</>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className={` absolute   flex flex-col justify-center items-center w-full bottom-0 pb-2`}
        >
          <GasManagement
            transactionInProcess={transactionInProcess}
            selectedTokenForGas={selectedTokenForGas}
            setSelectedTokenForGas={setSelectedTokenForGas}
            isTransactionGasless={(_isGasless) => setIsGasless(_isGasless)}
            sendGaslessTransaction={(_isGasless) => {
              sendBatchTransaction(transferDataList, _isGasless);
            }}
            transferDataList={transferDataList}
            isDappTransaction={false}
            statusOfAd={() => {
              setIsAdCompleted(true);
            }}
            isAdModalOpen={openAdModal}
            nativeAssetGas={nativeAssetgas}
          />
          {isGasless === true && isAdCompleted === false ? (
            <>
              <Button
                disabled={transactionInProcess}
                onClick={() => {
                  MixPanel.track("Gasless:Watch Ads");
                  setOpenAdModal(true);
                }}
                variant={"tsxButton"}
                size={"tsx"}
              >
                Watch Ad
                <img className="h-8" src={WatchAds2} alt="fingerPrint" />
              </Button>
            </>
          ) : (
            <>
              {transactionInProcess === true ? (
                <div
                  style={{
                    width: "315px",
                    margin: "15px 0px",
                    border: "1px solid grey",
                    borderRadius: "8px",
                  }}
                >
                  <div
                    style={{
                      top: 0,
                      left: 0,
                      width: `${progress}%`,
                      height: "20px",
                      backgroundColor: "green",
                      transition: "width 0.1s ease-in-out",
                      borderRadius: "8px",

                      opacity: "0.7",
                    }}
                  />
                </div>
              ) : (
                <Button
                  disabled={transactionInProcess}
                  onClick={() => {
                    if (isAdCompleted === true) {
                      sendBatchTransaction(transferDataList, true);
                    } else {
                      sendBatchTransaction(transferDataList, false);
                    }
                  }}
                  variant={"tsxButton"}
                  size={"tsx"}
                  style={{ position: "relative" }}
                >
                  {authError || "Approve Transaction "}

                  <img className="h-7" src={fingerPrint} alt="fingerPrint" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      <RemoveModal
        isOpen={isCancelAllTransactionModalOpen}
        onCancel={closeCancelAllTransactionsModal}
        onRemove={clearAllTransactions}
        message="Do you want to delete all the transactions?"
        actionBtnName="Delete"
      />
      <TransactionDrawer
        isOpen={isTransactionModalOpen}
        transactionDetails={transactionDrawerDetails}
      />
    </>
  );
};

export default ApproveTransaction;
