import { useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";

import { useLocation } from "react-router";

import {
  checkIsNativeToken,
  fixPrecisionToDigits,
  getCoinBalance,
  getItemFromStorage,
  getTokenBalance,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import { TokenCardTransactionType } from "../constants/Types";
import { STORAGE_KEYS } from "../constants/Enums";

const TokenCardTransaction = ({
  tokenIcon,
  tokenName,
  tokenSymbol,
  tokenAddress,
  userAddress,
  clickedTokenData,
  tempBalance,
}: TokenCardTransactionType) => {
  const item = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const [SCW, setSCW] = useState(item || null);
  const [balance, setCardBalance] = useState<any>(null);
  const { provider, smartAccountAddress } = useConfig();

  const location = useLocation();

  function getBalance() {
    if (provider && tokenAddress) {
      if (checkIsNativeToken(tokenAddress)) {
        getCoinBalance(userAddress, provider, setCardBalance);
      } else {
        getTokenBalance(tokenAddress, provider, userAddress, setCardBalance);
      }
    }
  }

  useEffect(() => {
    setSCW(getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT));
  }, [smartAccountAddress]);

  useEffect(() => {
    if (location.pathname !== "/") {
      getBalance();
    }
  }, [provider, SCW, smartAccountAddress]);

  const renderBalance = () => {
    if (location.pathname === "/") {
      if (tempBalance === null) {
        return <BeatLoader size={5} loading={true} color="#ffffff" />;
      }

      return `${fixPrecisionToDigits(Number(tempBalance), 5)}`;
    }

    if (location.pathname !== "/") {
      if (balance === null) {
        return <BeatLoader size={5} loading={true} color="#ffffff" />;
      }

      return balance;
    }

    return null;
  };

  const renderData = () => (
    <div
      onClick={() => {
        if (tempBalance === null) {
          return;
        }

        clickedTokenData(balance);
      }}
      className={` mx-auto mb-2`}
    >
      <div
        className={`flex gap-1 flex-row items-center ${
          tempBalance === null
            ? "opacity-60"
            : "hover:bg-card-bg2  hover:bg-opacity-50"
        }   px-4 pt-3 pb-4 rounded-lg  `}
      >
        <div>
          <img
            src={tokenIcon}
            alt="token Logo"
            className=" w-9 rounded-full object-cover mr-4 border-2"
          />
        </div>
        <div className="w-full flex justify-between items-center">
          <div>
            <p className="text-sm select-none">{tokenName}</p>
            <p className="text-xs font-semibold overflow-hidden text-gray-500 select-none">
              {tokenSymbol}
            </p>
          </div>
          <div className="items-end text-sm select-none">
            <p title="current Balance">{renderBalance()}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return renderData();
};

export default TokenCardTransaction;
