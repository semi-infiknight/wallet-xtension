import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState } from "recoil";
import { ethers } from "ethers";
import { SyncLoader } from "react-spinners";
import { ArrowLeft } from "react-feather";

import { transferState } from "../../state/TransferState";
import {
  generateAddressIcon,
  getShortDisplayString,
  constructTransactionData,
  constructFinalUserOp,
  getItemFromStorage,
  log,
  constructFinalUserOpForGasless,
} from "../../utils/helper";
import RemoveModal from "../../components/Modal";
import fingerPrint from "../../assets/biometric-identification.svg";
import selectArrow from "../../assets/angleDown.svg";
import { useConfig } from "../../context/ConfigProvider";
import TransactionDrawer from "../../components/TransactionDrawer";
import { validateBiometric } from "../../hooks/functional-hooks";
import GasTokenSelectionDrawer from "../../components/GasTokenSelectionDrawer";
import Switch from "../../components/Switch";
import { ASSET_TYPE } from "../../constants/Enums";
import { SelectedTokenForGasDefault } from "../../constants/TypesDefaults";
import {
  TransferStateType,
  SelectedTokenForGasType,
  ObjectType,
} from "../../constants/Types";
import getAdHash from "../../utils/getAdHash";
import Modal from "../../components/common/Modal";

const ApproveTransaction = () => {
  const [transactionInProcess, setTransactionInProcess] =
    useState<boolean>(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] =
    useState<boolean>(false);
  const [transferDataList, setTransferDataList] = useRecoilState(transferState);
  const [isCancelAllTransactionModalOpen, setIsCancelAllTransactionModalOpen] =
    useState<boolean>(false);
  const [isGasDrawerVisible, setIsGasDrawerVisible] = useState<boolean>(false);
  const [transactionHash, setTransactionHash] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [switchValue, setSwitchValue] = useState<boolean>(false);
  const [showIframe, setShowIframe] = useState<string>("");

  const biometricAuth = validateBiometric();

  const devices = getItemFromStorage("devices");
  const dName = devices[0];
  // const dName = getItemFromStorage(generateSHA256Hash("device"));

  const [selectedTokenForGas, setSelectedTokenForGas] =
    useState<SelectedTokenForGasType>(SelectedTokenForGasDefault);

  const navigate = useNavigate();
  const { smartAccountProvider, smartAccountAddress, provider } = useConfig();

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

  // FUNCTIONS RELATED TO GAS

  const openGasSelectionDrawer = () => {
    setIsGasDrawerVisible(true);
  };

  const closeGasSelectionDrawer = () => {
    setIsGasDrawerVisible(false);
  };

  const updateSelectedTokenForGas = ({
    icon,
    tokenName,
    tokenSymbol,
    tokenAddress,
    tokenGasValue,
  }: SelectedTokenForGasType) => {
    // takes the values in the parameter and then sets it up in the SelectedTokenForGasType
    setSelectedTokenForGas({
      icon,
      tokenName,
      tokenSymbol,
      tokenAddress,
      tokenGasValue,
    });
    closeGasSelectionDrawer();
  };

  const supportedTokensForGas = async (transferData: TransferStateType[]) => {
    const rawTransaction: any[] = [];

    transferData.forEach((data: TransferStateType) => {
      const obj: ObjectType = {
        to: "",
        args: [],
        value: "0",
        from: smartAccountAddress,
        assetType: ASSET_TYPE.TOKEN,
      };

      if (data.token && data.token.amount) {
        obj.assetType = ASSET_TYPE.TOKEN;

        const isCoin =
          data.token?.address.toString() ===
            "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee" ||
          data.token?.address.toString() ===
            "0x0000000000000000000000000000000000001010";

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
    const userOp = await smartAccountProvider.buildUserOp(txns);

    const { paymaster } = smartAccountProvider;
    const feeQuotesResponse = await paymaster.getPaymasterFeeQuotesOrData(
      userOp,
      { mode: switchValue ? "SPONSORED" : "ERC20", tokenList: [] },
    );

    const supportedTokens: any = [];

    feeQuotesResponse.feeQuotes.map((token: any) => {
      const tokenObj = {
        name: token.symbol,
        symbol: token.symbol,
        address: token.tokenAddress,
        logoUri: token.logoUrl,
        maxGasFee: token.maxGasFee,
        maxGasFeeUSD: token.maxGasFeeUSD,
      };

      return supportedTokens.push(tokenObj);
    });
  };

  useEffect(() => {
    supportedTokensForGas(transferDataList);
  }, [transferDataList]);

  async function sendBatchTransaction(
    transferData: TransferStateType[],
    gas?: string,
  ) {
    const isValid = await biometricAuth(dName.id);

    if (!isValid) {
      setAuthError("Authentication Failed");
      return;
    }

    const rawTransaction: any[] = [];

    setTransactionInProcess(true);

    transferData.forEach((data: TransferStateType) => {
      const obj: ObjectType = {
        to: "",
        args: [],
        value: "0",
        from: smartAccountAddress,
        assetType: ASSET_TYPE.TOKEN,
      };

      if (data.token && data.token.amount) {
        obj.assetType = ASSET_TYPE.TOKEN;

        const isCoin =
          data.token.address.toString() ===
            "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee" ||
          data.token?.address.toString() ===
            "0x0000000000000000000000000000000000001010";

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

    if (
      selectedTokenForGas.tokenAddress.toString() !==
      "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"
    ) {
      if (gas === "gas") {
        finalUserOp = await constructFinalUserOpForGasless(
          smartAccountProvider,
          finalUserOp,
          selectedTokenForGas.tokenAddress,
        );
      } else {
        finalUserOp = await constructFinalUserOp(
          smartAccountProvider,
          finalUserOp,
          selectedTokenForGas.tokenAddress,
        );
      }
    } else if (gas === "gas") {
      finalUserOp = await constructFinalUserOpForGasless(
        smartAccountProvider,
        finalUserOp,
        selectedTokenForGas.tokenAddress,
      );
    }

    try {
      const userOpResponse = await smartAccountProvider.sendUserOp(finalUserOp);
      const transactionDetails = await userOpResponse.wait();

      setTransactionHash(transactionDetails.receipt.transactionHash);
      setIsTransactionModalOpen(true);
    } catch (e) {
      log("Error while sending batch txn : ", e, "error");
    }
  }

  const toggleSwitch = () => {
    setSwitchValue(!switchValue);
  };

  const sendTransactionWithGasless = async () => {
    const res = await getAdHash(
      provider,
      "0x4E4968c25572d58b7fE9E440fd392e399F36CE2c",
    );

    // show iframe dynamically
    setShowIframe(
      res ||
        "https://bafybeiaewqmznmdb2r73vcrm32jmhf5babixhmf6j7bwlam6jw7wo2sqe4.ipfs.dweb.link/",
    );
  };

  if (transferDataList.length === 0) navigate("/dashboard");

  return (
    <>
      <div
        className={` ${
          isTransactionModalOpen ? "opacity-60" : ""
        } max-w-[350px] relative h-[600px] mx-auto mt-2 bg-[#1f1f20] overflow-y-hidden  `}
      >
        <header className="mb-4 flex justify-between  ">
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
              className={`border px-2 py-1 rounded-lg bg-gray-800 text-white ${
                !isTransactionModalOpen ? "hover:bg-red-500" : ""
              }  `}
            >
              Cancel
            </button>
          </div>
        </header>
        {/* OverView */}
        <div className=" max-w-[325px] mx-auto">
          <div className="relative  mt-5">
            <hr className="border rounded-lg border-white opacity-70 " />
            <h1 className="absolute top-[-15px] bg-[#1f1f20]  px-4 rounded-lg left-1/2 transform -translate-x-1/2 font-semibold text-xl text-white">
              Review
            </h1>
          </div>
          <div className="mt-5 overflow-y-scroll  max-h-[375px] px-2">
            {transferDataList.map((transaction) => (
              <div className="flex flex-col gap-2 bg-gray-800 max-w-[325px] border rounded-xl py-2 px-2 border-gray-700 mx-auto mt-5 text-white shadow-md text-base">
                <div className=" bg-gray-700 border border-gray-700 py-2 px-2 rounded-lg">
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
        {/* Gas and  Approve   */}

        <div className="absolute left-1/2 translate-x-[-50%] bottom-2 flex flex-col item-center justify-center  py-2   max-w-[350px] bg-transparent text-2xl font-bold w-full mx-auto">
          {/* FETCH THE TOKEN DETAILS FOR GAS FROM THE SELECTED TOKEN FOR GAS  */}

          <div
            className={` ${
              !switchValue ? "translate-y-[5%]" : " translate-y-[50%]"
            }  w-full flex flex-col justify-center items-center transition duration-700  transform`}
          >
            <div className="flex items-center justify-between w-[85%] pr-1 text-white text-base  ">
              <p className="text-[16px] font-sans font-semibold tracking-wide ">
                Watch Ads and go gasless
              </p>
              <Switch value={switchValue} onChange={toggleSwitch} />
            </div>
            <div
              className={` ${
                switchValue === true
                  ? "transition-opacity ease-out duration-[1000ms] opacity-0"
                  : "transition-opacity ease-in duration-[1000ms] opacity-100"
              }  flex w-[85%] items-center  justify-between text-white  text-base py-2 `}
            >
              <h1 className="font-sans font-semibold text-lg">Gas</h1>
              <button
                className="flex  item-center gap-1"
                disabled={transactionInProcess}
                onClick={() => openGasSelectionDrawer()}
              >
                <p className="font-sans text-sm  font-semibold">
                  {`~$${selectedTokenForGas.tokenGasValue}`}{" "}
                </p>
                <img
                  className="h-6"
                  src={selectedTokenForGas.icon}
                  alt="selected gas token icon"
                />
                <p className="font-sans text-sm font-bold ">
                  {selectedTokenForGas.tokenSymbol}
                </p>
                <img className="h-8" src={selectArrow} alt="selectArrow" />
              </button>
            </div>
          </div>

          {/* Approve button  */}
          <div className=" z-10 flex  w-[90%] border-2 border-gray-200 px-2 py-2 rounded-lg bg-gray-950 hover:bg-black items-center justify-center  text-xl text-white min-w-[325px] max-w-[350px] h-[55px]  ">
            <button
              disabled={transactionInProcess}
              onClick={() =>
                switchValue
                  ? sendTransactionWithGasless()
                  : sendBatchTransaction(transferDataList)
              }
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
                <div className="flex gap-3 w-full">
                  <p>{authError || "Approve Transaction"}</p>
                  <img className="h-8" src={fingerPrint} alt="fingerPrint" />
                </div>
              )}
            </button>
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
        transactionHash={transactionHash}
      />
      <GasTokenSelectionDrawer
        isOpen={isGasDrawerVisible}
        updateGasToken={updateSelectedTokenForGas}
        selectedTokenForGas={selectedTokenForGas}
        onClose={closeGasSelectionDrawer}
      />
      <Modal
        isOpen={showIframe !== ""}
        onClose={() => {
          sendBatchTransaction(transferDataList, "gas");
          setShowIframe("");
        }}
        modalClass="fixed inset-0 flex items-center justify-center z-50 p-2"
        // headerText="Advertised by X company"
        headerClass="text-white"
      >
        <iframe
          // width="357"
          // height="400"
          src={showIframe}
          title={"YouTube video player"}
          referrerPolicy="no-referrer-when-downgrade"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="max-w-[270px]"
        ></iframe>
      </Modal>
    </>
  );
};

export default ApproveTransaction;
