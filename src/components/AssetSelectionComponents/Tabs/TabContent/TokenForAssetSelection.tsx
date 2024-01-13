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
import { Token, TransferStateType } from "../../../../constants/Types";
import { ASSET_TYPE } from "../../../../constants/Enums";

type TokenDataT = {
  tokenAddress: string;
  tokenSymbol: string;
  tokenName: string;
  tokenLogoUrl: string;
  tokenDecimal: number;
};

type Params = {
  uid: string;
  onClose: () => any;
};

const TokenForAssetSelection = ({ uid, onClose }: Params) => {
  const [transferData, setTransferData] = useRecoilState(transferState);
  const { chainId, smartAccountAddress } = useConfig();
  const SCW = getItemFromStorage("smartAccount");
  const [tokenListFromIndexedDB, setTokenListFromIndexedDB] = useState<
    TokenDataT[]
  >([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedTokenIndex, setSelectedTokenIndex] = useState<number>();

  const addToken = (token: Token, _balance: any) => {
    log("This is add token function ", token, "error");
    const newTransferData = transferData.map(
      (transferDetail: TransferStateType) => {
        let data: any = { ...transferDetail };

        delete data.nft;

        if (transferDetail.uid === uid) {
          data = {
            ...data,
            assetType: ASSET_TYPE.TOKEN,
            token: {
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

        return data;
      },
    );

    setTransferData(newTransferData);
    log("transfer data added successfully", newTransferData, "success");
    onClose();
  };

  const getTokenDataForKey = async (key: string) => {
    try {
      const data: any = await localforage.getItem(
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
      const retrievedData = await getTokenDataForKey(chainId);

      setTokenListFromIndexedDB(retrievedData);
    }
    if (!tokenListFromIndexedDB.length) fetchData();
  }, [chainId, tokenListFromIndexedDB.length]);

  return (
    <>
      <div className="overflow-y-scroll max-h-[315px]">
        {Tokens[chainId].map((token: Token, index) => (
          <TokenCardTransaction
            key={token.address} // Always use unique keys for list items
            tokenIcon={token.logo}
            tokenName={token.name}
            tokenSymbol={token.symbol}
            tokenAddress={token.address}
            tokenDecimal={token.decimal}
            userAddress={SCW || smartAccountAddress}
            isSelected={selectedTokenIndex === index}
            clickedTokenData={(_balance) => addToken(token, _balance)}
          />
        ))}
        {tokenListFromIndexedDB.map((token: any, index) => (
          <TokenCardTransaction
            key={token.tokenAddress}
            tokenIcon={token.tokenLogoUrl}
            tokenName={token.tokenName}
            tokenSymbol={token.tokenSymbol}
            tokenAddress={token.tokenAddress}
            tokenDecimal={token.tokenDecimal}
            userAddress={SCW || smartAccountAddress}
            isSelected={selectedTokenIndex === index}
            clickedTokenData={(_balance) => addToken(token, _balance)}
          />
        ))}
      </div>
    </>
  );
};

export default TokenForAssetSelection;
