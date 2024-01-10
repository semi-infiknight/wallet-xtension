import localforage from "localforage";
import { useEffect, useState } from "react";
import { useConfig } from "../../../../context/ConfigProvider";
import Collection from "../../../Collection";
import { log } from "../../../../utils/helper";

const Nfts = () => {
  const [nftData, setNftData] = useState<any>(null);
  const { smartAccountAddress, chainId } = useConfig();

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

  /// Set the transfer state in this function

  const addNFT = (_nftData: any, _tokenID: any) => {
    log("This is addNFT function ", nftData);
    log("TokenId in addNFT", _tokenID);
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
                  collectionName={collection.name}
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

export default Nfts;
