import React from "react";
import copy from "../assets/copy (1).svg";
import close from "../assets/NftDiscoveryPage/close.svg";
import toast from "react-hot-toast";
import { getShortDisplayString } from "../utils/helper";
import { useNavigate } from "react-router-dom";

type singleNftModalParams = {
  collectionName?: string;
  imgSrc?: string;
  tokenId?: string;
  tokenAddress?: string;
  tokenName?: string;
  tokenDescription?: string
  onClose: () => void;
};

export const SingleNftModal = ({
  collectionName,
  imgSrc,
  tokenId,
  tokenAddress,
  tokenName,
  tokenDescription,
  onClose,
}: singleNftModalParams) => {
  const navigate = useNavigate();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tokenAddress || "");
      toast.success("Text Copied To clipboard");
    } catch (error) {
      console.error("Copy failed due to: ", error);
    }
  };

  const trasnferNFTDataAndNavigate = () => {
    const nftData = {
      collectionName: name,
      tokenAddress: tokenAddress,
      tokenId: tokenId,
      image_uri: imgSrc,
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

        {tokenDescription !="" && <>
          <p className="text-slate-200">Description </p>
          <p className="text-slate-400 text-[13px] max-h-[75px] overflow-y-scroll">{tokenDescription}</p>
        </>}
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
          trasnferNFTDataAndNavigate();
        }}
      >
        Send
      </button>
    </div>
  );
};
