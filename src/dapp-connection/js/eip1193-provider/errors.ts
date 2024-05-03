const errors = {
  4001: {
    code: 4001,
    name: "User Rejected Request",
    message: "The user rejected the request.",
  },
  4100: {
    code: 4100,
    name: "Unauthorized",
    message:
      "The requested method and/or account has not been authorized by the user.",
  },
  4200: {
    code: 4200,
    name: "Unsupported Method",
    message: "The Provider does not support the requested method.",
  },
  4900: {
    code: 4900,
    name: "Disconnected",
    message: "The Provider is disconnected from all chains.",
  },
  4901: {
    code: 4901,
    name: "Chain Disconnected",
    message: "The Provider is not connected to the requested chain.",
  },
};

export default errors;
