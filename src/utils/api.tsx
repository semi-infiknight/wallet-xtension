/* eslint-disable import/prefer-default-export */
import axios from "axios";
import supportedChains from "../constants/chains";
import tokens from "../constants/tokens";
import { SupportedChainType, Tokens } from "../constants/Types";
import * as config from "../config/env";

export const getChains = async (): Promise<[SupportedChainType]> => {
  const data = await axios.get(`${config.BASE_URL}/chains.json`);

  return data?.data?.supportedChains || supportedChains;
};

export const getTokens = async (): Promise<Tokens> => {
  const data = await axios.get(`${config.BASE_URL}/tokens.json`);

  return data?.data || tokens;
};
