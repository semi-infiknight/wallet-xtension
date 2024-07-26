/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-undef */
import Web3Provider from "./js/Web3Provider/Web3Provider";
import dappConnection from "../manifest/connection/connection.json";

// type EIP6963ProviderInfo = {
//   name: string,
//   rdns: string,
//   icon: string,
//   uuid: string,
// };

// interface EIP6963ProviderDetail {
//   info: EIP6963ProviderInfo;
//   provider: EIP1193Provider;
// }

// if (window.ethereum) {
//     log(Number(new Date()), 'Please uninstall other wallets in order to use WalletX.');
// } else {
(function () {
  const provider = new Web3Provider();
  // const provider: EIP1193Provider = Web3Provider;

  // OPEN ETH IN QA
  // window.ethereum = provider;
  window.walletx = provider;
  function announceProvider() {
    const info = dappConnection.connection;
    // const info: EIP6963ProviderInfo = connection;

    const details = {
      info,
      provider,
    };

    window.dispatchEvent(
      new CustomEvent("eip6963:announceProvider:walletx", {
        detail: Object.freeze({ info, provider }),
      }),
    );
  }
  window.addEventListener("eip6963:requestProvider:walletx", (event) => {
    announceProvider();
  });
  announceProvider();
})();
