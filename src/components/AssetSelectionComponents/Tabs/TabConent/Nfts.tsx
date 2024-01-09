import localforage from "localforage";
import React, { useEffect, useState } from "react";
import { useConfig } from "../../../../context/ConfigProvider";
import { Collection } from "../../../Collection";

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
        console.log(
          "No NFT data found for the specified user account and chain ID"
        );
      }
    } catch (error) {
      console.error("Error retrieving NFT data from IndexedDB", error);
    }
  };

  /// Set the transfer state in this function

  const addNFT = (nftData: any, _tokenID: any) => {
    console.log("This is addNFT function ", nftData);
    console.log(_tokenID);
  };

  useEffect(() => {
    getNftDataFromIndexedDB();
  }, []);

  return (
    <div className="p-4 pt-0 h-[275px] overflow-y-scroll">
      {nftData ? (
        <>
          {nftData.map((collection: any, index: any) => {
            console.log(collection);
            return (
              <>
                <div key={index}>
                  <Collection
                    name={collection.name}
                    tokenAddress={collection.tokenAddress}
                    nft_Data={collection.nfts}
                    canOpenNFTDetailsPage={false}
                    onNFTClick={(_tokenID: any) => addNFT(collection, _tokenID)}
                  />
                </div>
              </>
            );
          })}
        </>
      ) : (
        <p className="text-center mb-4">No NFT data available.</p>
      )}
    </div>
  );
};

export default Nfts;
