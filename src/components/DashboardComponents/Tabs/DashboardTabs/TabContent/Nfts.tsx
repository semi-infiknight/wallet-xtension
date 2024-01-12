import { useState, useEffect } from "react";
import Moralis from "moralis";
import localforage from "localforage";
import Collection from "../../../../Collection";
import { useConfig } from "../../../../../context/ConfigProvider";
import ImportNfts from "../../../../Modals/ImportNfts";
import plus from "../../../../../assets/NftDiscoveryPage/add-file.svg";
import defaultImg from "../../../../../assets/NftDiscoveryPage/nft_default.jpg";
import Loader from "../../../../common/Loader";
import { log } from "../../../../../utils/helper";
import {
  NftDataType,
  NftSourceType,
  DashboardTabNftSourceType,
} from "../../../../../constants/Types";

const Nfts = () => {
  const [nftSource, setNftSource] = useState<DashboardTabNftSourceType[]>([]);
  const [isImportNftsModalOpen, setImportNftsModalOpen] =
    useState<boolean>(false);
  const { smartAccountAddress, chainId } = useConfig();

  const openImportNftsModal = () => setImportNftsModalOpen(true);
  const closeImportNftsDrawer = () => setImportNftsModalOpen(false);

  const [isLoading, setIsLoading] = useState(true);

  // Store and update data in localforage
  const storeNftDataInIndexedDB = async (nftSrcArray: any) => {
    try {
      const userAccount = smartAccountAddress;
      const chainID: any = chainId;

      // change it from any to a type and then use the type here
      const storedNftData: any = (await localforage.getItem("NftData")) || {};

      if (!storedNftData[userAccount]) {
        storedNftData[userAccount] = {};
      }

      storedNftData[userAccount][chainID] = nftSrcArray;

      await localforage.setItem("NftData", storedNftData);
    } catch (error) {
      log("Error storing NFT data in IndexedDB", error, "error");
    }
  };

  const updateNftDataInIndexedDB = async (
    userAccount: string,
    _chainId: string,
    updatedNftData: any,
  ) => {
    try {
      const storedNftData: any = (await localforage.getItem("NftData")) || {};

      if (!storedNftData[userAccount]) {
        storedNftData[userAccount] = {};
      }

      storedNftData[userAccount][_chainId] = updatedNftData;

      await localforage.setItem("NftData", storedNftData);
    } catch (error) {
      log("Error updating NFT data in IndexedDB", error, "error");
    }
  };

  // Import single nft data

  const updateSingleImportedNftData = (data: NftSourceType) => {
    const existingNftIndex = nftSource.findIndex(
      (item: any) => item.tokenAddress === data.tokenAddress,
    );

    const nftData: NftDataType = {
      tokenId: data.tokenId.toString(),
      nftLink: data.nftLink.replace("ipfs://", "https://ipfs.io/ipfs/"),
      tokenName: data.tokenName,
      tokenDescription: data.description,
    };

    if (existingNftIndex !== -1) {
      const updatedNftSource = [...nftSource];

      updatedNftSource[existingNftIndex] = {
        ...updatedNftSource[existingNftIndex],
        nfts: [...updatedNftSource[existingNftIndex].nfts, nftData],
      };

      updateNftDataInIndexedDB(smartAccountAddress, chainId, updatedNftSource);
    } else {
      const newNftData = {
        tokenAddress: data.tokenAddress,
        name: data.collectionName,
        nfts: [nftData],
      };
      const updatedNftSource: any = [...nftSource, newNftData];

      setNftSource(updatedNftSource);

      updateNftDataInIndexedDB(smartAccountAddress, chainId, updatedNftSource);
    }
  };

  const sortNftUsingTokenAddress = (
    nftSrcArray: any[],
    index: number,
    tokenAddress: string,
    collectionName: string,
    nftData: any,
  ) => {
    if (index !== -1) {
      nftSrcArray[index].nfts.push(nftData);
    } else {
      const newNftData = {
        tokenAddress,
        collectionName,
        nfts: [nftData],
      };

      nftSrcArray.push(newNftData);
    }
  };

  const importAllNfts = async () => {
    try {
      const response: any = await Moralis.EvmApi.nft.getWalletNFTs({
        chain: chainId,
        format: "decimal",
        mediaItems: false,
        address: smartAccountAddress,
      });

      const nftSrcArray: any = [];

      // eslint-disable-next-line no-plusplus
      for (let i = 0; i < response?.raw?.result?.length; i++) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const tokenUri = await fetch(response.raw.result[i].token_uri);
          // eslint-disable-next-line no-await-in-loop
          const dataFromTokenUri = await tokenUri.json();
          const existingNftIndex = nftSrcArray.findIndex(
            (item: any) =>
              item.tokenAddress === response.raw.result[i].token_address,
          );

          const singleNftData = {
            tokenId: response.raw.result[i].token_id,
            nftLink: dataFromTokenUri?.image
              ? dataFromTokenUri.image.replace(
                  "ipfs://",
                  "https://ipfs.io/ipfs/",
                )
              : defaultImg,
            nftName: dataFromTokenUri.name,
            description: dataFromTokenUri.description,
          };

          sortNftUsingTokenAddress(
            nftSrcArray,
            existingNftIndex,
            response.raw.result[i].token_address,
            response.raw.result[i].name,
            singleNftData,
          );
        } catch (error) {
          const existingNftIndex = nftSrcArray.findIndex(
            (item: any) =>
              item.tokenAddress === response.raw.result[i].token_address,
          );

          const singleNftData = {
            tokenId: response.raw.result[i].token_id,
            nftLink: defaultImg,
            nftName: "",
            description: "",
          };

          sortNftUsingTokenAddress(
            nftSrcArray,
            existingNftIndex,
            response.raw.result[i].token_address,
            response.raw.result[i].name,
            singleNftData,
          );
        }
      }

      setNftSource(nftSrcArray);
      setIsLoading(false);
      await storeNftDataInIndexedDB(nftSrcArray);
    } catch (e) {
      log("error in importAllNfts()", e, "error");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    importAllNfts();
  }, []);

  return (
    <>
      <div className="p-4 pt-0  h-[275px] overflow-y-scroll">
        {nftSource &&
          nftSource.map((item: DashboardTabNftSourceType, index) => (
            <div key={index}>
              <Collection
                collectionName={item.collectionName}
                tokenAddress={item.tokenAddress}
                nftData={nftSource[index].nfts}
                canOpenNFTDetailsPage={true}
              />
            </div>
          ))}
        <div className="flex flex-col justify-center items-center">
          {isLoading === true ? (
            <>
              <Loader />
            </>
          ) : (
            <>
              {nftSource.length <= 0 && (
                <p className="mb-4 mt-8 text-center px-2 text-slate-500 text-[17px]">
                  Oops,It seem you don't have nft. You can also import it{" "}
                </p>
              )}
            </>
          )}
          <button
            onClick={() => openImportNftsModal()}
            className="flex gap-2 p-2 mt-4 bg-[#3B82F6] rounded items-center"
          >
            <img src={plus} className="h-5" alt="add" />
            <p>Import NFT</p>
          </button>

          <ImportNfts
            isOpen={isImportNftsModalOpen}
            onClose={closeImportNftsDrawer}
            updateSingleImportedNftData={updateSingleImportedNftData}
          />
        </div>
      </div>
    </>
  );
};

export default Nfts;
