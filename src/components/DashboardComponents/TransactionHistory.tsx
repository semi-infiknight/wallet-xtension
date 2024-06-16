import { useState } from "react";
import { ethers } from "ethers";
import { getAccentColor } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import arrow from "../../assets/diagonal-right-up-arrow.svg";
import TransactionHistoryModal from "../Modals/TransactionHistoryModal";
import { TransactionData } from "../../constants/Types";

const TransactionHistory = ({
  transaction,
}: {
  transaction: TransactionData;
}) => {
  const { chainId } = useConfig();
  const accentColor = getAccentColor(chainId);
  const [showTransactionDetail, setShowTransactionDetail] = useState(false);

  const toggleTransactionDetail = () => {
    setShowTransactionDetail(!showTransactionDetail);
  };

  return (
    <div
      className="flex items-center gap-2 mt-2 hover:bg-card-bg p-2 rounded-lg cursor-pointer"
      onClick={toggleTransactionDetail}
    >
      {transaction.label === "Received" ? (
        <img
          src={arrow}
          className="h-9 p-1 rounded-full rotate-180"
          style={{ background: accentColor }}
          alt="arrow"
        />
      ) : (
        <img
          src={arrow}
          className="h-9 p-1 rounded-full "
          style={{ background: accentColor }}
          alt="arrow"
        />
      )}
      <div className="flex-grow">
        <div className="flex justify-between ">
          <p className="font-semibold capitalize flex align-center">
            {transaction.label}{" "}
            {transaction.isGasless && (
              <span className=" text-green-800 text-xs bg-green-200 border-green-800 rounded-full  px-2 py-0.5 ml-2 mt-1 mb-auto">
                Gasless
              </span>
            )}
          </p>
          <p>
            {transaction.label === "Received"
              ? Number(
                  ethers.utils.formatEther(transaction.amount.toString()),
                ).toFixed(5)
              : Number(transaction.amount).toFixed(5)}
          </p>
        </div>
        <div className="flex justify-between">
          {transaction.status === "1" ? (
            <p className="text-green-500 text-sm">Confirmed</p>
          ) : (
            <p className="text-red-500 text-sm">Rejected</p>
          )}
        </div>
      </div>

      {showTransactionDetail && (
        <div className="absolute top-0 left-0 h-full w-full p-2 bg-black bg-opacity-90 z-50">
          <TransactionHistoryModal
            txnDetails={transaction}
            onClose={toggleTransactionDetail}
          />
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
