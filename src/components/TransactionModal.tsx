import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DotLoader } from "react-spinners";
import { useRecoilState } from "recoil";

import {
  generateAddressIcon,
  getChainDetails,
  getShortDisplayString,
  copyToClipboard,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import chainLogo from "../assets/matic-logo.png";
import copy from "../assets/copy-blue.svg";
import approved from "../assets/approveTsx.svg";
import { transferState } from "../state/TransferState";
import { TransferStateType } from "../constants/Types";

type transactionModalParams = {
  isOpen: boolean;
  transactionHash: string;
};

const TransactionModal = ({
  isOpen,
  transactionHash,
}: transactionModalParams) => {
  const navigate = useNavigate();
  const { chainId } = useConfig();
  const currentChainData = {
    name: getChainDetails(chainId),
    logo: getChainDetails(chainId),
  };
  const [inProgress, setInProgress] = useState(true);
  const [transferData, setTransferData] = useRecoilState(transferState);

  return (
    <div
      className={`${
        isOpen ? "bottom-0" : " translate-y-full"
      }  fixed flex justify-center items-start top-1/2 translate-y-[-50%] left-1/2 translate-x-[-50%]  w-[360px] h-[600px] bg-[#1f1f20]  text-white  rounded-t-3xl  mt-10 px-4 py-5 transition duration-1000  transform z-50 `}
    >
      <div className="flex flex-col gap-2 w-full">
        {/* Header  */}
        <div className="flex justify-between items-start bg-gray-800  border border-gray-700   mx-auto py-2 px-3 rounded-xl text-gray-200 w-full">
          <div>
            <h1 className="text-xl text-gray-300 font-semibold">From</h1>
            <div className="flex gap-2 justify-center items-center">
              <img
                className="h-6 rounded-lg border  border-white"
                src={generateAddressIcon(
                  "0xfD0EA561Dd6582Fd790edd78aC0FE9373c4A99DE",
                )}
                alt="address icon "
              />
              <p className="text-base font-semibold tracking-wide ">
                {getShortDisplayString(
                  "0xfD0EA561Dd6582Fd790edd78aC0FE9373c4A99DE",
                )}
              </p>
            </div>
          </div>
          <div className="text-base text-gray-200 my-auto flex justify-center item-center gap-2 ">
            <img
              className="h-9 border rounded-full p-1 "
              src={chainLogo}
              alt={currentChainData.name}
            />
          </div>
        </div>
        {/* Transaction state  */}
        <div className=" flex flex-col gap-3 justify-center item-center text-white ">
          <div className="flex flex-col gap-2 bg-gray-800 w-full max-w-[325px] border rounded-xl py-2 px-2 border-gray-700 mx-auto mt-5 text-white shadow-md text-base">
            {transferData.map((transaction: TransferStateType) => (
              <div className=" flex  justify-between   bg-gray-700 border border-gray-700 py-2 px-2 rounded-lg w-full">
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
                <div className="flex ">hello</div>
              </div>
            ))}
          </div>

          {/* loader and current state  */}

          <div className="flex flex-col gap-3 justify-center items-center transition ease-in duration-[3000s] delay-700">
            {inProgress === true ? (
              <>
                <DotLoader
                  size={75}
                  loading={true}
                  speedMultiplier={1.5}
                  color="yellow"
                />
              </>
            ) : (
              <>
                <img
                  className="h-20 transition ease-in duration-[3000s]  "
                  src={approved}
                  alt="approved"
                />
              </>
            )}

            <h1 className="text-xl font-semibold">
              Status:
              {inProgress === true ? (
                <>
                  <span className="text-yellow-400"> In Progress</span>
                </>
              ) : (
                <>
                  <span className="text-green-400"> Confirmed</span>
                </>
              )}{" "}
            </h1>
          </div>

          {/* Transaction details button  */}
          <div className="flex flex-col gap-3 px-2 justify-center items-start ">
            <div className="flex  border rounded-xl px-2 py-1 hover:bg-gray-50 hover:text-black">
              <p>Copy Transaction Hash</p>
              <img
                className="h-5 ml-1 m-auto"
                onClick={() =>
                  copyToClipboard("Change this to transaction hash")
                }
                src={copy}
                alt={transactionHash}
              />
            </div>
            <div className="border rounded-lg px-2 py-1 w-full text-center">
              View on block explorer
            </div>
          </div>
          <button
            onClick={() => {
              navigate("/dashboard");
              setInProgress(!inProgress);
              setTransferData([]);
            }}
            className="bg-gray-950 px-2 py-1 rounded-lg border-2 border-gray-300  font-semibold text-xl min-w-[325px] max-w-[350px] absolute bottom-2 "
          >
            Go To Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;
