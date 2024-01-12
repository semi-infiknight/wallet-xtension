import { useRef, useEffect } from "react";
import close from "../../../../../assets/NftDiscoveryPage/close.svg";
import arrow from "../../../../../assets/arrow-right-white.svg";
import {
  getShortDisplayString,
  log,
  copyToClipboard,
} from "../../../../../utils/helper";

type transactionParams = {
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

type TransactionHistoryModalParams = {
  txnDetails: transactionParams;
  onClose: () => void;
};

const TransactionHistoryModal = ({
  txnDetails,
  onClose,
}: TransactionHistoryModalParams) => {
  const modalRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
      onClose();
    }
  };

  useEffect(() => {
    log("This is drawer", modalRef, "warning");
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="absolute top-1/2 translate-y-[-50%] left-1/2 translate-x-[-50%]  w-4/5  bg-slate-800 p-3 z-10 rounded-xl"
      ref={modalRef}
    >
      <img
        src={close}
        onClick={onClose}
        className="h-6 w-6 float-right"
        alt="close"
      />
      <p className="mb-6 font-semibold capitalize">{txnDetails.label}</p>

      <div className="flex justify-between mb-2">
        <p className="font-semibold">Status</p>
        <a className="text-blue-600">Add a block explorer</a>
      </div>
      <div className="flex justify-between gap-2 mb-2">
        {txnDetails.status === "1" ? (
          <p className="text-green-500 text-[15px]">Confirmed</p>
        ) : (
          <p className="text-red-500 text-[15px]">Rejected</p>
        )}
        <p
          className="text-blue-600 cursor-pointer"
          onClick={() => copyToClipboard(txnDetails.transaction_id || "")}
        >
          Copy transaction ID
        </p>
      </div>

      <div>
        <div className="flex justify-between mb-2">
          <p>From</p>
          <p>To</p>
        </div>
        <div className="flex justify-between items-center mb-6">
          <p>{getShortDisplayString(txnDetails.from_address)}</p>
          <img
            src={arrow}
            className="h-8 w-8 border rounded-full p-[6px]"
            alt="arrow"
          />
          <p>{getShortDisplayString(txnDetails.to_address)}</p>
        </div>
      </div>

      <div>
        <p className="font-semibold mb-2">Transaction</p>
        <div className="flex justify-between mb-2 text-slate-400">
          <p>Nonce</p>
          <p>{txnDetails.nonce}</p>
        </div>
        <div className="flex justify-between mb-2 text-slate-400">
          <p>Amount</p>
          <p className="text-white">{txnDetails.amount}</p>
        </div>
        <div className="flex justify-between mb-2 text-slate-400">
          <p>Gas Limit</p>
          <p>{txnDetails.gas_limit}</p>
        </div>
        <div className="flex justify-between mb-2 text-slate-400">
          <p>Gas Price</p>
          <p>{txnDetails.gas_price}</p>
        </div>
        <div className="flex justify-between mb-2 text-slate-400">
          <p>Total</p>
          <p>Total amount</p>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistoryModal;
