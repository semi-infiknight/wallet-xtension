import { useEffect, useState } from "react";
import localforage from "localforage";
import { useRecoilState } from "recoil";
import toast from "react-hot-toast";
import TokenCardTransaction from "../../../TokenCardTransaction";
import { useConfig } from "../../../../context/ConfigProvider";
import {
  generateSHA256Hash,
  getItemFromStorage,
  log,
} from "../../../../utils/helper";
import { getTokens } from "../../../../utils/api";
import { transferState } from "../../../../state/TransferState";
import { tokensState } from "../../../../state/TokensState";
import {
  Token,
  TransferStateType,
  AssetSelectionType,
  Tokens as TokensType,
} from "../../../../constants/Types";
import { ASSET_TYPE, STORAGE_KEYS } from "../../../../constants/Enums";

const TokenForAssetSelection = ({
  transactionUID,
  assetUID,
  onClose,
}: AssetSelectionType) => {
  const [tokens, setTokens] = useRecoilState(tokensState);
  const [transferData, setTransferData] = useRecoilState(transferState);
  const { chainId, smartAccountAddress } = useConfig();
  const SCW = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const [tokenListFromIndexedDB, setTokenListFromIndexedDB] = useState<Token[]>(
    [],
  );

  const addToken = (token: Token, _balance: any) => {
    const newTransferData = transferData.map(
      (transferDetail: TransferStateType) => {
        let data: TransferStateType = { ...transferDetail };

        if (
          transferDetail.uid === transactionUID &&
          assetUID !== "" &&
          data.assets
        ) {
          const tokenAlreadyAdded = data.assets.some(
            (asset) =>
              asset.tokenDetails &&
              asset.tokenDetails.address === token.address,
          );

          if (tokenAlreadyAdded) {
            toast.error(
              `Token ${token.symbol} is already added for this asset.`,
            );
            return data; // Return the unchanged data
          }

          const updatedAssets = data.assets.map((asset) => {
            if (asset.assetUID === assetUID) {
              return {
                ...asset,
                assetType: ASSET_TYPE.TOKEN,
                nftDetails: undefined,
                tokenDetails: {
                  address: token.address,
                  decimal: token.decimal,
                  logo: token.logo,
                  name: token.name,
                  symbol: token.symbol,
                  balance: _balance,
                  amount: 0,
                },
              };
            }

            return asset;
          });

          data = {
            ...data,
            assets: updatedAssets,
          };
        } else if (transferDetail.uid === transactionUID && data.assets) {
          const tokenAlreadyAdded = data.assets.some(
            (asset) =>
              asset.tokenDetails &&
              asset.tokenDetails.address === token.address,
          );

          if (tokenAlreadyAdded) {
            toast.error(
              `Token ${token.symbol} is already added for this address.`,
            );
          } else {
            data = {
              ...data,
              assets: [
                ...data.assets,
                {
                  assetUID: crypto.randomUUID(),
                  assetType: ASSET_TYPE.TOKEN,
                  tokenDetails: {
                    address: token.address,
                    decimal: token.decimal,
                    logo: token.logo,
                    name: token.name,
                    symbol: token.symbol,
                    balance: _balance,
                    amount: 0,
                  },
                },
              ],
            };
          }
        }

        return data;
      },
    );

    setTransferData(newTransferData);
    log("Transfer data added successfully TOKEN ", newTransferData, "success");
    onClose();
  };

  const getTokenDataForKey = async (key: string) => {
    try {
      const data: Token[] | null = await localforage.getItem(
        generateSHA256Hash(key.toString()),
      );

      setTokenListFromIndexedDB(data || []);
      return data || [];
    } catch (error) {
      log("Error getting token data:", error, "error");
      return [];
    }
  };

  useEffect(() => {
    async function fetchData() {
      const retrievedData: Token[] = await getTokenDataForKey(chainId);

      setTokenListFromIndexedDB(retrievedData);
    }

    if (!tokenListFromIndexedDB.length) fetchData();
  }, [chainId, tokenListFromIndexedDB.length]);

  useEffect(() => {
    async function fetchTokens() {
      const Tokens: TokensType = await getTokens();

      setTokens(Tokens);
    }
    fetchTokens();
  }, [Object.keys(tokens).length]);

  return (
    <>
      <div className="overflow-y-scroll max-h-[315px]">
        {tokens[chainId]?.map((token: Token, index: number) => (
          <TokenCardTransaction
            tokenIcon={token.logo}
            tokenName={token.name}
            tokenSymbol={token.symbol}
            tokenAddress={token.address}
            tokenDecimal={token.decimal}
            userAddress={SCW || smartAccountAddress}
            clickedTokenData={(_balance) => addToken(token, _balance)}
            key={index}
          />
        ))}
        {tokenListFromIndexedDB.map((token: Token, index: number) => (
          <TokenCardTransaction
            tokenIcon={token.logo}
            tokenName={token.name}
            tokenSymbol={token.symbol}
            tokenAddress={token.address}
            tokenDecimal={token.decimal}
            userAddress={SCW || smartAccountAddress}
            clickedTokenData={(_balance) => addToken(token, _balance)}
            key={index}
          />
        ))}
      </div>
    </>
  );
};

export default TokenForAssetSelection;
