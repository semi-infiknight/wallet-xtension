import { useEffect, useRef } from "react";
import { BeatLoader } from "react-spinners";
import { useRecoilState } from "recoil";
import gasState from "../state/GasState";
import gas from "../assets/gas.svg";
import {
  GasTokenSelectionDrawerType,
  SelectedTokenForGasType,
} from "../constants/Types";
import Loader from "./common/Loader";

const GasTokenSelectionDrawer = ({
  isOpen,
  updateGasToken,
  selectedTokenForGas,
  onClose,
  gasSupportedTokens,
}: GasTokenSelectionDrawerType) => {
  const [gasData, setGasData] = useRecoilState(gasState);
  const drawer = useRef(null);

  useEffect(() => {
    const closeDrawerOnOutsideClick = (e: any) => {
      if (!(drawer.current as any).contains(e.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", closeDrawerOnOutsideClick);

    return () => {
      document.removeEventListener("mousedown", closeDrawerOnOutsideClick);
    };
  });

  useEffect(() => {
    setGasData(gasSupportedTokens);
  });

  return (
    <>
      <div
        ref={drawer}
        className={`${
          isOpen ? "bottom-0" : " translate-y-full"
        }  absolute bottom-0 left-1/2 translate-x-[-50%]  w-[345px] h-[350px] bg-slate-900 border-gray-300 text-white border rounded-t-3xl rounded-b-lg mt-10  pt-2 pb-4 transition duration-500  transform z-20 text-sm`}
      >
        <h1 className="text-center font-semibold text-xl pt-3">
          Select Token For Gas
        </h1>

        <div className="mt-3 overflow-y-scroll h-[280px] w-full">
          {gasData.length === 0 ? (
            <div className="w-full h-full flex  justify-center items-center">
              <Loader />
            </div>
          ) : (
            <>
              {gasData.map((token) => {
                const tokenData: SelectedTokenForGasType = {
                  icon: token.tokenLogo,
                  tokenName: token.tokenName,
                  tokenSymbol: token.tokenSymbol,
                  tokenAddress: token.tokenAddress,
                  tokenGasValue: token.tokenGasValue,
                };

                return (
                  <div
                    onClick={() => updateGasToken(tokenData)}
                    className={` ${
                      token.tokenAddress === selectedTokenForGas.tokenAddress
                        ? "bg-blue-600 bg-opacity-20 border-l-4 border-blue-600"
                        : ""
                    } flex   mt-2 py-2 px-2 pr-4 hover:bg-gray-700 hover:bg-opacity-50 `}
                  >
                    <div className="w-[20%] flex justify-center items-center">
                      <img
                        className="h-8"
                        src={token.tokenLogo}
                        alt="tokenImage"
                      />
                    </div>
                    <div className="w-[80%] flex  justify-between items-center ">
                      <div>
                        <p className="text-base font-semibold">
                          {token.tokenSymbol}
                        </p>
                        <p className="text-base">{token.tokenBalance}</p>
                      </div>
                      <div className="flex flex-col items-end">
                        <p className="text-[14px]">{` $${token.tokenGasValue.toFixed(
                          5,
                        )}`}</p>
                        <p className="flex item-center text-xs gap-1 ">
                          <img
                            className="h-4 opacity-70"
                            src={gas}
                            alt="gasCanImage"
                          />
                          {token.tokenGas > 0 ? (
                            <>{token.tokenGas.toFixed(10)}</>
                          ) : (
                            <>
                              <BeatLoader
                                size={5}
                                loading={true}
                                color="#ffffff"
                              />
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default GasTokenSelectionDrawer;
