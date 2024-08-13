import { Web3Wallet } from "@walletconnect/web3wallet";
import { Core } from "@walletconnect/core";

import Manifest from "../../manifest/manifest.json";
import ManifestProd from "../../manifest/manifest.prod.json";

import { WALLETCONNECT_PROJECT_ID } from "../../config/env";

export default function initiateWC(setWcInstance: any) {
  return async () => {
    const core = new Core({ projectId: WALLETCONNECT_PROJECT_ID });

    const wcInstance = await Web3Wallet.init({
      core,
      metadata: {
        name: ManifestProd.action.default_title,
        description: Manifest.description,
        url: Manifest.description,
        icons: [ManifestProd.action.default_icon],
      },
    });

    setWcInstance(wcInstance);
  };
}
