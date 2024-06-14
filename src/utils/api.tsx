/* eslint-disable import/prefer-default-export */
import axios from "axios";
import supportedChains from "../constants/chains";
import tokens from "../constants/tokens";
import {
  AdvertiserDetails,
  SupportedChainType,
  Tokens,
  CompletedTxnAPIType,
} from "../constants/Types";
import * as config from "../config/env";

export const getChains = async (): Promise<[SupportedChainType]> => {
  const data = await axios.get(`${config.BASE_URL}/chains.json`);

  return data?.data?.supportedChains || supportedChains;
};

export const getTokens = async (): Promise<Tokens> => {
  const data = await axios.get(`${config.BASE_URL}/tokens.json`);

  return data?.data || tokens;
};

export const getAdvertiserDetails = async (): Promise<AdvertiserDetails> => {
  const data = await axios.get(
    `${config.BASE_API_URL}/advertiser/xtension-ad`,
    { headers: { extension: config.BASE_API_XTENSION_HEADER } },
  );

  return data?.data;
};

export const saveCompletedTxn = async ({
  data,
  address,
}: {
  data: CompletedTxnAPIType;
  address: string;
}): Promise<void> => {
  await axios.post(
    `${config.BASE_API_URL}/user/save-tx-data`,
    {
      ...data,
    },
    { headers: { address } },
  );
};
