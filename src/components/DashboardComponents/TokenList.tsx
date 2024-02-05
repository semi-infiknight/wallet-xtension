import { useEffect, useState } from "react";
import localforage from "localforage";
import { Plus } from "react-feather";
import TokenCardTransaction from "../TokenCardTransaction";
import Tokens from "../../constants/tokens";
import {
  generateSHA256Hash,
  getItemFromStorage,
  log,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import ImportToken from "../Modals/ImportToken";
import { Token, TokenListType } from "../../constants/Types";

const TokenList = ({ isImportTokenDrawerAvaliable }: TokenListType) => {
  const [tokens, setTokens] = useState<Token[] | null>(null);
  const [tokenListFromIndexedDB, setTokenListFromIndexedDB] = useState<Token[]>(
    [],
  );
  const [isImportTokenDrawerOpen, setIsImportTokenDrawerOpen] =
    useState<boolean>(false);
  const chain = getItemFromStorage("network");
  const chainId = chain.toString();

  const { smartAccountAddress } = useConfig();
  const SCW = getItemFromStorage("smartAccount");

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
    const tokenList = Tokens[chainId];

    setTokens(tokenList);

    async function fetchData() {
      const retrievedData: Token[] = await getTokenDataForKey(chainId);

      setTokenListFromIndexedDB(retrievedData);
    }

    if (!tokenListFromIndexedDB.length) fetchData();
  }, [chainId]);

  return (
    <>
      <div className="max-h-[250px] overflow-y-scroll">
        {tokens &&
          tokens.map((token: Token) => (
            <>
              <TokenCardTransaction
                tokenIcon={token.logo}
                tokenName={token.name}
                tokenSymbol={token.symbol}
                tokenAddress={token.address}
                tokenDecimal={token.decimal}
                userAddress={SCW || smartAccountAddress}
                clickedTokenData={() => null}
              />
            </>
          ))}
        {tokenListFromIndexedDB &&
          tokenListFromIndexedDB.map((token: Token) => (
            <>
              <TokenCardTransaction
                tokenIcon={token.logo}
                tokenName={token.name}
                tokenSymbol={token.symbol}
                tokenAddress={token.address}
                tokenDecimal={token.decimal}
                userAddress={SCW || smartAccountAddress}
                clickedTokenData={() => null}
              />
            </>
          ))}
        {isImportTokenDrawerAvaliable === true ? (
          <>
            <div className="flex flex-col gap-2 my-5 pb-5">
              <button
                onClick={() => openImportTokenModal()}
                className="flex gap-1 justify-center items-center"
              >
                <Plus />
                <p className=" text-[17px] font-semibold">Import Tokens</p>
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
