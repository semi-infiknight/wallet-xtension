/* eslint-disable no-prototype-builtins */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-undef */

import Web3 from "web3";
import { log } from "./js/helpers";

function findTab(tab) {
  return tab.url === "js/index.html#opened";
}

function updateBlockDetails(data) {
  const blockDetails = data;

  blockDetails.baseFeePerGas = `${parseInt(data.baseFeePerGas, 10)}`;
  blockDetails.difficulty = `${parseInt(data.difficulty, 10)}`;
  blockDetails.gasLimit = `${parseInt(data.gasLimit, 10)}`;
  blockDetails.gasUsed = `${parseInt(data.gasUsed, 10)}`;
  blockDetails.nonce = `${parseInt(data.nonce, 10)}`;
  blockDetails.number = `${parseInt(data.number, 10)}`;
  blockDetails.size = `${parseInt(data.size, 10)}`;
  blockDetails.timestamp = `${parseInt(data.timestamp, 10)}`;
  blockDetails.totalDifficulty = `${parseInt(data.totalDifficulty, 10)}`;

  return blockDetails;
}

// fake localStorage, using chrome storage
const localStorage = {
  getItem(key) {
    return new Promise((res, rej) => {
      chrome.storage.local.get([key], (resp) => {
        res(resp);
      });
    });
  },
  setItem(key, val) {
    const obj = {};

    obj[key] = val;
    return new Promise((res, rej) => {
      chrome.storage.local.set(obj, (resp) => {
        res(resp);
      });
    });
  },
  removeItem(key) {
    const obj = {};

    obj[key] = null;
    return new Promise((res, rej) => {
      chrome.storage.local.set(obj, (resp) => {
        res(resp);
      });
    });
  },
};

const State = {
  // isFirstTime: true,
  lockTimer: false,
  shouldLock: false,
  popup_visible: false,
  chainId: "0x1",
  addresses: [],
  balance: false,
  isAuthorizing: false,
  authorized_domains: [],
  requests: [],
  requestTypes: {},
  lastLocked: localStorage.getItem("lastLocked") || false,
  markLastLocked() {
    State.lastLocked = new Date().getTime();
    localStorage.setItem("lastLocked", State.lastLocked);
  },
  removeLastLocked() {
    State.lastLocked = false;
    localStorage.removeItem("lastLocked");
  },
};

let win;
let contentTabId = false;
let web3 = false;

function hidePopup() {
  chrome.windows.getCurrent((currentWindow) => {
    if (currentWindow.type === "popup") {
      chrome.windows.remove(currentWindow.id, () => {
        log("In background:hidePopup() - removed popup window", { line: 90 });
      });
    }
  });
}

function lockExt() {
  log("In background:lockExt()", { line: 95 });
  if (!State.popup_visible) {
    State.shouldLock = true;
  }
}

function checkAuthorized(origin) {
  return State.authorized_domains.indexOf(origin) !== -1;
}

function rebuildNode(payload) {
  log("In background:rebuildNode()", { payload, line: 106 });

  localStorage.setItem("nodeUri", payload.nodeUri);
  State.balance = payload.balance;
  State.addresses = payload.addresses || [];
  web3 = new Web3(new Web3.providers.HttpProvider(payload.nodeUri));

  web3.eth.getChainId().then((chainId) => {
    State.chainId = `0x${Number(chainId).toString(16)}`;
  });

  log("In background:rebuildNode() end:", { payload, web3, line: 117 });
}

function sendMessage(p, id, extra = {}) {
  log("In background:sendMessage()", { p, id, extra, line: 121 });

  chrome.tabs.sendMessage(contentTabId, {
    type: "FROM_BG",
    payload: p,
    event: extra,
    id,
  });
}

async function getWeb3() {
  const nodeUriObj = await localStorage.getItem("nodeUri");
  let nodeUri;

  if (typeof nodeUriObj === "object") {
    nodeUri = nodeUriObj.nodeUri || State.nodeUri || `https://polygon-rpc.com`;
  } else {
    nodeUri = nodeUriObj || State.nodeUri || `https://polygon-rpc.com`;
  }

  log("In background:getWeb3()", {
    nodeUri: State.nodeUri,
    nodeUriObj,
    web3,
    line: 144,
  });

  if (!web3) {
    web3 = new Web3(new Web3.providers.HttpProvider(nodeUri));
  }

  return web3;
}

async function respond(ev) {
  log("In background:respond()", {
    ev,
    line: 159,
  });
  const w3 = await getWeb3();
  let resp;
  let idx;
  let hasParams;
  let addressIdx;
  // removeEventType( ev.payload.method );

  switch (ev.payload.method) {
    case "disconnect":
      idx = State.authorized_domains.indexOf(ev.sender.origin);
      hasParams = ev.payload.params.length;

      if (hasParams) {
        addressIdx = State.addresses.indexOf(ev.payload.params[0]);
      }

      if (idx >= 0) {
        State.authorized_domains[idx] =
          State.authorized_domains[State.authorized_domains.length - 1];
        State.authorized_domains.pop();
      }

      if (addressIdx >= 0) {
        State.addresses[addressIdx] =
          State.addresses[State.addresses.length - 1];
        State.addresses.pop();
      } else {
        State.addresses = [];
      }

      sendMessage(
        { method: "disconnect", data: State.addresses, authoritative: true },
        ev.id,
        {
          event: { event: "disconnect", data: State.addresses },
        },
      );
      break;

    case "eth_accounts":
      sendMessage(State.addresses, ev.id, {
        event: { event: "accountsChanged", data: State.addresses },
      });
      break;

    case "eth_chainId":
      sendMessage(State.chainId, ev.id, {
        event: { event: "chainChanged", data: State.chainId },
      });
      break;

    case "net_version":
      sendMessage(State.chainId, ev.id, {
        event: { event: "chainChanged", data: State.chainId },
      });
      break;

    case "eth_requestAccounts":
      sendMessage(
        State.addresses,
        ev.id /* { event: { event: 'accountsChanged', data: State.addresses } } */,
      );
      break;

    case "eth_getBalance":
      sendMessage(
        State.balance,
        ev.id /* { event: { event: 'accountsChanged', data: State.addresses } } */,
      );
      break;

    case "wallet_switchEthereumChain":
      sendMessage(
        State.chainId,
        ev.id /* { event: { event: 'accountsChanged', data: State.addresses } } */,
      );
      break;

    case "eth_blockNumber":
      sendMessage(
        State.blockNumber,
        ev.id /* { event: { event: 'accountsChanged', data: State.addresses } } */,
      );
      break;

    case "eth_call":
      resp = await w3.eth.call(ev.payload.params[0]);

      log("In background:respond():case:eth_call", {
        ev,
        resp,
        line: 241,
      });

      sendMessage(resp, ev.id);
      break;

    case "eth_estimateGas":
      try {
        const respEstimate = await w3.eth.estimateGas(ev.payload?.params[0]);

        log("In background:respond():case:eth_call", {
          ev,
          respEstimate,
          line: 254,
        });

        sendMessage(parseInt(respEstimate, 10), ev.id);
      } catch (e) {
        sendMessage({ error: { code: 4001, message: e.message } }, ev.id);
      }
      break;

    case "eth_getTransactionByHash":
      try {
        const trans = await w3.eth.getTransaction(ev.payload?.params[0]);

        sendMessage(trans, ev.id);
      } catch (e) {
        sendMessage({ error: { code: 4001, message: e.message } }, ev.id);
      }

      break;

    case "eth_getTransactionReceipt":
      try {
        let transReceipt = await w3.eth.getTransactionReceipt(
          ev.payload?.params[0],
        );

        if (
          transReceipt.status === true ||
          transReceipt.status === "1" ||
          transReceipt.status === 1 ||
          (typeof transReceipt.status === "bigint" &&
            Number(transReceipt.status) === 1)
        ) {
          transReceipt.status = true;
        } else {
          transReceipt.status = false;
        }

        transReceipt = JSON.stringify(
          transReceipt,
          (key, value) =>
            typeof value === "bigint" ? value.toString() : value, // return everything else unchanged
        );

        log("background:respond():case:eth_getTransactionReceipt", {
          transReceipt,
          ev,
          line: 310,
        });
        // sendMessage(transReceipt, ev.id);
        sendMessage(transReceipt, ev.id, {
          event: { event: "eth_getTransactionReceipt", data: transReceipt },
        });
      } catch (e) {
        log(
          "Error in background:respond():case:eth_getTransactionReceipt",
          {
            e,
            line: 314,
          },
          "error",
        );
        sendMessage({ error: { code: 4001, message: e.message } }, ev.id);
      }
      break;

    case "eth_getBlockByNumber":
      resp = await w3.eth.getBlock(ev.payload.params[0], ev.payload.params[1]);
      resp = updateBlockDetails(resp);

      log("In background:respond():case:eth_getBlockByNumber", {
        ev,
        resp,
        line: 331,
      });
      resp = JSON.stringify(
        resp,
        (key, value) => (typeof value === "bigint" ? value.toString() : value), // return everything else unchanged
      );

      sendMessage(resp, ev.id);
      break;

    case "eth_gasPrice":
      resp = await w3.eth.getGasPrice();
      log("In background:respond():case:eth_gasPrice", {
        ev,
        resp,
        line: 331,
      });
      sendMessage(resp, ev.id);
      break;

    default:
      log("In background:respond():case:default", {
        ev,
        line: 356,
      });
  }
}

function handleMessage(ev, sender) {
  log("In background:handleMessage()", {
    requestTypes: State.requestTypes,
    ev,
    sender,
    line: 362,
  });

  // if already existing ... ignore
  // if( State.requestTypes.hasOwnProperty( ev.payload.method ) ){
  //     return;
  // }

  if (ev.type === "FROM_CS_BLINK") {
    chrome.windows.create(
      {
        url: `js/index.html#opened`,
        type: "popup",
        width: 360,
        height: 628,
        left: 50,
        top: 50,
        // left: window.screen.availWidth - 360,
        // top: window.screen.availHeight - 628,
      },
      // { url: "js/index.html#opened", type: "popup", state: "maximized" },
      async (w) => {
        console.log("SADFASFASAS , ", ev);
        win = await chrome.windows.getCurrent();

        setTimeout(() => {
          chrome.runtime.sendMessage({
            type: "FROM_BG_BLINK",
            payload: ev.payload,
            from: { title: sender?.tab?.title, origin: sender?.origin },
            id: ev.id,
          });
        }, 5000);
      },
    );

    return;
  }

  if (!checkAuthorized(sender.origin)) {
    log("In background:handleMessage():if{}", {
      isNotAuthorized: !checkAuthorized(sender.origin),
      sender,
      ev,
      line: 374,
    });
    State.addresses = [];
  }

  if (
    ev.payload.method === "disconnect" ||
    ev.payload.method === "eth_getTransactionReceipt"
  ) {
    respond({ ...ev, sender });
  } else if (
    checkAuthorized(sender.origin) &&
    ev.payload.method !== "eth_sendTransaction" &&
    ev.payload.method !== "wallet_addEthereumChain" &&
    ev.payload.method !== "eth_sign" &&
    // ev.payload.method !== "eth_signTypedData_v4" && // TODO: uncomment it later
    ev.payload.method !== "personal_sign"
  ) {
    log("In background:handleMessage():else if{}", {
      isAuthorized: checkAuthorized(sender.origin),
      sender,
      ev,
      line: 374,
    });

    respond(ev);
  } else if (
    ev.payload.method === "wallet_switchEthereumChain" &&
    Number(ev.payload?.params[0]) === Number(State.chainId)
  ) {
    log("In background:handleMessage():else if{wallet_switchEthereumChain}", {
      isAuthorized: checkAuthorized(sender.origin),
      sender,
      ev,
      line: 403,
    });

    respond(ev);
  } else {
    log("In background:handleMessage():else{}", {
      ev,
      line: 405,
    });

    // self.chrome.windows.getCurrent().then((curr) => {
    chrome.windows.getCurrent().then((curr) => {
      if (curr.type === "popup") {
        log(
          "In background:handleMessage():else{} - popup already open so not opening any other",
          {
            line: 413,
          },
        );
        return;
      }

      const _w = parseInt(curr.width, 10);
      const lpos = Number(_w - 341);

      // launch confirmation

      if (!State.popup_visible) {
        chrome.windows.create(
          {
            url: `js/index.html#opened`,
            type: "popup",
            width: 360,
            height: 628,
            left: 50,
            top: 50,
            // left: chrome.windows.screen.availWidth - 360,
            // top: chrome.windows.screen.availHeight - 628,
          },
          // { url: "js/index.html#opened", type: "popup", state: "maximized" },
          async (w) => {
            win = await chrome.windows.getCurrent();

            // State.isAuthorizing = true;
            setTimeout(() => {
              chrome.runtime.sendMessage({
                type: "FROM_BG",
                payload: ev.payload,
                from: { title: sender?.tab?.title, origin: sender?.origin },
                id: ev.id,
              });
            }, 1000);
          },
        );
        // "extension_popup", "width=340,height=620,status=no,scrollbars=no,resizable=no");
      }
    });
  }
}

function handleResponse(ev, sender) {
  log("In background:handleResponse()", {
    State,
    ev,
    sender,
    line: 457,
  });

  // START OF STATE UPDATE METHODS

  if (ev.payload.method === "changeAddress")
    if (!ev.payload?.store?.address) {
      // if (!State.addresses || State.addresses?.length === 0) {
      //   State.addresses = [ev.payload.newAddress];
      // } else {
      State.addresses = [];
      State.authorized_domains = [];
      chrome.tabs.sendMessage(contentTabId, {
        type: "FROM_BG",
        payload: {
          method: "disconnect",
          data: State.addresses,
          authoritative: true,
        },
        event: "disconnect",
        id: ev.id,
      });
      // }

      return;
    } else return;

  // END OF STATE UPDATE METHODS

  if (ev.payload.message === "closing") {
    hidePopup();
  }

  if (ev.isInternal) {
    State.chainId = ev.payload.chainId;
    State.addresses = ev.payload.addresses;
    State.nodeUri = ev.payload.nodeUri;

    localStorage.setItem("nodeUri", ev.payload.nodeUri);
    hidePopup();
    if (
      [
        "eth_chainId", // done from METAMASK TEST DAPP
        "net_version", // done from METAMASK TEST DAPP
        "eth_getBlockByNumber", // done from METAMASK TEST DAPP
        "eth_call",
        "eth_blockNumber",
        "eth_estimateGas",
        "eth_getTransactionByHash",
        "eth_getTransactionReceipt",
      ].indexOf(ev.payload.method) !== -1
    ) {
      respond(ev);
    }
  }

  if (ev.method === "lock_ext") {
    State.authorized_domains = [];
  }

  if (ev.payload.method === "disconnect") {
    const idx = State.authorized_domains.indexOf(sender.origin);
    const hasParams = ev.payload.params.length;

    let addressIdx = -1;

    if (hasParams) {
      addressIdx = State.addresses.indexOf(ev.payload.params[0]);
    }

    if (idx >= 0) {
      State.authorized_domains[idx] =
        State.authorized_domains[State.authorized_domains.length - 1];
      State.authorized_domains.pop();
    } else {
      State.authorized_domains = [];
    }

    if (addressIdx >= 0) {
      State.addresses[addressIdx] = State.addresses[State.addresses.length - 1];
      State.addresses.pop();
    } else {
      State.addresses = [];
    }

    chrome.tabs.sendMessage(contentTabId, {
      type: "FROM_BG",
      payload: {
        method: "disconnect",
        data: State.addresses,
        authoritative: true,
      },
      event: "disconnect",
      id: ev.id,
    });
  }

  if (ev.payload.method === "wallet_addEthereumChain") {
    rebuildNode(ev.payload);
    chrome.tabs.sendMessage(contentTabId, {
      type: "FROM_BG",
      payload: { param: ev.payload.chainId, authoritative: true },
      event: "chainAdded",
    });
  }

  if (ev.payload.method === "accountsChanged") {
    log(
      "In background:handleResponse(): ev.payload.method === `accountsChanged`",
      {
        line: 541,
      },
    );

    State.addresses = ev.payload.addresses || [];
    chrome.tabs.sendMessage(contentTabId || 1, {
      type: "FROM_BG",
      payload: { param: State.addresses, authoritative: true },
      event: "accountsChanged",
    });
  }

  if (
    ev.hasOwnProperty("authoritative") &&
    !ev.payload.hasOwnProperty("error")
  ) {
    if (State.authorized_domains.indexOf(ev.payload.origin) === -1) {
      State.authorized_domains.push(ev.payload.origin);
    }

    const sendEvent = null;

    if (ev.payload.chainId) State.chainId = ev.payload.chainId;

    if (ev.payload.addresses) State.addresses = ev.payload.addresses;

    if (ev.payload.balance) State.balance = ev.payload.balance;

    if (ev.payload.block) State.blockNumber = ev.payload.block;

    log(
      `In background:handleResponse(): ev.payload.method === ev.hasOwnProperty("authoritative") && !ev.payload.hasOwnProperty("error")`,
      {
        line: 574,
        state: State,
      },
    );

    chrome.tabs.sendMessage(contentTabId, {
      type: "FROM_BG",
      payload: ev.payload.payload,
      event: sendEvent || ev?.event,
      id: ev.id,
    });

    hidePopup();
  } else {
    if (ev.payload.hasOwnProperty("error")) {
      State.requestTypes = {};
    }

    chrome.tabs.sendMessage(contentTabId, {
      type: "FROM_BG",
      payload: ev.payload,
      event: ev?.event,
      id: ev.id,
    });

    hidePopup();
  }

  State.isAuthorizing = false;
}

function handleBlinkResponse(ev, sender) {
  chrome.tabs.sendMessage(contentTabId, {
    type: "FROM_BG_BLINK",
    payload: ev.payload,
    event: ev?.event,
    id: ev.id,
  });
  hidePopup();
}

function removeEventType(method) {
  log(`In background:removeEventType():`, {
    requestTypes: State.requestTypes,
    method,
    line: 609,
  });
  const obj = {};

  // eslint-disable-next-line guard-for-in, no-restricted-syntax
  for (const i in State.requestTypes) {
    if (State.requestTypes.hasOwnProperty(i) && i !== method) {
      obj[method] = true;
    }
  }
  State.requestTypes = obj;
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (
    changeInfo.status === "complete" &&
    !/^chrome-extension|chrome:\/\//.test(tab.url)
  ) {
    chrome.scripting
      .executeScript({
        target: { tabId },
        files: ["./js/inject-web3.js"],
      })
      .then(() => {
        log(`In background:addListener(): Injected the foreground script.`, {
          line: 639,
        });
      })
      .catch((err) =>
        log(
          "Error in background:addListener(): Injected the foreground script.",
          { err },
          "error",
        ),
      );
  }

  return true;
});

chrome.runtime.onConnect.addListener((port) => {
  log(`In background:addListener(): Extension connected.`, {
    line: 647,
  });

  port.onMessage.addListener(async (msg, sender, sendResp) => {
    if (msg.type === "popup-visible") {
      log(`In background:addListener(): Extension popup-visible.`, {
        msg,
        sender,
        sendResp,
        line: 653,
      });
      if (
        State.lastLocked &&
        new Date().getTime() - State.lastLocked >
          process.env.EXTENSION_INACTIVITY_LOCK_TIME * 1000 * 60
      ) {
        setTimeout(
          () =>
            port.postMessage({
              source: "WALLETX",
              action: "lock",
              from: "BG",
            }),
          200,
        );
        return;
      }

      State.removeLastLocked();

      State.popup_visible = true;
      // clearTimeout( State.lockTimer );
    }

    if (msg.type === "unlocked") {
      log(`In background:addListener(): Extension unlocked.`, {
        msg,
        sender,
        sendResp,
        line: 675,
      });

      State.shouldLock = false;
      // clearTimeout( State.lockTimer );
    }
  });
  port.onDisconnect.addListener((msg) => {
    log(
      `In background:onDisconnect.addListener(): Extension popup destroyed.`,
      {
        msg,
        line: 687,
      },
    );
    State.popup_visible = false;
    // State.lockTimer = setTimeout( lockExt, process.env.EXTENSION_INACTIVITY_LOCK_TIME * 60 * 1000 );
    State.markLastLocked();

    return true;
  });
});

chrome.runtime.onMessage.addListener((ev, sender, sendResponse) => {
  log(`In background:onMessage.addListener(): listen from chrome runtime.`, {
    ev,
    sender,
    sendResponse,
    line: 687,
  });

  if (ev.type === "FROM_CS" || ev.type === "FROM_CS_BLINK") {
    contentTabId = sender.tab.id;

    handleMessage(ev, sender);
  }

  if (ev.type === "FROM_POPUP") {
    handleResponse(ev, sender);
  }

  if (ev.type === "FROM_POPUP_BLINK") {
    handleBlinkResponse(ev, sender);
  }

  // sendResponse({received: true});
  return true;
});

chrome.commands.onCommand.addListener((command) => {
  log(`Listening keyboard command: ${command}`, { line: 730 });
});
