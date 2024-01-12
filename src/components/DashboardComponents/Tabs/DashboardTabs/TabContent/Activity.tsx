import { useState, useEffect } from "react";
import Moralis from "moralis";
import localforage from "localforage";
import { useConfig } from "../../../../../context/ConfigProvider";
import TransactionHistory from "./TransactionHistory";
import { log } from "../../../../../utils/helper";
import Loader from "../../../../common/Loader";

type TransactionData = {
  date: string;
  transaction_id: string;
  from_address: string;
  to_address: string;
  nonce: string;
  amount: string;
  gas_limit: string;
  gas_price: string;
  label: string;
  status: string;
};

type TransactionsByDate = {
  [date: string]: TransactionData[];
};

type TransactionsByChainId = {
  [chainId: string]: TransactionsByDate;
};

type AllPreviousTransactions = {
  [address: string]: TransactionsByChainId;
};

const Activity = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [allPreviousTransactions, setAllPreviousTransactions] =
    useState<AllPreviousTransactions>({});
  const { smartAccountAddress, chainId } = useConfig();

  const formatDateToWords = (inputDate: string) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const [year, month, day] = inputDate.split("-");
    const monthIndex = parseInt(month, 10) - 1;
    const formattedDate = `${months[monthIndex]} ${parseInt(day, 10)}, ${year}`;

    return formattedDate;
  };

  const previousTransactionsHistory = async () => {
    try {
      const previousTransactions: any =
        (await localforage.getItem("previousTransactions")) || {};

      previousTransactions[smartAccountAddress] =
        previousTransactions[smartAccountAddress] || {};
      previousTransactions[smartAccountAddress][chainId] =
        previousTransactions[smartAccountAddress][chainId] || {};

      const lastDate =
        Object.keys(previousTransactions[smartAccountAddress][chainId])[0] ||
        "";

      const response =
        await Moralis.EvmApi.transaction.getWalletTransactionsVerbose({
          chain: chainId,
          fromDate: lastDate && lastDate,
          address: smartAccountAddress,
        });

      const resultArray = response.raw.result;

      resultArray.forEach((transaction) => {
        const dateOnly = transaction.block_timestamp.substring(0, 10);
        const transactionData = {
          date: dateOnly,
          transaction_id: transaction.hash,
          from_address: transaction.from_address,
          to_address: transaction.to_address,
          nonce: transaction.nonce,
          amount: transaction.value,
          gas_limit: transaction.gas,
          gas_price: transaction.gas_price,
          label:
            transaction.decoded_call && transaction.decoded_call.label
              ? transaction.decoded_call.label
              : "Receive",
          status: transaction.receipt_status,
        };

        previousTransactions[smartAccountAddress][chainId][dateOnly] =
          previousTransactions[smartAccountAddress][chainId][dateOnly] || [];

        const existingTransaction = previousTransactions[smartAccountAddress][
          chainId
        ][dateOnly].find(
          (existingTransactionInLocal: any) =>
            existingTransactionInLocal.transaction_id ===
            transactionData.transaction_id,
        );

        if (!existingTransaction) {
          previousTransactions[smartAccountAddress][chainId][dateOnly].push(
            transactionData,
          );
        }
      });

      await localforage.setItem("previousTransactions", previousTransactions);
      setAllPreviousTransactions(previousTransactions);
    } catch (e) {
      log("Couldn't get previous transactions", e, "error");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    previousTransactionsHistory();
  }, []);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="p-4 pt-0 max-h-[250px] overflow-y-scroll">
          {allPreviousTransactions[smartAccountAddress] &&
          allPreviousTransactions[smartAccountAddress][chainId] &&
          Object.keys(allPreviousTransactions[smartAccountAddress][chainId])
            .length > 0 ? (
            Object.keys(
              allPreviousTransactions[smartAccountAddress][chainId],
            ).map((transactionDate, index) => (
              <div key={index}>
                <p className="my-4 border-b border-slate-500">
                  {formatDateToWords(transactionDate)}
                </p>
                {allPreviousTransactions[smartAccountAddress][chainId][
                  transactionDate
                ]
                  .reverse()
                  .map((transaction, transactionIndex) => (
                    <TransactionHistory
                      key={transactionIndex}
                      transaction={transaction}
                    />
                  ))}
              </div>
            ))
          ) : (
            <p className="text-center text-slate-500 text-[17px] mt-6">
              You have no transactions
            </p>
          )}
        </div>
      )}
    </>
  );
};

export default Activity;
