import { useState } from "react";
import angleRight from "../../assets/angle-right.svg";
import arrowRight from "../../assets/arrow-right-white.svg";
import logo from "../../assets/tokens/matic-logo.png";
import warningRed from "../../assets/warning-red.svg";
import warningYellow from "../../assets/warning-yellow.svg";
import { log } from "../../utils/helper";

const DappInteraction = () => {
  const [isNetworkBusy, setIsNetworkBusy] = useState(true);
  const [gasNotEnoughTxn, setGasNotEnoughTxn] = useState(true);

  const handleReject = () => {
    log("Reject");
    // Remove this line
    setIsNetworkBusy(true);
  };

  const handleRejectAll = () => {
    log("Reject all");
    // Remove this line
    setGasNotEnoughTxn(true);
  };

  const handleConfirm = () => {
    log("Confirm");
  };

  return (
    <div className="relative top-1/2 translate-y-[-50%] text-white w-[357px] h-[600px] overflow-y-scroll p-2 m-auto">
      <div className="flex items-center">
        <div className="p-1 w-full text-[10px]">
          <p className="text-center">1 of 2</p>
          <p className="text-center text-slate-300">
            requests waiting to be acknowledged
          </p>
        </div>
        <div>
          <img className="h-6 w-6" src={angleRight} alt="angleRight" />
        </div>
      </div>
      <hr className="border-slate-600" />

      <div className="p-2 flex justify-end">
        <p className="p-1 px-4 w-min text-[14px] text-slate-300 whitespace-nowrap border border-slate-600  rounded-full">
          Sepolia test network
        </p>
      </div>
      <hr className="border-slate-600" />

      <div className="p-2 py-3 flex justify-around items-center text-[16px]">
        <div className="flex gap-2 items-center">
          <img className="h-6 w-6" src={logo} alt="profile" />
          <p>Account 1</p>
        </div>
        <div className="p-1">
          <img className="h-5 w-5" src={arrowRight} alt="arrowRight" />
        </div>
        <p>New Contract</p>
      </div>
      <hr className="border-slate-600" />

      <div className="p-4 bg-neutral-900">
        <p className="mb-2">https://metamask.github.io</p>
        <p className="p-1 px-2 w-min text-[12px] text-slate-300 whitespace-nowrap border border-slate-400 rounded-sm">
          CONTRACT DEPLOYMENT
        </p>
      </div>
      <hr className="border-slate-600" />
      <div className="text-[14px] ">
        <button className="p-2 border-b border-blue-600">DETAILS</button>
        <button>DATA</button>
      </div>
      <hr className="border-slate-600" />

      <div className="p-3">
        {isNetworkBusy && (
          <div className="p-2 mb-2 flex gap-1 border-l-2 border-yellow-400 rounded bg-[#454130] ">
            <img src={warningYellow} className="h-4 w-4 mt-1" alt="warning" />
            <p>
              Network is busy. Gas prices are high and estimates are less
              accurate.
            </p>
          </div>
        )}
        <div className="mb-2 flex justify-end items-center">
          <p className="text-[14px] text-blue-600">Market</p>
          <img className="h-4 w-4" src={angleRight} alt="angleRight" />
        </div>
        <div className="flex justify-between items-center">
          <p className="font-bold text-lg">
            Gas <span className="text-slate-400 text-[14px]">(estimated)</span>
          </p>
          <div className="flex flex-col justify-end mb-2">
            <p className="text-right">0.57699067</p>
            <p>0.57699067 SepoliaEth</p>
          </div>
        </div>
        <div className="flex justify-between text-[12px] mb-4">
          <p className="text-green-500">{"Likely in < 30 seconds"}</p>
          <p className="text-slate-200">Max fee: 0.77778042 SepoliaETH</p>
        </div>
        <hr className=" border-slate-600 mb-2" />
        <div className="flex justify-between items-center">
          <p className="font-bold text-lg">Total</p>
          <div className="flex flex-col justify-end">
            <p className="text-right">0.57699067</p>
            <p>0.57699067 SepoliaEth</p>
          </div>
        </div>

        <div className="flex justify-between mb-4 text-[12px]">
          <p className="text-slate-400">Amount + gas fee</p>
          <p className="text-slate-200">Max amount: 0.77778042 SepoliaETH</p>
        </div>

        {gasNotEnoughTxn && (
          <div className=" flex  gap-1 rounded border-l-2 p-2 border-red-600 bg-[#402a2f]">
            <img src={warningRed} className="h-4 w-4 mt-1" alt="warning" />
            <p>
              You do not have enough SepoliaEth in your account to pay for
              transaction fees on Sepolia network. Deposit SepoliaETH from
              another account.
            </p>
          </div>
        )}
      </div>
      <div className="flex pb-2 justify-around gap-4">
        <button
          onClick={handleReject}
          className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
        >
          Reject
        </button>
        <button
          onClick={handleConfirm}
          className="w-[46%] p-2 px-4 bg-gray-950 border-gray-200 hover:bg-black shadow-lg text-white border-2 rounded-lg"
        >
          Confirm
        </button>
      </div>
      <p
        onClick={handleRejectAll}
        className="text-center text-blue-600 text-[12px]"
      >
        REJECT 2 TRANSACTIONS
      </p>
    </div>
  );
};

export default DappInteraction;
