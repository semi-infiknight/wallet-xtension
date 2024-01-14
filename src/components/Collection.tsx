import { useState } from "react";
import downArrow from "../assets/angleDown.svg";
import SingleNftModal from "./SingleNftModal";
import { CollectionType, CollectionDataType } from "../constants/Types";

const Collection = ({
  collectionName,
  tokenAddress,
  nftData,
  canOpenNFTDetailsPage,
  onNFTClick,
}: CollectionType) => {
  const [showDropbox, setShowDropbox] = useState(false);
  const [showSingleNftModal, setShowSingleNftModal] = useState(false);
  const [singleNftModalData, setSingleNftModal] = useState<CollectionDataType>({
    collectionName: "",
    tokenName: "",
    tokenDescription: "",
    tokenAddress: "",
    imgSrc: "",
    tokenId: "",
  });
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);

  const toggleDropbox = () => {
    setShowDropbox(!showDropbox);
  };

  const toggleShowSingleNftModal = () => {
    setShowSingleNftModal(!showSingleNftModal);
  };

  const showNftData = (data: CollectionDataType) => {
    toggleShowSingleNftModal();
    setSingleNftModal(data);
  };

  return (
    <div>
      <div className="flex justify-between mb-2" onClick={toggleDropbox}>
        <p>{collectionName}</p>
        <img
          src={downArrow}
          className={showDropbox ? "h-6 origin-center rotate-180" : "h-6"}
        />
      </div>

      {showDropbox && (
        <div className="flex gap-2 flex-wrap justify-center">
          {nftData &&
            nftData.map((item: any, index: any) => (
              <div key={index} className="relative">
                <img
                  src={item.nftLink}
                  onMouseEnter={() => setHoveredTokenId(item.tokenId)}
                  onMouseLeave={() => setHoveredTokenId(null)}
                  onClick={() => {
                    if (canOpenNFTDetailsPage === true) {
                      showNftData({
                        collectionName,
                        imgSrc: item.nftLink,
                        tokenId: item.tokenId,
                        tokenAddress,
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
            collectionName={singleNftModalData.collectionName}
            tokenName={singleNftModalData.tokenName}
            tokenDescription={singleNftModalData.tokenDescription}
            imgSrc={singleNftModalData.imgSrc}
            tokenId={singleNftModalData.tokenId}
            tokenAddress={singleNftModalData.tokenAddress}
            onClose={toggleShowSingleNftModal}
          />
        </div>
      )}
    </div>
  );
};

export default Collection;
