import { useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";
import { getTokenBalance } from "../utils/helper";
import { SelectedTokenForGasType } from "../constants/Types";
import gas from "../assets/gas.svg";
import { useConfig } from "../context/ConfigProvider";
import { NATIVE_ADDRESS } from "../constants/Enums";

type gasTokenParams = {
  tokenUID: string; // it is for looping and other tasks
  tokenLogo: string;
  tokenName: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenBalance: number;
  tokenGas: number;
  tokenGasValue: number;
  updateGasToken: (_tokenData: SelectedTokenForGasType) => void;
  selectedTokenForGas: SelectedTokenForGasType;
};

const GasTokenCard = ({
  tokenAddress,
  tokenGas,
  tokenGasValue,
  tokenLogo,
  tokenName,
  tokenSymbol,
  tokenBalance,
  updateGasToken,
  selectedTokenForGas,
}: gasTokenParams) => {
  const tokenData: SelectedTokenForGasType = {
    icon: tokenLogo,
    tokenName,
    tokenSymbol,
    tokenAddress,
    tokenGasValue,
  };

  const [balance, setBalance] = useState<any>(null);
  const { provider, smartAccountAddress } = useConfig();

  useEffect(() => {
    async function getBalance() {
      if (tokenAddress === NATIVE_ADDRESS) {
        return;
      }

      if (provider && tokenAddress) {
        const currentTokenBalance = await getTokenBalance(
          tokenAddress,
          provider,
          smartAccountAddress,
        );

        setBalance(currentTokenBalance);
      }
    }

    getBalance();
  }, [provider]);

  return (
    <>
      <div
        onClick={() => {
          if (balance !== "0.0" || tokenBalance > 0) {
            updateGasToken(tokenData);
          }
        }}
        className={` ${
          tokenAddress === selectedTokenForGas.tokenAddress
            ? "bg-blue-600 bg-opacity-20 border-l-4 border-blue-600"
            : ""
        } flex 
        ${
          balance === "0.0" || balance === 0
            ? "opacity-30"
            : "hover:bg-gray-700 hover:bg-opacity-50"
        }  mt-2 py-2 px-2 pr-4  `}
      >
        <div className="w-[20%] flex justify-center items-center">
          <img className="h-8" src={tokenLogo} alt="tokenImage" />
        </div>
        <div className="w-[80%] flex  justify-between items-center ">
          <div>
            <p className="text-base font-semibold">{tokenSymbol}</p>
            <p className="text-base">
              {tokenAddress === NATIVE_ADDRESS ? (
                <>{tokenBalance}</>
              ) : (
                <>
                  {balance === null ? (
                    <>
                      <BeatLoader size={5} loading={true} color="#ffffff" />
                    </>
                  ) : (
                    <>
                      {Number(balance) === 0 ? (
                        "0"
                      ) : (
                        <>{Number(balance).toFixed(5)}</>
                      )}
                    </>
                  )}
                </>
              )}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-[14px]">{` $${Number(tokenGasValue).toFixed(
              5,
            )}`}</p>
            <p className="flex item-center text-xs gap-1 ">
              <img className="h-4 opacity-70" src={gas} alt="gasCanImage" />
              {tokenGas > 0 ? (
                <>{Number(tokenGas).toFixed(10)}</>
              ) : (
                <>
                  <BeatLoader size={5} loading={true} color="#ffffff" />
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default GasTokenCard;
