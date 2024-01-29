import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { copyToClipboard } from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import approved from "../assets/approve-tsx.svg";
import supportedChains from "../constants/chains";
import MixPanel from "../utils/MixPanel";

type transactionModalParams = {
  isOpen: boolean;
  transactionHash: string;
};

const TransactionDrawer = ({
  isOpen,
  transactionHash,
}: transactionModalParams) => {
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
    MixPanel.track("Transaction status:: Confirmed", {
      chainId,
      transactionHash,
      explorer,
    });
  }, []);

  return (
    <div
      className={`${
        isOpen ? "bottom-0" : " translate-y-full"
      }  fixed flex flex-col gap-3 justify-start items-center bottom-0 left-1/2 translate-x-[-50%]  w-[350px] h-[300px] bg-slate-800 border border-gray-300 text-white  rounded-t-3xl  mt-10 px-4 py-5 transition duration-1000  transform z-50 `}
    >
      {/* Transaction state  */}

      <div className="flex flex-col gap-3 justify-center items-center transition ease-in duration-[3000s] delay-700">
        <img
          className="h-20 transition ease-in duration-[3000s]  "
          src={approved}
          alt="approved"
        />

        <h1 className="text-xl font-semibold">
          Status:
          <span className="text-green-400"> Confirmed</span>
        </h1>
      </div>

      {/* Transaction details button  */}
      <div className="flex flex-col gap-3 px-2 justify-center items-start ">
        <div
          onClick={() => copyToClipboard(transactionHash)}
          className="flex   hover:rounded-xl px-2 py-1 hover:bg-gray-50 hover:text-black cursor-pointer"
        >
          <p>Copy Transaction Hash</p>
        </div>
        <div className="border rounded-lg px-2 py-1 w-full text-center hover:bg-slate-50 hover:text-black ">
          <a href={`${explorer}/tx/${transactionHash}`} target="_blank">
            View on block explorer
          </a>
        </div>
      </div>
      <button
        onClick={() => {
          navigate("/dashboard");
        }}
        className="bg-gray-950 px-2 py-1 rounded-lg border-2 border-gray-300  font-semibold text-xl min-w-[325px] max-w-[350px] absolute bottom-2 "
      >
        Go To Dashboard
      </button>
    </div>
  );
};

export default TransactionDrawer;
