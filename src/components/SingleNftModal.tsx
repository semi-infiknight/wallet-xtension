import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import copy from "../assets/copy-blue.svg";
import close from "../assets/NftDiscoveryPage/close.svg";
import { getShortDisplayString, log } from "../utils/helper";
import { NFT, SingleNftModalType } from "../constants/Types";

const SingleNftModal = ({
  collectionName,
  imgSrc,
  tokenId,
  tokenAddress,
  tokenName,
  tokenDescription,
  onClose,
}: SingleNftModalType) => {
  const navigate = useNavigate();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tokenAddress || "");
      toast.success("Text Copied To clipboard");
    } catch (error) {
      log("Copy failed due to: ", error, "error");
    }
  };

  const transferNFTDataAndNavigate = () => {
    const nftData: NFT = {
      collectionName,
      address: tokenAddress,
      id: tokenId,
      imageUrl: imgSrc,
      name: tokenName,
      description: tokenDescription,
    };

    navigate("/dashboard/transaction/add-address", {
      state: nftData,
    });
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <p className="font-bold">{collectionName}</p>
        <img src={close} className="h-6 float-right" onClick={onClose} />
      </div>
      <img
        src={imgSrc}
        className="border mb-6 aspect-square rounded object-scale-down w-4/5 mx-auto"
      />
      <div className="px-2">
        <p className="text-slate-200">{tokenName}</p>
        <p className="text-slate-400"># {tokenId}</p>

        {tokenDescription !== "" && (
          <>
            <p className="text-slate-200">Description </p>
            <p className="text-slate-400 text-[13px] max-h-[75px] overflow-y-scroll">
              {tokenDescription}
            </p>
          </>
        )}
        <div className="mt-4 flex justify-between">
          <p>Contract Address: </p>
          <div className="flex gap-2">
            <p className="text-ellipsis overflow-hidden whitespace-nowrap ">
              {getShortDisplayString(tokenAddress)}
            </p>
            <img src={copy} onClick={copyToClipboard} className="h-6 " />
          </div>
        </div>
      </div>

      <button
        className=" p-2 px-4 mt-8 block mx-auto bg-[#3B82F6] rounded"
        onClick={() => {
          transferNFTDataAndNavigate();
        }}
      >
        Send
      </button>
    </div>
  );
};

export default SingleNftModal;
