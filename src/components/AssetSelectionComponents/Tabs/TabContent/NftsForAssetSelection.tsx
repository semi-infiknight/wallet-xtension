import localforage from "localforage";
import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import { useConfig } from "../../../../context/ConfigProvider";

import { transferState } from "../../../../state/TransferState";
import Collection from "../../../Collection";
import { log } from "../../../../utils/helper";

type params = {
  uid: string;
  onClose: () => any;
};

const NftsForAssetSelection = ({ uid, onClose }: params) => {
  const [nftData, setNftData] = useState<any>(null);
  const { smartAccountAddress, chainId } = useConfig();
  const [transferData, setTransferData] = useRecoilState(transferState);

  const getNftDataFromIndexedDB = async () => {
    try {
      const userAccount = smartAccountAddress; // Replace with the actual user account
      const chainID = chainId; // Replace with the actual chain ID

      const storedNftData: any = (await localforage.getItem("NftData")) || {};

      if (storedNftData[userAccount] && storedNftData[userAccount][chainID]) {
        setNftData(storedNftData[userAccount][chainID]);
      } else {
        log("No NFT data found for the specified user account and chain ID");
      }
    } catch (error) {
      log("Error retrieving NFT data from IndexedDB", error, "error");
    }
  };

  const addNFT = (_collection: any, _tokenID: any) => {
    const getNameAndImageUrl = () => {
      const selectedNFT = _collection.nfts.find(
        (nft: any) => nft.tokenId === _tokenID,
      );

      if (selectedNFT) {
        const nftUrl = selectedNFT.nftLink;
        const { nftName } = selectedNFT;

        return { nftUrl, nftName };
      }

      log("Token ID not found in the collection", null, "error");
      return null;
    };

    const tokenName = _collection.collectionName;
    const { tokenAddress } = _collection;
    const tokenSymbol = getNameAndImageUrl()?.nftName;
    const tokenLogo = getNameAndImageUrl()?.nftUrl;
    const tokenDecimal = _tokenID;
    const tokenBalance = 0;

    setTransferData((prevData) =>
      prevData.map((transferDetails) =>
        transferDetails.uid === uid
          ? {
              ...transferDetails,
              assetType: "nft",
              tokenName,
              tokenSymbol,
              tokenAddress,
              tokenDecimal,
              tokenLogo,
              tokenBalance,
            }
          : transferDetails,
      ),
    );
    log("transfer data added sucessfully", transferData, "success");
    onClose();
  };

  useEffect(() => {
    getNftDataFromIndexedDB();
  }, []);

  return (
    <div className="p-4 pt-0 h-[275px] overflow-y-scroll">
      {nftData ? (
        <>
          {nftData.map((collection: any, index: any) => (
            <>
              <div key={index}>
                <Collection
                  collectionName={collection.collectionName}
                  tokenAddress={collection.tokenAddress}
                  nftData={collection.nfts}
                  canOpenNFTDetailsPage={false}
                  onNFTClick={(_tokenID: any) => addNFT(collection, _tokenID)}
                />
              </div>
            </>
          ))}
        </>
      ) : (
        <p className="text-center mb-4">No NFT data available.</p>
      )}
    </div>
  );
};

export default NftsForAssetSelection;
