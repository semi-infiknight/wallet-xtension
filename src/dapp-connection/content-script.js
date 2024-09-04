/* eslint-disable security-node/detect-crlf */
/* eslint-disable no-prototype-builtins */
/* eslint-disable no-undef */
/* eslint-disable no-console */

// window.addEventListener('load', function(){
//     function injectScript(file_path, tag) {
//         var node = document.getElementsByTagName(tag)[0];
//         var script = document.createElement('script');
//         script.setAttribute('type', 'text/javascript');
//         script.setAttribute('src', file_path);
//         node.appendChild(script);
//     }
//     injectScript(chrome.runtime.getURL('./eth-provider.js'), 'body');
// })
import "./css/blinks.css";
import {
  ActionAdapter,
  BlockchainIds,
  setupTwitterObserver,
} from "@dialectlabs/blinks";

// Debugging log to ensure the content script is running
console.log("Content script loaded and running.");

function handleMessage(response, error, after, uniqid) {
  // const _emitEvent = that.emit_event;

  return (resp) => {
    response({ ...resp.detail.payload });
    after();
  };
}

// simple ActionAdapter with metadata
const blinkUnfurlingAdapter = {
  metadata: {
    supportedBlockchainIds: [BlockchainIds.ETHEREUM_MAINNET],
  },
  connect: async (e) => {
    console.log(
      "connect method called, but no wallet connection is required.",
      e,
    );

    const currentId = Number(new Date());

    if (
      chrome &&
      chrome.runtime &&
      chrome.runtime.hasOwnProperty("sendMessage")
    ) {
      chrome.runtime.sendMessage({
        type: "FROM_CS_BLINK",
        payload: e.action._data,
        id: currentId,
      });
    }

    return new Promise((res, rej) => {
      const fn = handleMessage(
        (resp) => {
          res(resp);
        },
        (err) => {
          if (err.hasOwnProperty("locked")) {
            rej();
            // _emitEvent(that, {
            //   message: "WalletX is locked. Please unlock it to use it.",
            //   code: err?.error?.code,
            // });
            // _emitEvent('disconnect', { message: 'WalletX is locked. Please unlock it to use it.', code: err?.error?.code });
            return false;
          }

          // eslint-disable-next-line prefer-promise-reject-errors
          rej({
            message: err?.error?.message,
            code: err?.error?.code,
            data: err?.error?.data,
          });
          return true;
        },
        () => {
          window.removeEventListener("message", fn);
        },
        currentId,
      );

      // window.addEventListener("message", fn);
      window.addEventListener("WALLETX:BLINK:RESPONSE", fn);
    });
  },
  signTransaction: async () => {
    console.log(
      "signTransaction method called, but no transaction signing is required.",
    );
    return { error: "No transaction signing required" };
  },
  confirmTransaction: async () => {
    console.log(
      "confirmTransaction method called, but no transaction confirmation is required.",
    );
  },
};

try {
  setupTwitterObserver(blinkUnfurlingAdapter);
  console.log("Twitter observer set up successfully.");
} catch (error) {
  console.error("Error setting up Twitter observer:", error);
}

try {
  // comunication thread - page <> backgruond

  window.addEventListener(
    "WALLETX:REQUEST",
    (ev) => {
      if (ev.detail.type === "FROM_PAGE") {
        if (
          chrome &&
          chrome.runtime &&
          chrome.runtime.hasOwnProperty("sendMessage")
        ) {
          chrome.runtime.sendMessage({
            type: "FROM_CS",
            payload: ev.detail.payload,
            id: ev.detail.id,
          });
        }
      }
    },
    false,
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === "FROM_BG") {
      const payload =
        typeof request.payload === "string" && request.payload.indexOf(":") > -1
          ? JSON.parse(request.payload)
          : request.payload;

      const auth = payload.hasOwnProperty("authoritative")
        ? { authoritative: true }
        : {};

      window.dispatchEvent(
        new CustomEvent("WALLETX:RESPONSE", {
          detail: {
            source: "WALLETX",
            ...auth,
            type: "FROM_CS",
            payload,
            event: request?.event,
            id: request.id,
          },
        }),
      );
    } else if (request.type === "FROM_BG_BLINK") {
      const payload =
        typeof request.payload === "string" && request.payload.indexOf(":") > -1
          ? JSON.parse(request.payload)
          : request.payload;

      const auth = payload.hasOwnProperty("authoritative")
        ? { authoritative: true }
        : {};

      window.dispatchEvent(
        new CustomEvent("WALLETX:BLINK:RESPONSE", {
          detail: {
            source: "WALLETX",
            ...auth,
            type: "FROM_CS",
            payload,
            event: request?.event,
            id: request.id,
          },
        }),
      );
    }
  });
} catch (e) {
  console.log("Error in content-script ", {
    e,
    line: 68,
  });
}
