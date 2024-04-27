/* eslint-disable import/prefer-default-export */
import axios from "axios";
import supportedChains from "../constants/chains";
import tokens from "../constants/tokens";
import { SupportedChainType, Tokens } from "../constants/Types";

export const getChains = async (): Promise<[SupportedChainType]> => {
  const data = await axios.get("https://getwalletx.com/chains.json");

  return data?.data?.supportedChains || supportedChains;
};

export const getTokens = async (): Promise<Tokens> => {
  const data = await axios.get("https://getwalletx.com/tokens.json");

  return data?.data || tokens;
};
