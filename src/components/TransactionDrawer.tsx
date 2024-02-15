import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { copyToClipboard } from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import approved from "../assets/approve-txn.svg";
import failed from "../assets/failed-txn.svg";
import supportedChains from "../constants/chains";
import MixPanel from "../utils/MixPanel";
import { TransactionDrawerType } from "../constants/Types";
import { TRANSACTION_STATUS } from "../constants/Enums";

const TransactionDrawer = ({
  isOpen,
  transactionDetails,
}: TransactionDrawerType) => {
  const navigate = useNavigate();
  const { chainId } = useConfig();
  const [explorer, setExplorer] = useState<string>();

  useEffect(() => {
    const fetchExplorer = () => {
      const chain = supportedChains.find(
        (_chain) => _chain.chainId === chainId,
      );

      if (chain) {
        setExplorer(chain.explorerUrl);
      }
    };

    fetchExplorer();
  }, [explorer]);

  useEffect(() => {
    if (transactionDetails.isError)
      MixPanel.track("Transaction status:: Failed", {
        chainId,
        transactionHash: transactionDetails.transactionHash,
        explorer,
        data: transactionDetails.data,
      });
    else
      MixPanel.track(
        `Transaction status:: ${
          transactionDetails.isError
            ? TRANSACTION_STATUS.TRANSACTION_FAILED
            : TRANSACTION_STATUS.TRANSACTION_CONFIRMED
        }`,
        {
          chainId,
          transactionHash: transactionDetails.transactionHash,
          explorer,
          data: transactionDetails.data,
        },
      );
  }, []);

  return (
    <div
      className={`${
        isOpen ? "bottom-0" : " translate-y-full"
      }  fixed flex flex-col gap-3 justify-start items-center bottom-0 left-1/2 translate-x-[-50%]  w-[350px] h-[300px] bg-secondary-bg border border-gray-300 text-white  rounded-t-3xl  mt-10 px-4 py-5 transition duration-1000  transform z-50 `}
    >
      <div
        className={`flex flex-col gap-3 justify-center items-center transition ease-in duration-[3000s] delay-700 ${
          transactionDetails.isError ? "h-[216px]" : ""
        }`}
      >
        <img
          className="h-20 transition ease-in duration-[3000s]  "
          src={transactionDetails.isError ? failed : approved}
          alt={`${transactionDetails.isError ? "failed" : "approved"}`}
        />

        <h1 className="text-lg font-semibold">
          Status:
          <span
            className={
              transactionDetails.isError ? "text-red-400" : `text-green-400`
            }
          >
            {" "}
            {transactionDetails.isError
              ? TRANSACTION_STATUS.TRANSACTION_FAILED
              : TRANSACTION_STATUS.TRANSACTION_CONFIRMED}
          </span>
        </h1>
      </div>

      {!transactionDetails.isError && (
        <div className="flex flex-col gap-3 px-2 justify-center items-start ">
          <div
            onClick={() => copyToClipboard(transactionDetails.transactionHash)}
            className="flex hover:rounded-xl px-2 py-1 hover:bg-gray-50 hover:text-black cursor-pointer text-sm"
          >
            <p>Copy Transaction Hash</p>
          </div>
          <div className="border rounded-lg px-2 py-1 w-full text-center hover:bg-slate-50 hover:text-black text-sm">
            <a
              href={`${explorer}/tx/${transactionDetails.transactionHash}`}
              target="_blank"
            >
              View on block explorer
            </a>
          </div>
        </div>
      )}
      <button
        onClick={() => {
          navigate("/dashboard");
        }}
        className="bg-gray-950 px-2 py-2 rounded-lg border-2 border-gray-300  font-semibold text-md min-w-[325px] max-w-[350px] absolute bottom-2 "
      >
        Go To Dashboard
      </button>
    </div>
  );
};

export default TransactionDrawer;
