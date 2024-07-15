import { useEffect, useState } from "react";
import localforage from "localforage";
import { Plus } from "react-feather";
import { useRecoilState } from "recoil";
import { motion } from "framer-motion";
import TokenCardTransaction from "../TokenCardTransaction";
import {
  getItemFromStorage,
  log,
  checkIsNativeToken,
  getCoinBalance,
  getTokenBalance,
} from "../../utils/helper";
import { getTokens } from "../../utils/api";
import ImportToken from "../Modals/ImportToken";
import {
  Token,
  TokenListType,
  Tokens as TokensType,
} from "../../constants/Types";
import { tokensState } from "../../state/TokensState";
import { STORAGE_KEYS } from "../../constants/Enums";
import useWallet from "../../lib/store/hooks/useWallet";

const TokenList = ({ isImportTokenDrawerAvailable }: TokenListType) => {
  const [tokens, setTokens] = useRecoilState(tokensState);
  const [importedTokens, setImportedTokens] = useState<Token[]>([]);
  const [allTokens, setAllTokens] = useState<Token[]>([]);
  const [isImportTokenDrawerOpen, setIsImportTokenDrawerOpen] =
    useState<boolean>(false);
  const chain = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const chainId = chain?.toString();

  const { smartAccountAddress, getProvider } = useWallet();
  const provider = getProvider();
  const smartAccountAddressInStorage = getItemFromStorage(
    STORAGE_KEYS.SMART_ACCOUNT,
  );
  const userAddress = smartAccountAddressInStorage || smartAccountAddress;

  const openImportTokenModal = () => {
    setIsImportTokenDrawerOpen(true);
  };
  const closeImportTokenDrawer = () => {
    setIsImportTokenDrawerOpen(false);
  };

  const getBalance = async (token: any) => {
    if (provider && token.address) {
      if (checkIsNativeToken(token.address)) {
        return getCoinBalance(userAddress, provider);
      }

      return getTokenBalance(token.address, provider, userAddress);
    }

    return null;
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

  const renderSortedTokensByBalance = () => {
    const sortedTokensByBalance = [...allTokens].sort((a: Token, b: Token) => {
      const balanceA = a.tempBalance ?? 0;
      const balanceB = b.tempBalance ?? 0;

      return balanceB - balanceA;
    });

    return sortedTokensByBalance.map((token: Token, index) => (
      <motion.div
        layout
        key={token.address}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <TokenCardTransaction
          tokenIcon={token.logo}
          tokenName={token.name}
          tokenSymbol={token.symbol}
          tokenAddress={token.address}
          tokenDecimal={token.decimal}
          userAddress={smartAccountAddressInStorage || smartAccountAddress}
          clickedTokenData={() => null}
          key={`default-${index}`}
          tempBalance={token.tempBalance || 0}
        />
      </motion.div>
    ));
  };

  useEffect(() => {
    getImportedTokens();
  }, [chainId, provider]);

  const fetchTokens = async () => {
    const Tokens: TokensType = await getTokens();
    const tokensWithTempBalance = await Promise.all(
      Tokens[chainId].map(async (token: Token) => {
        const tempBalance = await getBalance(token);

        return { ...token, tempBalance };
      }),
    );

    Tokens[chainId] = tokensWithTempBalance;
    setTokens(Tokens);
  };

  useEffect(() => {
    if (chainId) {
      fetchTokens();
    } else {
      log("chainId not found");
    }
  }, [Object.keys(tokens).length, chainId]);

  useEffect(() => {
    setAllTokens(
      tokens[chainId] ? tokens[chainId].concat(importedTokens) : importedTokens,
    );
  }, [tokens, importedTokens]);

  useEffect(() => {
    renderSortedTokensByBalance();
  }, [allTokens]);

  return (
    <>
      <div className="max-h-[1000px] pb-9 select-none">
        {renderSortedTokensByBalance()}
        {isImportTokenDrawerAvailable && (
          <div className="flex flex-col gap-2 my-5 mb-10 pb-6">
            <button
              onClick={openImportTokenModal}
              className="flex gap-1 justify-center items-center"
            >
              <Plus />
              <p className=" text-sm font-semibold">Import Tokens</p>
            </button>
          </div>
        )}
      </div>

      <ImportToken
        isOpen={isImportTokenDrawerOpen}
        onClose={closeImportTokenDrawer}
      />
    </>
  );
};

export default TokenList;
