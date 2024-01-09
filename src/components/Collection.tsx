import React, { useState } from "react";
import downArrow from "../assets/angleDown.svg";
import { SingleNftModal } from "./SingleNftModal";

type nftdata = {
  tokenId: string;
  nftLink: string;
  tokenName: string;
  tokenDescription: string
};

type collectionParams = {
  collectionName: string;
  nft_Data: nftdata[];
  tokenAddress: string;
};

type openNftData = {
  collectionName: string;
  imgSrc: string;
  tokenId: string;
  token_Address: string;
  tokenName: string;
  tokenDescription: string;
};
type data = {
  collectionName: string;
  imgSrc: string;
  tokenId: string;
  tokenAddress: string;
  tokenName: string;
  tokenDescription: string;
};

export const Collection = ({
  collectionName,
  tokenAddress,
  nft_Data,
}: collectionParams) => {
  const [showDropbox, setShowDropbox] = useState(false);
  const [showSingleNftModal, setshowSingleNftModal] = useState(false);
  const [singleNftModalData, setSingleNftModal] = useState<data>();

  const toggleDropbox = () => {
    setShowDropbox(!showDropbox);
  };

  const toggleShowSingleNftModal = () => {
    setshowSingleNftModal(!showSingleNftModal);
  };

  const openNftData = ({
    collectionName,
    imgSrc,
    tokenId,
    token_Address,
    tokenName,
    tokenDescription
  }: openNftData) => {
    toggleShowSingleNftModal();
    const data = {
      collectionName: collectionName,
      imgSrc: imgSrc,
      tokenId: tokenId,
      tokenAddress: token_Address,
      tokenName: tokenName,
      tokenDescription: tokenDescription
    };
    setSingleNftModal(data);
  };

  return (
    <div>
      <div className="flex justify-between mb-2">
        <p>
          {collectionName} ({nft_Data.length})
        </p>
        <img
          src={downArrow}
          className={showDropbox ? "h-6 origin-center rotate-180" : "h-6"}
          onClick={toggleDropbox}
        />
      </div>

      {showDropbox && (
        <div className="flex gap-2 flex-wrap justify-center">
          {nft_Data.map((item: any, index: any) => (
            <img
              src={item.nftLink}
              key={index}
              onClick={() => {
                openNftData({
                  collectionName: collectionName,
                  imgSrc: item.nftLink,
                  tokenId: item.tokenId,
                  token_Address: tokenAddress,
                  tokenName: item.nftName,
                  tokenDescription: item.description
                });
              }}
              className="h-20 aspect-square object-scale-down border rounded"
            />
          ))}
        </div>
      )}
      {showSingleNftModal && (
        <div className="absolute top-0 left-0 h-full w-full p-2 bg-[#1f1f20]">
          <SingleNftModal
            collectionName={singleNftModalData?.collectionName}
            tokenName={singleNftModalData?.tokenName}
            tokenDescription={singleNftModalData?.tokenDescription}
            imgSrc={singleNftModalData?.imgSrc}
            tokenId={singleNftModalData?.tokenId}
            tokenAddress={singleNftModalData?.tokenAddress}
            onClose={toggleShowSingleNftModal}
          />
        </div>
      )}
    </div>
  );
};
