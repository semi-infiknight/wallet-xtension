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
    }
  });
} catch (e) {
  console.log("Error in content-script ", {
    e,
    line: 68,
  });
}
