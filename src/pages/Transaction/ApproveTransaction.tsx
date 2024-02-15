import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import { ethers } from "ethers";
import { SyncLoader } from "react-spinners";
import { ArrowLeft } from "react-feather";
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
} from "../../utils/helper";
import RemoveModal from "../../components/Modal";
import fingerPrint from "../../assets/biometric-identification.svg";

import WatchAds2 from "../../assets/play-svgrepo-com.svg";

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

  const item = getItemFromStorage("smartAccount");
  const [SCW] = useState(item || null);

  const biometricAuth = validateBiometric();

  const devices = getItemFromStorage("devices");

  const navigate = useNavigate();
  const { smartAccountProvider, smartAccountAddress, chainId } = useConfig();

  const [selectedTokenForGas, setSelectedTokenForGas] =
    useState<SelectedTokenForGasType>(SelectedTokenForGasDefault(chainId));

  useEffect(() => {
    const device = getActiveDevice(devices, SCW || smartAccountAddress);

    setActiveDevice(device);
  }, [SCW, smartAccountAddress]);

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
      const userOpResponse = await smartAccountProvider.sendUserOp(finalUserOp);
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
      setIsTransactionModalOpen(true);
    } catch (e) {
      MixPanel.track(
        `Error:: ${_isGasless ? "Gasless Send :: " : "Send :: "} ${
          transferData.length > 1 ? "Batch Transaction" : "Single Transaction"
        }`,
        {
          transactionDetails: transferDataList,
          error: e,
        },
      );
      log("Error while sending batch txn : ", e, "error");
      setTransactionDrawerDetails({
        transactionHash: TRANSACTION_ERROR.TRANSACTION_FAILED,
        isError: true,
        data: e,
      });
      setIsTransactionModalOpen(true);
    }
  }

  if (transferDataList.length === 0) navigate("/dashboard");

  return (
    <>
      <div
        className={` ${
          isTransactionModalOpen ? "opacity-60" : ""
        } max-w-[350px] relative h-[600px] mx-auto mt-2 bg-[#1f1f20] overflow-y-hidden  `}
      >
        <header className="mb-4 flex justify-between ">
          <div className="flex flex-row items-center">
            <button
              disabled={transactionInProcess}
              onClick={() => navigate("/dashboard/transaction/add-tokens")}
            >
              <ArrowLeft color="white" className="h-11 w-6 mx-3" />
            </button>
            <h1 className="text-xl font-semibold text-white">Edit</h1>
          </div>
          <div className="flex justify-center item-center text-base font-semibold mr-2">
            <button
              disabled={transactionInProcess}
              onClick={openCancelAllTransactionsModal}
              title="Cancel all transaction"
              className={`border px-3 py-2 rounded-lg bg-gray-800 text-[14px] text-white ${
                !isTransactionModalOpen ? "hover:bg-red-500" : ""
              }  `}
            >
              Cancel
            </button>
          </div>
        </header>
        <div className=" max-w-[325px] mx-auto">
          <div className="relative  mt-5">
            <hr className="border rounded-lg border-white opacity-70 " />
            <h1 className="absolute top-[-15px] bg-[#1f1f20]  px-4 rounded-lg left-1/2 transform -translate-x-1/2 font-semibold text-xl text-white">
              Review
            </h1>
          </div>
          <div className="mt-5 overflow-y-scroll  max-h-[375px] px-2">
            {transferDataList.map((transaction, index) => (
              <div
                className="flex flex-col gap-2 bg-gray-800 max-w-[325px] border rounded-xl py-2 px-2 border-gray-700 mx-auto mt-5 text-white shadow-md text-base"
                key={index}
              >
                <div className=" bg-gray-700 border border-gray-700 py-2 px-2 rounded-lg">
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
                        <p>({getShortDisplayString(transaction.address)})</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex bg-gray-700 border-gray-700 py-3  gap-2 rounded-lg px-4   justify-between w-full items-center   ">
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
                          <p className="text-[11px]">
                            <span className="font-semibold mr-1">
                              Token Address:
                            </span>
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
                        <p className="text-sm ">$0.25</p>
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
          className={`absolute left-1/2 translate-x-[-50%] bottom-0 flex flex-col item-center justify-center  py-2   max-w-[350px] bg-transparent text-2xl font-bold w-full mx-auto  z-[0] ${
            (openAdModal || isCancelAllTransactionModalOpen) && "h-full"
          }`}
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
          />
          <div className=" z-10 flex mb-2 w-[90%] border-2 border-gray-200   rounded-lg bg-gray-950 hover:bg-black items-center justify-center  text-xl text-white min-w-[325px] max-w-[350px] h-[55px]  ">
            {isGasless === true && isAdCompleted === false ? (
              <>
                <button
                  disabled={transactionInProcess}
                  onClick={() => {
                    MixPanel.track("Gasless:Watch Ads");
                    setOpenAdModal(true);
                  }}
                  className="w-full h-full"
                >
                  <div className="flex gap-3 w-full h-full justify-center items-center  ">
                    <p>
                      <div className="flex gap-1 w-full justify-center  items-center">
                        Watch Ads
                        <img
                          className="h-11"
                          src={WatchAds2}
                          alt="fingerPrint"
                        />
                      </div>
                    </p>
                  </div>
                </button>
              </>
            ) : (
              <>
                <button
                  disabled={transactionInProcess}
                  onClick={() => {
                    if (isAdCompleted === true) {
                      sendBatchTransaction(transferDataList, true);
                    } else {
                      sendBatchTransaction(transferDataList, false);
                    }
                  }}
                  className="w-full h-full"
                >
                  {transactionInProcess === true ? (
                    <div className="pt-2">
                      <SyncLoader
                        size={9}
                        margin={7}
                        loading={transactionInProcess}
                        speedMultiplier={0.6}
                        color="#4b5563"
                      />
                    </div>
                  ) : (
                    <div className="flex gap-3 w-full h-full justify-center items-center">
                      <p>
                        <div className="flex text-[18px] text gap-3 w-full justify-center  items-center">
                          {authError || "Approve Transaction "}

                          <img
                            className="h-7"
                            src={fingerPrint}
                            alt="fingerPrint"
                          />
                        </div>
                      </p>
                    </div>
                  )}
                </button>
              </>
            )}
          </div>

          <RemoveModal
            isOpen={isCancelAllTransactionModalOpen}
            onCancel={closeCancelAllTransactionsModal}
            onRemove={clearAllTransactions}
            message="Do you want to delete all the transactions?"
            actionBtnName="Delete"
          />
        </div>
      </div>
      <TransactionDrawer
        isOpen={isTransactionModalOpen}
        transactionDetails={transactionDrawerDetails}
      />
    </>
  );
};

export default ApproveTransaction;
