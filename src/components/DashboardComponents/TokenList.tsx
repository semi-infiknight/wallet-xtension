import { useEffect, useState } from "react";
import localforage from "localforage";
import { Plus } from "react-feather";
import { useRecoilState } from "recoil";
import TokenCardTransaction from "../TokenCardTransaction";
import { getItemFromStorage, log } from "../../utils/helper";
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
  const [importedTokens, setImportedTokens] = useState<Token[]>([]);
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

  const getImportedTokens = async () => {
    try {
      const importedTokenData: any[] =
        (await localforage.getItem("importedTokenData")) || [];
      const chainTokens = importedTokenData.flatMap((entry) =>
        entry[chainId] ? entry[chainId] : [],
      );

      setImportedTokens(chainTokens);
    } catch (error) {
      log("Error getting imported token data:", error, "error");
    }
  };

  useEffect(() => {
    getImportedTokens();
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
              key={`default-${index}`}
            />
          ))}
        {importedTokens.map((token: Token, index: number) => (
          <TokenCardTransaction
            tokenIcon={token.logo}
            tokenName={token.name}
            tokenSymbol={token.symbol}
            tokenAddress={token.address}
            tokenDecimal={token.decimal}
            userAddress={SCW || smartAccountAddress}
            clickedTokenData={() => null}
            key={`imported-${index}`}
          />
        ))}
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
