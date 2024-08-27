import { ethers } from "ethers";

let DappName = "";

async function WCEventHandler(
  {
    id,
    params,
    topic,
    type,
    wcInstance,
    smartAccountAddress,
  }: {
    id: string;
    params: any;
    topic?: string;
    type: string;
    wcInstance: any;
    smartAccountAddress: string;
  },
  navigation: any,
) {
  if (type === "session_proposal") {
    const {
      proposer: { metadata },
    } = params;

    const dappName = metadata?.name;
    const dappIcon = metadata?.icons?.[0];
    const dappDescription = metadata?.description;
    const dappUrl = metadata?.url;

    DappName = dappName;

    navigation("/dashboard/wc/connect", {
      id,
      dappName,
      dappIcon,
      params,
      dappDescription,
      dappUrl,
    });
  } else if (type === "session_request") {
    const {
      request: { method: reqMethod, params: reqParams },
    } = params;

    let response;

    if (reqMethod === "eth_accounts" || reqMethod === "eth_requestAccounts") {
      response = { id, result: [smartAccountAddress], jsonrpc: "2.0" };

      await wcInstance.respondSessionRequest({ topic, response });
    } else if (reqMethod === "personal_sign" || reqMethod === "eth_sign") {
      let message = reqMethod === "personal_sign" ? reqParams[0] : reqParams[1];

      message = ethers.utils.toUtf8String(message);

      navigation("/dashboard/wc/signature", {
        id,
        message,
        topic,
        dappName: DappName,
      });
    } else if (reqMethod === "eth_sendTransaction") {
      const { to, value, data, from, gasLimit } = reqParams[0];

      const transaction = { to, value, data, from, gasLimit };

      navigation("/dashboard/wc/transaction", { id, transaction, topic });
    }

    return { id, result: response, jsonrpc: "2.0" };
  }
}

export default WCEventHandler;
