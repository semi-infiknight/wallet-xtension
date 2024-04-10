import { BeatLoader } from "react-spinners";
import selectArrow from "../../assets/angle-down.svg";
import { GasTokenType } from "../../constants/Types";

const GasToken = ({
  transactionInProcess,
  openGasSelectionDrawer,
  isGasless,
  selectedTokenForGas,
  isERC20TokenGasSupported,
  nativeAssetGas,
}: GasTokenType) => (
  <div
    className={` ${
      isGasless === true
        ? "transition-opacity ease-out duration-[1000ms] opacity-0"
        : "transition-opacity ease-in duration-[1000ms] opacity-100"
    }  flex w-[85%] items-center  justify-between text-white  text-md py-2 `}
  >
    <h1 className="font-sans font-semibold text-md">Gas</h1>
    <button
      className="flex  items-center gap-1"
      disabled={transactionInProcess}
      onClick={() => openGasSelectionDrawer()}
    >
      <p className="font-sans text-sm  font-semibold mr-1 flex items-center">
        {selectedTokenForGas.tokenAddress ===
        "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee" ? (
          <>
            {nativeAssetGas === "loading" ? (
              <>
                <BeatLoader size={8} color="gray" />
              </>
            ) : (
              <>{`< ${Number(nativeAssetGas).toFixed(6)}`}</>
            )}
          </>
        ) : (
          <>{`~ ${selectedTokenForGas.tokenGasValue.toFixed(6)}`}</>
        )}
      </p>
      <img
        className="h-6"
        src={selectedTokenForGas.icon}
        alt="selected gas token icon"
      />
      <p className="font-sans text-sm font-bold ">
        {selectedTokenForGas.tokenSymbol}
      </p>
      {isERC20TokenGasSupported && (
        <img className="h-8" src={selectArrow} alt="selectArrow" />
      )}
    </button>
  </div>
);

export default GasToken;
