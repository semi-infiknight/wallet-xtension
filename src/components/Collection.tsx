import { useState } from "react";
import downArrow from "../assets/angle-down.svg";
import SingleNftModal from "./SingleNftModal";
import { CollectionType, NFT } from "../constants/Types";
import { NftDefault } from "../constants/TypesDefaults";

const Collection = ({
  name,
  nftsData,
  canOpenNFTDetailsPage,
  onNFTClick,
}: CollectionType) => {
  const [showDropbox, setShowDropbox] = useState(true);
  const [showSingleNftModal, setShowSingleNftModal] = useState(false);
  const [singleNftModalData, setSingleNftModal] = useState<NFT>(NftDefault);
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);

  const toggleDropbox = () => {
    setShowDropbox(!showDropbox);
  };

  const toggleShowSingleNftModal = () => {
    setShowSingleNftModal(!showSingleNftModal);
  };

  const showNftData = (nftData: NFT) => {
    toggleShowSingleNftModal();
    setSingleNftModal(nftData);
  };

  return (
    <div className="py-1">
      <div className="flex justify-between mb-2" onClick={toggleDropbox}>
        <p className="text-base">
          {name} ({nftsData && nftsData.length})
        </p>
        <img
          src={downArrow}
          className={showDropbox ? "h-6 origin-center rotate-180" : "h-6"}
        />
      </div>

      {showDropbox && (
        <div className="flex gap-2 flex-wrap justify-center">
          {nftsData &&
            nftsData.map((nft: NFT, index: number) => (
              <div key={index} className="relative">
                <img
                  src={nft.imageUrl}
                  onMouseEnter={() => setHoveredTokenId(nft.id)}
                  onMouseLeave={() => setHoveredTokenId(null)}
                  onClick={() => {
                    if (canOpenNFTDetailsPage === true) {
                      showNftData({
                        collectionName: nft.collectionName,
                        imageUrl: nft.imageUrl,
                        id: nft.id,
                        address: nft.address,
                        name: nft.name,
                        description: nft.description,
                      });
                    } else {
                      onNFTClick(nft.id);
                    }
                  }}
                  className="h-20 aspect-square object-scale-down border rounded hover:opacity-30"
                />
                {hoveredTokenId === nft.id && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white p-1 z-[-1]">
                    #{nft.id}
                  </div>
                )}
              </div>
            ))}
        </div>
      )}
      {showSingleNftModal && (
        <div className="absolute z-10 top-0 left-0 min-h-full w-full p-2 bg-[#1f1f20]">
          <SingleNftModal
            collectionName={singleNftModalData.collectionName}
            tokenName={singleNftModalData.name}
            tokenDescription={singleNftModalData.description}
            imgSrc={singleNftModalData.imageUrl}
            tokenId={singleNftModalData.id}
            tokenAddress={singleNftModalData.address}
            onClose={toggleShowSingleNftModal}
          />
        </div>
      )}
    </div>
  );
};

export default Collection;
