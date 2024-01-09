import React, { useState } from "react";
import downArrow from "../assets/angleDown.svg";
import { SingleNftModal } from "./SingleNftModal";

type nftdata = {
  tokenId: string;
  nftLink: string;
  tokenName: string;
  tokenDescription: string;
};

type collectionParams = {
  collectionName: string;
  nft_Data: nftdata[];
  tokenAddress: string;
  canOpenNFTDetailsPage: boolean;
  onNFTClick?: any;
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
  canOpenNFTDetailsPage,
  onNFTClick,
}: collectionParams) => {
  const [showDropbox, setShowDropbox] = useState(false);
  const [showSingleNftModal, setshowSingleNftModal] = useState(false);
  const [singleNftModalData, setSingleNftModal] = useState<data>();
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);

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
    tokenDescription,
  }: openNftData) => {
    toggleShowSingleNftModal();
    const data = {
      collectionName: collectionName,
      imgSrc: imgSrc,
      tokenId: tokenId,
      tokenAddress: token_Address,
      tokenName: tokenName,
      tokenDescription: tokenDescription,
    };
    setSingleNftModal(data);
  };

  return (
    <div>
      <div className="flex justify-between mb-2" onClick={toggleDropbox}>
        <p>
          {collectionName} ({nft_Data.length})
        </p>
        <img
          src={downArrow}
          className={showDropbox ? "h-6 origin-center rotate-180" : "h-6"}
        />
      </div>

      {showDropbox && (
        <div className="flex gap-2 flex-wrap justify-center">
          {nft_Data.map((item: any, index: any) => (
            <div key={index} className="relative">
              <img
                src={item.nftLink}
                onMouseEnter={() => setHoveredTokenId(item.tokenId)}
                onMouseLeave={() => setHoveredTokenId(null)}
                onClick={() => {
                  if (canOpenNFTDetailsPage === true) {
                    console.log("should open single nft modal");
                    openNftData({
                      collectionName: collectionName,
                      imgSrc: item.nftLink,
                      tokenId: item.tokenId,
                      token_Address: tokenAddress,
                      tokenName: item.nftName,
                      tokenDescription: item.description,
                    });
                  } else {
                    onNFTClick(item.tokenId);
                  }
                }}
                className="h-20 aspect-square object-scale-down border rounded hover:opacity-30"
              />
              {hoveredTokenId === item.tokenId && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white p-1 z-[-1]">
                  #{item.tokenId}
                </div>
              )}
            </div>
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
