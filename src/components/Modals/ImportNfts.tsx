import { useState } from "react";
import { X } from "react-feather";
import Moralis from "moralis";
import defaultNft from "../../assets/NftDiscoveryPage/nft_default.jpg";
import { log } from "../../utils/helper";
import { NFT } from "../../constants/Types";
import useWalletConfig from "../../lib/store/hooks/useWalletConfig";

type ImportNftsModalParams = {
  isOpen: boolean;
  onClose: () => any;
  updateSingleImportedNftData: (data: any) => void;
};

const ImportNfts = ({
  isOpen,
  onClose,
  updateSingleImportedNftData,
}: ImportNftsModalParams) => {
  const [address, setAddress] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [showError, setShowError] = useState(false);
  const { smartAccountAddress, chainID } = useWalletConfig();

  const handleAddressChange = (event: any) => {
    setAddress(event.target.value);
  };

  const handleTokenIdChange = (event: any) => {
    setTokenId(event.target.value);
  };

  const handleClose = () => {
    setAddress("");
    setTokenId("");
    setShowError(false);
    onClose();
  };

  const importSingleNft = async (e: any) => {
    e.preventDefault();
    try {
      const response: any = await Moralis.EvmApi.nft.getNFTMetadata({
        chain: chainID,
        format: "decimal",
        normalizeMetadata: true,
        mediaItems: true,
        address,
        tokenId,
      });

      if (smartAccountAddress === response.raw.owner_of) {
        const fetchedData: NFT = {
          collectionName: response.raw.name,
          address: response.raw.token_address,
          id: response.raw.token_id,
          imageUrl: response.raw.media.original_media_url || defaultNft,
          name: response.raw.normalized_metadata.name || "",
          description: response.raw.normalized_metadata.description || "",
        };

        updateSingleImportedNftData(fetchedData);
        setAddress("");
        setTokenId("");
        onClose();
      } else {
        setShowError(true);
      }
    } catch (error: any) {
      log("Error in ImportNfts", error, "error");
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed top-0 left-0 w-full h-full flex items-center z-50 bg-primary-bg bg-opacity-80 p-4 text-md">
          <form
            className="rounded-xl shadow-lg bg-secondary-bg w-full p-4 my-auto"
            onSubmit={importSingleNft}
          >
            <div className="flex justify-between mb-5 px-4">
              <div className="font-bold m-auto">Import NFT</div>
              <button
                className="hover:opacity-70 text-lg"
                onClick={() => handleClose()}
              >
                <X style={{ color: "#FFFFFF", fill: "#FFFFFF" }} />
              </button>
            </div>

            <div className="mb-2">
              <p className="mb-1 ml-2 text-sm">Address</p>
              <input
                className="p-1 px-2 rounded w-full text-white focus:outline-none bg-card-bg2"
                required
                type="text"
                value={address}
                onChange={handleAddressChange}
              />
            </div>

            <div>
              <p className="mb-1 ml-2 text-sm">Token ID</p>
              <input
                className="p-1 px-2 rounded w-full text-white focus:outline-none bg-card-bg2"
                required
                type="number"
                value={tokenId}
                onChange={handleTokenIdChange}
              />
            </div>

            {showError && (
              <p className="mt-4 text-center text-red-500 font-semibold">
                This NFT doesn't belongs to you!
              </p>
            )}

            <div className="flex gap-2 mt-6">
              <button
                className="p-2 rounded flex-grow bg-card-bg2 hover:scale-105 duration-300"
                onClick={() => onClose()}
              >
                Cancel
              </button>
              <button
                className="p-2 rounded flex-grow bg-card-bg2 hover:scale-105 duration-300"
                type="submit"
              >
                Import
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ImportNfts;
