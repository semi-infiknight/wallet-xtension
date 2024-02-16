import { Search, X } from "react-feather";
import Chains from "../../../src/constants/chains";

import { getItemFromStorage, setItemInStorage } from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import ComingSoon from "../common/ComingSoon";

type chainSelectionModalParams = {
  isOpen: boolean;
  onClose: () => any;
};
const ChainSelection = ({ isOpen, onClose }: chainSelectionModalParams) => {
  const storageChainId = getItemFromStorage("network");
  const { init } = useConfig();

  const handleNetworkSwitch = async (chainId: number) => {
    init(chainId);
    await setItemInStorage("network", chainId);
  };

  const renderChains = (chain: any, index: number) => (
    <div key={index}>
      <div
        className={`flex w-full mx-auto  py-4 hover:bg-card-bg2 hover:bg-opacity-50 ${
          chain.chainId === storageChainId
            ? "border-l-4 border-card-bg2 bg-card-bg bg-opacity-25"
            : ""
        } `}
        onClick={() => {
          handleNetworkSwitch(chain.chainId);
          onClose();
        }}
      >
        <div className="w-[20%] flex justify-center items-center">
          <img
            className="h-8"
            src={chain.chainUri}
            alt={`${chain.name} logo`}
          />
        </div>
        <h1 className="my-auto  text-md  ">{chain.name}</h1>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={`fixed inset-0 flex items-start justify-center z-50 p-4  ${
          isOpen ? "" : "hidden"
        }`}
      >
        <div className="fixed inset-0 bg-black opacity-50"></div>
        <div className="bg-secondary-bg h-full w-96  rounded-lg shadow-lg relative ">
          <div className="flex justify-between mb-5 px-4 pt-3">
            <div className="text-lg font-bold m-auto">Select a Network</div>
            <button
              className="hover:opacity-70 text-xl"
              onClick={() => {
                onClose();
              }}
            >
              <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
            </button>
          </div>

          <div className="flex items-center w-[90%] mx-auto border border-gray-300 rounded-lg mt-2 mb-4 p-2">
            <button className="min-w-fit  pr-1 opacity-60">
              <Search className="h-5 mx-auto my-auto" />
            </button>
            <input
              type="text"
              placeholder="Search..."
              className="w-full focus:outline-none pl-1 bg-transparent"
            />
          </div>

          <div className=" flex flex-col w-full  h-[450px] overflow-y-scroll">
            <p className="font-semibold text-md pl-4 py-2">Testnets</p>
            {Chains.filter((chain) => !chain.isMainnet).map(
              (chain, index: number) =>
                !chain.isEnabled ? null : renderChains(chain, index),
            )}
            <p className="font-semibold text-md pl-4 py-2">Mainnets</p>
            {Chains.filter((chain) => chain.isMainnet && chain.isEnabled)
              .length <= 0 ? (
              <ComingSoon isNotFullHeight={true} />
            ) : (
              Chains.filter((chain) => chain.isMainnet).map(
                (chain, index: number) =>
                  !chain.isEnabled ? null : renderChains(chain, index),
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ChainSelection;
