import { atom } from "recoil";
import { recoilPersist } from "recoil-persist";
import { Tokens } from "../constants/Types";

const { persistAtom } = recoilPersist();

// eslint-disable-next-line import/prefer-default-export
export const tokensState = atom<Tokens>({
  key: "tokensState",
  default: [],
  effects_UNSTABLE: [persistAtom],
});
