/* eslint-disable @typescript-eslint/no-unused-vars */
import localforage from "localforage";
import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import toast from "react-hot-toast";
import { useConfig } from "../../../../context/ConfigProvider";
import { transferState } from "../../../../state/TransferState";
import Collection from "../../../Collection";
import { log } from "../../../../utils/helper";
import { ASSET_TYPE } from "../../../../constants/Enums";
import {
  AssetSelectionType,
  CollectionType,
  NFT,
} from "../../../../constants/Types";

const NftsForAssetSelection = ({
  transactionUID,
  assetUID,
  onClose,
}: AssetSelectionType) => {
  // If assetUID is present then update the array of asset in the transactionUId with the same assetUID
  const [nftData, setNftData] = useState<any>();
  const { smartAccountAddress, chainId } = useConfig();
  const [transferData, setTransferData] = useRecoilState(transferState);

  const getNftDataFromIndexedDB = async () => {
    try {
      const userAccount = smartAccountAddress;
      const chainID = chainId;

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

  const addNFT = (_collection: CollectionType, _tokenID: string) => {
    const getNameAndImageUrl = () => {
      const selectedNFT = _collection.nftsData.find(
        (nft: NFT) => nft.id === _tokenID,
      );

      if (selectedNFT) {
        const nftUrl = selectedNFT.imageUrl;
        const { name } = selectedNFT;

        return { nftUrl, name };
      }

      log("Token ID not found in the collection", _collection, "error");
      return null;
    };

    const collectionName = _collection.name;
    const address = _collection.tokenAddress;
    const name = getNameAndImageUrl()?.name;
    const imageUrl = getNameAndImageUrl()?.nftUrl;
    const id = _tokenID;

    const isNFTDetailsExist = transferData.some(
      (transferDetail) =>
        transferDetail.assetType === ASSET_TYPE.NFT &&
        transferDetail.nft?.address &&
        transferDetail.nft.address === address &&
        transferDetail.nft.id === id,
    );

    if (!isNFTDetailsExist) {
      const newTransferData = transferData.map((transferDetail) => {
        let data = { ...transferDetail };

        if (transferDetail.uid === transactionUID && imageUrl && name) {
          delete data.token;
          data = {
            ...data,
            assetType: ASSET_TYPE.NFT,
            nft: {
              address,
              collectionName,
              id,
              imageUrl,
              name,
              description: "",
            },
          };
        }

        return data;
      });

      setTransferData(newTransferData);
      log("transfer data added successfully", newTransferData, "success");
    } else {
      toast.error(
        ` You have already added the ${collectionName} #${id} in the transaction. `,
      );
    }

    onClose();
  };

  useEffect(() => {
    getNftDataFromIndexedDB();
  }, []);

  return (
    <div className="p-4 pt-0 h-[275px] overflow-y-scroll">
      {nftData && nftData.length ? (
        <>
          {nftData.map((collection: CollectionType, index: number) => (
            <div key={index}>
              <div>
                <Collection
                  name={collection.name}
                  tokenAddress={collection.tokenAddress}
                  nftsData={collection.nftsData}
                  canOpenNFTDetailsPage={false}
                  onNFTClick={(_tokenID: string) =>
                    addNFT(collection, _tokenID)
                  }
                />
              </div>
            </div>
          ))}
        </>
      ) : (
        <div className="flex justify-center items-center h-full w-full ">
          <p className=" text-sm mb-4  ">No NFT data available.</p>
        </div>
      )}
    </div>
  );
};

export default NftsForAssetSelection;
