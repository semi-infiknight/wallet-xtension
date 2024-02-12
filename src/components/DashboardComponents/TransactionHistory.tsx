import { useState } from "react";
import arrow from "../../assets/diagonal-right-up-arrow.svg";
import TransactionHistoryModal from "../Modals/TransactionHistoryModal";
import { TransactionData } from "../../constants/Types";

const TransactionHistory = ({
  transaction,
}: {
  transaction: TransactionData;
}) => {
  const [showTransactionDetail, setShowTransactionDetail] = useState(false);

  const toggleTransactionDetail = () => {
    setShowTransactionDetail(!showTransactionDetail);
  };

  const value = Number(transaction.amount) / 10 ** 18;
  const decimalPlaces = value.toString().split(".")[1]?.length || 0;
  const formatAmountWithDecimals = decimalPlaces > 5 ? value.toFixed(5) : value;

  return (
    <div
      className="flex items-center gap-4 mt-2"
      onClick={toggleTransactionDetail}
    >
      {transaction.label === "Receive" ? (
        <img
          src={arrow}
          className="h-8 p-1 rounded-full bg-blue-500 rotate-180"
          alt="arrow"
        />
      ) : (
        <img
          src={arrow}
          className="h-8 p-1 rounded-full bg-blue-500 "
          alt="arrow"
        />
      )}
      <div className="flex-grow">
        <div className="flex justify-between ">
          <p className="font-semibold text-[17px] capitalize">
            {transaction.label}
          </p>
          <p className="font-semibold text-[17px]">
            {transaction.label.includes("Send")
              ? `- ${formatAmountWithDecimals}`
              : `${formatAmountWithDecimals}`}
          </p>
        </div>
        <div className="flex justify-between">
          {transaction.status === "1" ? (
            <p className="text-green-500 text-[15px]">Confirmed</p>
          ) : (
            <p className="text-red-500 text-[15px]">Rejected</p>
          )}
        </div>
      </div>

      {showTransactionDetail && (
        <div className="absolute top-0 left-0 h-full w-full p-2 bg-black bg-opacity-30">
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
