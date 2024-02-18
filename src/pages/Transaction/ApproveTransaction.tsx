import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import { ethers } from "ethers";
import { SyncLoader } from "react-spinners";
import { ArrowLeft, X } from "react-feather";
import { toast } from "react-hot-toast";
import localforage from "localforage";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";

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

import WatchAds2 from "../../assets/play-svgrepo-com.svg";
import { Button } from "../../../src/components/ui/button";

import { useConfig } from "../../context/ConfigProvider";
import TransactionDrawer from "../../components/TransactionDrawer";
import { validateBiometric } from "../../hooks/functional-hooks";
import { ASSET_TYPE, TRANSACTION_ERROR } from "../../constants/Enums";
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
} from "../../constants/Types";
import GasManagement from "../../components/GasManagement";
import MixPanel from "../../utils/MixPanel";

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
            label: `Send ${
              transferDataList[i].token?.symbol ?? transferDataList[i].nft?.name
            }`,
            status: transactionDetails.success ? "1" : "0",
            explorer: explorerUrl,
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

  return (
    <>
      <div
        className={` ${
          isTransactionModalOpen ? "opacity-60" : ""
        } h-full w-full relative  mx-auto  bg-primary-bg overflow-hidden`}
      >
        <header className="mb-4">
          <div className="relative py-2 flex flex-row  items-center text-white">
            <button
              className="absolute  left-0"
              disabled={transactionInProcess}
              onClick={() => navigate("/dashboard/transaction/add-tokens")}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <ArrowLeft className="h-11 w-6 mx-3" />
                  </TooltipTrigger>
                  <TooltipContent className="fixed top-2 left-5 bg-secondary-bg text-white border-black ">
                    <p className="whitespace-nowrap">Edit</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </button>
            <h1 className="text-lg font-semibold mx-auto">Review</h1>
            <button
              className=" absolute right-1"
              disabled={transactionInProcess}
              onClick={() => openCancelAllTransactionsModal()}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <X size={30} />
                  </TooltipTrigger>
                  <TooltipContent className="fixed top-0 right-5 bg-secondary-bg text-white border-black">
                    <p className="whitespace-nowrap">Cancel</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </button>
          </div>
        </header>
        <div className=" max-w-[325px] mx-auto">
          <div className=" overflow-y-scroll  max-h-[375px] px-2">
            {transferDataList.map((transaction, index: number) => (
              <div
                className="flex flex-col gap-2 bg-secondary-bg max-w-[325px] border-2 rounded-xl py-2 px-2 border-black mx-auto mt-2 text-white shadow-md text-md"
                key={index}
              >
                <div className=" bg-card-bg2 border border-black py-2 px-2 rounded-lg">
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
                <div className="flex bg-card-bg2 border-black py-3  gap-2 rounded-lg px-4   justify-between w-full items-center   ">
                  <div className="flex justify-center items-center gap-2">
                    <img
                      className="h-8 w-8 object-scale-down "
                      src={transaction.token?.logo || transaction.nft?.imageUrl}
                      alt="tokenIcon"
                    />

                    <div className="flex flex-col items-start ">
                      {transaction.assetType === ASSET_TYPE.TOKEN ? (
                        <>
                          <p>{transaction.token?.symbol}</p>
                          <p className="text-sm">{transaction.token?.name}</p>
                        </>
                      ) : (
                        <>
                          <p className="tracking-wide">
                            {transaction.nft?.collectionName} #
                            {transaction.nft?.id}
                          </p>
                          <p className="text-sm">
                            <span className=" mr-1">Token Address:</span>
                            {getShortDisplayString(transaction.nft?.address)}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {transaction.assetType === ASSET_TYPE.TOKEN ? (
                    <>
                      <div className="flex flex-col items-end ">
                        <p className=" bg-transparent  border-black outline-none max-w-[80px] text-right">
                          {transaction.token?.amount}
                        </p>
                        <p className="text-sm "></p>
                      </div>
                    </>
                  ) : (
                    <></>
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
                {transactionInProcess === true ? (
                  <>
                    <SyncLoader
                      size={9}
                      margin={7}
                      loading={transactionInProcess}
                      speedMultiplier={0.6}
                      color="#4b5563"
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: `${progress}%`,
                        height: "100%",
                        backgroundColor: "green",
                        transition: "width 0.1s ease-in-out",
                        opacity: "0.7",
                      }}
                    />
                  </>
                ) : (
                  <>
                    {authError || "Approve Transaction "}

                    <img className="h-7" src={fingerPrint} alt="fingerPrint" />
                  </>
                )}
              </Button>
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
