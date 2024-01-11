import { useEffect, useState } from "react";
import localforage from "localforage";
import { useRecoilState } from "recoil";
import TokenCardTransaction from "../../../TokenCardTransaction";
import Tokens from "../../../../constants/tokens";
import { useConfig } from "../../../../context/ConfigProvider";
import {
  generateSHA256Hash,
  getItemFromStorage,
  log,
} from "../../../../utils/helper";
import { transferState } from "../../../../state/TransferState";

type Token = [
  name: string,
  symbol: string,
  address: string,
  decimals: number | string,
  logoUri: string,
  balance: number | undefined,
];

type tokenDataT = {
  tokenAddress: string;
  tokenSymbol: string;
  tokenName: string;
  tokenLogoUrl: string;
  tokenDecimal: number;
};

type params = {
  uid: string;
  onClose: () => any;
};

const TokenForAssetSelection = ({ uid, onClose }: params) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [transferData, setTransferData] = useRecoilState(transferState);

  const { chainId, smartAccountAddress } = useConfig();
  const SCW = getItemFromStorage("smartAccount");

  const [tokenListFromIndexedDB, setTokenListFromIndexedDB] = useState<any>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedTokenIndex, setSelectedTokenIndex] = useState<number>(); // can also use token id for this
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [tokenIsSelected, setTokenIsSelected] = useState<boolean>(false);

  const addToken = ([
    _tokenName,
    _tokenSymbol,
    _tokenAddress,
    _tokenDecimal,
    _tokenLogoUri,
    _tokenBalance,
  ]: Token) => {
    const tokenName = _tokenName;
    const tokenSymbol = _tokenSymbol;
    const tokenAddress = _tokenAddress;
    const tokenDecimal = _tokenDecimal;
    const tokenLogo = _tokenLogoUri;
    const tokenBalance = _tokenBalance;

    setTransferData((prevData) =>
      prevData.map((transferDetails) =>
        transferDetails.uid === uid
          ? {
              ...transferDetails,
              assetType: "token",
              tokenName,
              tokenSymbol,
              tokenAddress,
              tokenDecimal,
              tokenLogo,
              tokenBalance,
            }
          : transferDetails,
      ),
    );
    log("transfer data added sucessfully", transferData, "success");
    setTokenIsSelected(false);
    onClose();
  };

  const getTokenDataForKey = async (key: string) => {
    try {
      const data = await localforage.getItem(
        generateSHA256Hash(key.toString()),
      );

      setTokenListFromIndexedDB(data);
      return data || [];
    } catch (error) {
      log("Error getting token data:", error, "error");
      return [];
    }
  };

  useEffect(() => {
    async function fetchData() {
      const retrievedData = await getTokenDataForKey(chainId); // put chainID

      setTokenListFromIndexedDB(retrievedData);
    }
    if (!tokenListFromIndexedDB.length) fetchData();
  }, [chainId]);

  return (
    <>
      <div className="overflow-y-scroll  max-h-[315px]">
        {Tokens[chainId].map((token, index) => (
          <>
            <TokenCardTransaction
              tokenIcon={token.logoUri}
              tokenName={token.name}
              tokenSymbol={token.symbol}
              tokenAddress={token.address}
              tokenDecimal={token?.decimals}
              userAddress={SCW || smartAccountAddress}
              isSelected={selectedTokenIndex === index}
              index={index}
              clickedTokenData={addToken}
            />
          </>
        ))}
        {tokenListFromIndexedDB &&
          tokenListFromIndexedDB.map((tokens: tokenDataT, index: any) => (
            <>
              <TokenCardTransaction
                tokenIcon={tokens.tokenLogoUrl}
                tokenName={tokens.tokenName}
                tokenSymbol={tokens.tokenSymbol}
                tokenAddress={tokens.tokenAddress}
                tokenDecimal={tokens?.tokenDecimal}
                userAddress={SCW || smartAccountAddress}
                isSelected={selectedTokenIndex === index}
                index={index}
                clickedTokenData={addToken}
              />
            </>
          ))}
      </div>
    </>
  );
};

export default TokenForAssetSelection;
