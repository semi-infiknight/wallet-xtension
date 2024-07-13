import { useEffect, useState } from "react";
import localforage from "localforage";
import { useRecoilState } from "recoil";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import TokenCardTransaction from "../../../TokenCardTransaction";
import { useConfig } from "../../../../context/ConfigProvider";
import {
  getItemFromStorage,
  log,
  checkIsNativeToken,
  getCoinBalance,
  getTokenBalance,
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
  searchValue,
}: AssetSelectionType) => {
  const [tokens, setTokens] = useRecoilState(tokensState);
  const [transferData, setTransferData] = useRecoilState(transferState);
  const { chainId, smartAccountAddress, provider } = useConfig();
  const SCW = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);
  const [importedTokens, setImportedTokens] = useState<Token[]>([]);
  const [allTokens, setAllTokens] = useState<Token[]>([]);
  const userAddress = SCW || smartAccountAddress;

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

  const getBalance = async (token: any) => {
    if (provider && token.address) {
      if (checkIsNativeToken(token.address)) {
        return getCoinBalance(userAddress, provider);
      }

      return getTokenBalance(token.address, provider, userAddress);
    }

    return null; // Add a return statement at the end of the function
  };

  const getImportedTokens = async () => {
    try {
      const importedTokenData: any[] =
        (await localforage.getItem("importedTokenData")) || [];
      const chainTokens = importedTokenData.flatMap((entry) =>
        entry[chainId] ? entry[chainId] : [],
      );
      const tokensWithTempBalances = await Promise.all(
        chainTokens.map(async (token) => {
          const tempBalance = await getBalance(token);

          return { ...token, tempBalance }; // Add tempBalance instead of modifying balance directly
        }),
      );

      setImportedTokens(tokensWithTempBalances);
    } catch (error) {
      log("Error getting imported token data:", error, "error");
    }
  };

  const renderFilteredTokens = () => {
    const lowerCaseSearchValue = (searchValue || "").toLowerCase();
    const matchingTokens: any = [];
    const nonMatchingTokens: any = [];

    if (!lowerCaseSearchValue) {
      // Create a shallow copy of allTokens and sort by temporary balance in descending order
      const sortedTokensByBalance = [...allTokens].sort(
        (a: Token, b: Token) => {
          const balanceA = a.tempBalance ?? 0;
          const balanceB = b.tempBalance ?? 0;

          return balanceB - balanceA;
        },
      );

      return sortedTokensByBalance.map((token: Token) => (
        <motion.div layout key={token.address}>
          <TokenCardTransaction
            tokenIcon={token.logo}
            tokenName={token.name}
            tokenSymbol={token.symbol}
            tokenAddress={token.address}
            tokenDecimal={token.decimal}
            userAddress={SCW || smartAccountAddress}
            clickedTokenData={(_balance) => addToken(token, _balance)}
            key={token.address}
          />
        </motion.div>
      ));
    }

    allTokens.forEach((token: Token) => {
      const tokenName = token.name.toLowerCase();
      const tokenSymbol = token.symbol.toLowerCase();
      let score = 0;

      if (lowerCaseSearchValue) {
        // Adjust scoring to give more preference to tokenSymbol matches
        if (tokenSymbol.includes(lowerCaseSearchValue)) {
          score += 2; // Higher score for symbol match
        }

        if (tokenName.includes(lowerCaseSearchValue)) {
          score += 1; // Lower score for name match
        }
      }

      if (score > 0) {
        matchingTokens.push({ ...token, score });
      } else {
        nonMatchingTokens.push(token);
      }
    });

    // Sort matching tokens first by score, then by closeness to search value for symbols, then names
    const sortedMatchingTokens = matchingTokens.sort((a: any, b: any) => {
      if (b.score === a.score) {
        // If scores are equal, sort by closeness to the search value
        const symbolA = a.symbol.toLowerCase();
        const symbolB = b.symbol.toLowerCase();
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        const symbolADistance = Math.abs(symbolA.indexOf(lowerCaseSearchValue));
        const symbolBDistance = Math.abs(symbolB.indexOf(lowerCaseSearchValue));
        const nameADistance = Math.abs(nameA.indexOf(lowerCaseSearchValue));
        const nameBDistance = Math.abs(nameB.indexOf(lowerCaseSearchValue));

        // Prioritize symbol closeness over name closeness
        if (symbolADistance !== symbolBDistance) {
          return symbolADistance - symbolBDistance;
        }

        if (nameADistance !== nameBDistance) {
          return nameADistance - nameBDistance;
        }
      }

      return b.score - a.score; // Primary sort by score
    });

    const finalTokens = sortedMatchingTokens.concat(nonMatchingTokens);

    return finalTokens.map((token: Token) => (
      <motion.div layout key={token.address}>
        <TokenCardTransaction
          tokenIcon={token.logo}
          tokenName={token.name}
          tokenSymbol={token.symbol}
          tokenAddress={token.address}
          tokenDecimal={token.decimal}
          userAddress={SCW || smartAccountAddress}
          clickedTokenData={(_balance) => addToken(token, _balance)}
          key={token.address}
        />
      </motion.div>
    ));
  };

  useEffect(() => {
    getImportedTokens();
  }, [chainId]);

  useEffect(() => {
    async function fetchTokens() {
      const Tokens: TokensType = await getTokens();

      const tokensWithTempBalance = await Promise.all(
        Tokens[chainId].map(async (token: Token) => {
          const tempBalance = await getBalance(token);

          return { ...token, tempBalance };
        }),
      );

      Tokens[chainId] = tokensWithTempBalance;
      setTokens(Tokens);
    }
    fetchTokens();
  }, [Object.keys(tokens).length, importedTokens.length]);

  useEffect(() => {
    setAllTokens(
      importedTokens.length > 0
        ? [...tokens[chainId], ...importedTokens]
        : tokens[chainId],
    );
  }, [tokens, importedTokens]);

  useEffect(() => {
    renderFilteredTokens();
  }, [allTokens, searchValue]);

  return (
    <>
      <div className="overflow-y-scroll max-h-[315px]">
        {renderFilteredTokens()}
      </div>
    </>
  );
};

export default TokenForAssetSelection;
