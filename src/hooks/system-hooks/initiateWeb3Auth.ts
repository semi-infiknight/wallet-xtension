import { Web3AuthMPCCoreKit } from "@web3auth/mpc-core-kit";
import { tssLib } from "@toruslabs/tss-dkls-lib";

import { WEB3AUTH_CLIENT_ID } from "../../config/env";

export default function initiateWeb3Auth() {
  return async () => {
    const opts = {
      web3AuthClientId: WEB3AUTH_CLIENT_ID,
      tssLib,
      storage: window.localStorage,
    };

    const coreKitInstance = new Web3AuthMPCCoreKit(opts);

    await coreKitInstance.init();
  };
}
