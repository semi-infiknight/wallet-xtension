import { useEffect, useState } from "react";
import localforage from "localforage";
import { Plus } from "react-feather";
import { useRecoilState } from "recoil";
import TokenCardTransaction from "../TokenCardTransaction";
import {
  generateSHA256Hash,
  getItemFromStorage,
  log,
} from "../../utils/helper";
import { getTokens } from "../../utils/api";
import { useConfig } from "../../context/ConfigProvider";
import ImportToken from "../Modals/ImportToken";
import {
  Token,
  TokenListType,
  Tokens as TokensType,
} from "../../constants/Types";
import { tokensState } from "../../state/TokensState";
import { STORAGE_KEYS } from "../../constants/Enums";

const TokenList = ({ isImportTokenDrawerAvailable }: TokenListType) => {
  const [tokens, setTokens] = useRecoilState(tokensState);
  const [tokenListFromIndexedDB, setTokenListFromIndexedDB] = useState<Token[]>(
    [],
  );
  const [isImportTokenDrawerOpen, setIsImportTokenDrawerOpen] =
    useState<boolean>(false);
  const chain = getItemFromStorage(STORAGE_KEYS.NETWORK);
  const chainId = chain?.toString();

  const { smartAccountAddress } = useConfig();
  const SCW = getItemFromStorage(STORAGE_KEYS.SMART_ACCOUNT);

  const openImportTokenModal = () => {
    setIsImportTokenDrawerOpen(true);
  };
  const closeImportTokenDrawer = () => {
    setIsImportTokenDrawerOpen(false);
  };

  const getTokenDataForKey = async (key: string): Promise<Token[] | []> => {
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
  }, [chainId]);

  useEffect(() => {
    async function fetchTokens() {
      const Tokens: TokensType = await getTokens();

      setTokens(Tokens);
    }
    fetchTokens();
  }, [Object.keys(tokens).length]);

  return (
    <>
      <div className="max-h-[250px] overflow-y-scroll">
        {tokens[chainId] &&
          tokens[chainId]?.map((token: Token, index: number) => (
            <TokenCardTransaction
              tokenIcon={token.logo}
              tokenName={token.name}
              tokenSymbol={token.symbol}
              tokenAddress={token.address}
              tokenDecimal={token.decimal}
              userAddress={SCW || smartAccountAddress}
              clickedTokenData={() => null}
              key={index}
            />
          ))}
        {tokenListFromIndexedDB &&
          tokenListFromIndexedDB.map((token: Token, index: number) => (
            <TokenCardTransaction
              tokenIcon={token.logo}
              tokenName={token.name}
              tokenSymbol={token.symbol}
              tokenAddress={token.address}
              tokenDecimal={token.decimal}
              userAddress={SCW || smartAccountAddress}
              clickedTokenData={() => null}
              key={index}
            />
          ))}
        {isImportTokenDrawerAvailable === true ? (
          <>
            <div className="flex flex-col gap-2 my-5 mb-10 pb-6">
              <button
                onClick={() => openImportTokenModal()}
                className="flex gap-1 justify-center items-center"
              >
                <Plus />
                <p className=" text-sm font-semibold">Import Tokens</p>
              </button>
            </div>
          </>
        ) : (
          <></>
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
