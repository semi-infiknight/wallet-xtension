import localforage from "localforage";
import { useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import toast from "react-hot-toast";
import { useConfig } from "../../../../context/ConfigProvider";

import { transferState } from "../../../../state/TransferState";
import Collection from "../../../Collection";
import { log } from "../../../../utils/helper";
import { ASSET_TYPE } from "../../../../constants/Enums";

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

      log("Token ID not found in the collection", _collection, "error");
      return null;
    };

    const { collectionName } = _collection;
    const address = _collection.tokenAddress;
    const name = getNameAndImageUrl()?.nftName;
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
      const newTransferData = transferData.map(
        (transferDetail) => {
          const data = transferDetail;

          delete data.token;

          log("this is transfer data", transferData, "warning");
          log("this is  data", data, "warning");
          if (transferDetail.uid === uid) {
            data.assetType = ASSET_TYPE.NFT;
            data.nft = {
              address,
              collectionName,
              id,
              imageUrl,
              name,
              description: "",
            };
          }

          return data;
        },
        // transferDetail.uid === uid
        //   ? {
        //       ...transferDetail,
        //       assetType: ASSET_TYPE.NFT,
        //       nft: {
        //         address,
        //         collectionName,
        //         id,
        //         imageUrl,
        //         name,
        //         description: "",
        //       },
        //     }
        //   : transferDetail,
      );

      setTransferData(newTransferData);
      log("transfer data added successfully", newTransferData, "success");
    } else {
      log("NFT details already exist in transferData", uid, "warning");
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
