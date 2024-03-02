import { useState } from "react";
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
      className="flex items-center gap-4 mt-5"
      onClick={toggleTransactionDetail}
    >
      <div className="w-[10%]">
        {transaction.label === "Received" ? (
          <img
            style={{ background: accentColor }}
            src={arrow}
            className="h-7 p-1 rounded-full  rotate-180"
            alt="arrow"
          />
        ) : (
          <img
            style={{ background: accentColor }}
            src={arrow}
            className="h-7 p-1 rounded-full  "
            alt="arrow"
          />
        )}
      </div>
      <div className="flex justify-between items-center  w-full  ">
        <div className="w-full flex flex-col justify-center  leading-4 ">
          <p className="capitalize ">{transaction.label}</p>

          <div className="flex justify-between">
            {transaction.status === "1" ? (
              <p className="text-green-500 text-sm">Confirmed</p>
            ) : (
              <p className="text-red-500 text-sm">Rejected</p>
            )}
          </div>
        </div>
        <p>{(Number(transaction.amount) / 10 ** 18).toFixed(5)}</p>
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
