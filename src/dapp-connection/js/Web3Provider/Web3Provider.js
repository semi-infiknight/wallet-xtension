/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable no-undef */
/* eslint-disable no-prototype-builtins */
// import { EIP1193Provider } from "./types";
import EventEmitter from "./EventEmitter";
import RPCError from "./RPCError";
import { log } from "../helpers";
// import WalletProxi from "../services/WalletProxi";

function formatData(method, data) {
  if (method === "eth_getTransactionReceipt") {
    const d = {
      status: data.status,
      blockHash: data.blockHash,
      blockNumber: `0x${Number(data.blockNumber).toString(16)}`,
      transactionHash: data.transactionHash,
      transactionIndex: Number(data.transactionIndex),
      from: data.from,
      to: data.to,
      cumulativeGasUsed: `0x${Number(data.cumulativeGasUsed).toString(16)}`,
      gasUsed: `0x${Number(data.gasUsed).toString(16)}`,
      logs: data.logs,
    };

    if (data.logs && data.logs?.length) {
      const l = [];

      data.logs.forEach((dataLog) => {
        const logData = { ...dataLog };

        if (logData.blockNumber)
          logData.blockNumber = `0x${Number(logData.blockNumber).toString(16)}`;

        if (logData.logIndex) logData.logIndex = Number(logData.logIndex);

        if (logData.transactionIndex)
          logData.transactionIndex = Number(logData.transactionIndex);

        l.push(logData);
      });

      d.logs = l;
    }

    if (data.type) d.type = data.type;

    if (data.contractAddress) d.contractAddress = data.contractAddress;

    if (data.logsBloom) d.logsBloom = data.logsBloom;

    if (data.effectiveGasPrice)
      d.effectiveGasPrice = `0x${Number(data.effectiveGasPrice).toString(16)}`;

    return d;
  }

  return null;
}

class Web3Provider extends EventEmitter {
  constructor() {
    super();
    this.activeMethod = [];
    this.uniqid = 0;
    this.events = {};
    this.chainId = 0;
    this.selectedAddress = "0x0";
    this.account = "0x0";
    this._state = { accounts: [] };
    window.addEventListener("message", (r) =>
      this.handle_auth_message(this, r),
    );
    // THIS above CONTENT in eth-provider.js

    // WalletProxi.loadVault()
  }

  // THIS STARTS CONTENT in eth-provider.js

  emit_event(that, ev, data) {
    if (that.events.hasOwnProperty(ev)) {
      that.events[ev].forEach((cb) => cb(data));
    }

    super.emit(that, ev, data);
  }

  _send_message(conf) {
    log("In Web3Provider:_sendMessage()", { conf, line: 44 });
    window.postMessage(conf);
  }

  send_request(method, params, addMethod, id) {
    log("In Web3Provider:send_request()", {
      method,
      params,
      id,
      uniqid: this.uniqid,
      activeMethod: this.activeMethod,
      line: 49,
    });

    const that = this;

    const _emitEvent = this.emit_event;

    return new Promise((res, rej) => {
      let currentId;
      // const uniqid = ~~(Math.random() * 10000).toFixed(2);

      this.uniqid += 1;
      if (id) {
        currentId = id;
      } else {
        currentId = this.uniqid;
      }

      if (addMethod)
        this.activeMethod.push({
          id: this.uniqid,
          method,
          params,
        });

      if (this.activeMethod.length <= 1)
        this._send_message({
          type: "FROM_PAGE",
          payload: { method, params },
          id: currentId,
        });

      const fn = this.handle_message(
        (resp) => {
          res(resp);
        },
        (err) => {
          if (err.hasOwnProperty("locked")) {
            rej();
            _emitEvent(that, {
              message: "WalletX is locked. Please unlock it to use it.",
              code: err?.error?.code,
            });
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

      window.addEventListener("message", fn);
    });
  }

  handle_message(response, error, after, uniqid) {
    const that = this;
    const _emitEvent = that.emit_event;

    return (resp) => {
      if (
        resp.data.hasOwnProperty("payload") &&
        // resp.data.payload.method !== "wallet_switchEthereumChain" &&
        resp.data.type === "FROM_CS" &&
        resp.data.id === uniqid
      ) {
        this.activeMethod = this.activeMethod.filter(
          (m) => m.id !== resp.data.id,
        );

        if (
          // (resp?.data?.payload?.method !== "wallet_switchEthereumChain" ||
          //   resp?.data?.payload?.method !== "wallet_addEthereumChain") &&
          resp?.data?.payload?.method !== "wallet_addEthereumChain" &&
          resp?.data?.payload?.chainId &&
          resp?.data?.payload?.addresses
        ) {
          that.chainId = resp?.data?.payload?.chainId;
          that.selectedAddress = resp?.data?.payload?.addresses[0];
          that.account = resp?.data?.payload?.addresses[0];
          that._state.accounts = resp?.data?.payload?.addresses;
        }

        let setIsSent = false;

        if (resp.data.payload.hasOwnProperty("error")) {
          error(resp.data.payload);

          if (this.activeMethod.length) {
            this.send_request(
              this.activeMethod[0].method,
              this.activeMethod[0].params,
              false,
              this.activeMethod[0].id,
            );
            setIsSent = true;
          }

          after();
        }

        log("In Web3Provider:handle_message()", { resp, line: 151 });

        if (resp.data?.event?.event?.event === "eth_getTransactionReceipt") {
          const data = formatData(
            "eth_getTransactionReceipt",
            resp.data.payload,
          );

          if (data.status) {
            log("Successful transaction in Web3Provider ", { line: 213 });
          }

          response({ ...data });
        } else if (resp.data.payload?.transactionHash) {
          response(resp.data.payload.transactionHash);
        } else {
          response(resp.data.payload);
        }

        if (!setIsSent && this.activeMethod.length) {
          this.send_request(
            this.activeMethod[0].method,
            this.activeMethod[0].params,
            false,
            this.activeMethod[0].id,
          );
        }

        after();
        // emit events
        if (resp.data.hasOwnProperty("event")) {
          setTimeout(
            () =>
              _emitEvent(that, resp.data.event?.event, resp.data.event?.data),
            100,
          );
        }
      }
    };
  }

  handle_auth_message(that, resp) {
    // resp.data = resp.detail;
    if (resp?.data?.source !== "WALLETX") return;

    const _emitEvent = that.emit_event;

    this.activeMethod = this.activeMethod.filter(
      (m) => m.id !== resp?.data?.id,
    );

    this.activeMethod = this.activeMethod.filter(
      (m) => m.method !== resp?.data?.payload?.method,
    );

    if (
      (resp?.data?.payload?.method !== "wallet_switchEthereumChain" ||
        resp?.data?.payload?.method !== "wallet_addEthereumChain") &&
      resp?.data?.payload?.chainId &&
      resp?.data?.payload?.addresses
    ) {
      that.chainId = resp?.data?.payload?.chainId;
      that.selectedAddress = resp?.data?.payload?.addresses[0];
      that.account = resp?.data?.payload?.addresses[0];
      that._state.accounts = resp?.data?.payload?.addresses;
    }

    if (this.activeMethod.length && resp?.data?.type === "FROM_CS") {
      this.send_request(
        this.activeMethod[0].method,
        this.activeMethod[0].params,
        false,
        this.activeMethod[0].id,
      );
    }

    if (resp?.data?.type === "FROM_CS" && resp?.data?.authoritative === true) {
      if (resp?.data?.hasOwnProperty("event")) {
        setTimeout(
          () => _emitEvent(that, resp?.data?.event, resp?.data?.payload?.param),
          100,
        );
      }
    }
  }
  // THIS ENDS CONTENT in eth-provider.js

  async request(e) {
    if (!e.method) {
      return new RPCError("Method not described");
    }

    return this.send_request(e.method, e.params, true);
  }

  async on(eventName, callback) {
    super.on(this, eventName, callback);
  }

  async removeListener(eventName, callback) {
    super.on(this, eventName, callback);
  }

  async enable() {
    return this.request({ method: "eth_requestAccounts", params: [] });
  }
}

export default Web3Provider;
