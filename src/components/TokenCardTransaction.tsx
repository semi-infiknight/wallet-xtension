import { useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";

import {
  checkIsNativeToken,
  fixPrecisionToDigits,
  getCoinBalance,
  getTokenBalance,
} from "../utils/helper";
import { useConfig } from "../context/ConfigProvider";
import { TokenCardTransactionType } from "../constants/Types";

const TokenCardTransaction = ({
  tokenIcon,
  tokenName,
  tokenSymbol,
  tokenAddress,
  userAddress,
  clickedTokenData,
}: TokenCardTransactionType) => {
  const [balance, setBalance] = useState<any>(null);
  const { provider } = useConfig();

  useEffect(() => {
    function getBalance() {
      if (provider && tokenAddress) {
        if (checkIsNativeToken(tokenAddress)) {
          getCoinBalance(userAddress, provider, setBalance);
        } else {
          getTokenBalance(tokenAddress, provider, userAddress, setBalance);
        }
      }
    }

    getBalance();
  }, [provider]);

  const renderData = () => (
    <div
      onClick={() => {
        if (balance === null) {
          return;
        }

        clickedTokenData(balance);
      }}
      className={` mx-auto`}
    >
      <div
        className={`flex gap-1 flex-row items-center ${
          balance === null
            ? "opacity-60"
            : "hover:bg-gray-700  hover:bg-opacity-50"
        }   px-4 pt-3 pb-4  `}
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
            <p className="text-[14px] font-semibold">{tokenName}</p>
            <p className="text-[12px] font-semibold overflow-hidden text-gray-600">
              {tokenSymbol}
            </p>
          </div>

          <div className="items-end text-base">
            <p title="current Balance">
              {balance === null ? (
                <BeatLoader size={5} loading={true} color="#ffffff" />
              ) : (
                `${fixPrecisionToDigits(Number(balance), 5)}`
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return renderData();
};

export default TokenCardTransaction;
