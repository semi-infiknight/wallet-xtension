import { Token } from "./Types";

type Tokens = {
  [key: number]: Token[];
};

const tokens: Tokens = {
  1: [
    {
      name: "Tether USD",
      symbol: "USDT",
      address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
      decimal: 6,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/825.png",
      balance: 0,
    },
    {
      name: "USDC",
      symbol: "USDC",
      address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      decimal: 6,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png",
      balance: 0,
    },
    {
      name: "Dai Stablecoin",
      symbol: "DAI",
      address: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/4943.png",
      balance: 0,
    },
    {
      name: "Wrapped Ether",
      symbol: "WETH",
      address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/2396.png",
      balance: 0,
    },
  ],
  137: [
    {
      name: "Tether USD",
      symbol: "USDT",
      address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
      decimal: 6,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/825.png",
      balance: 0,
    },
    {
      name: "USDC",
      symbol: "USDC",
      address: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
      decimal: 6,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png",
      balance: 0,
    },
    {
      name: "Dai Stablecoin",
      symbol: "DAI",
      address: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/4943.png",
      balance: 0,
    },
    {
      name: "Wrapped Matic",
      symbol: "WMATIC",
      address: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/8925.png",
      balance: 0,
    },
  ],
  56: [
    {
      name: "Tether USD",
      symbol: "USDT",
      address: "0x55d398326f99059fF775485246999027B3197955",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/825.png",
      balance: 0,
    },
    {
      name: "USDC",
      symbol: "USDC",
      address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png",
      balance: 0,
    },
    {
      name: "Dai Stablecoin",
      symbol: "DAI",
      address: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/4943.png",
      balance: 0,
    },
    {
      name: "Wrapped BNB",
      symbol: "WBNB",
      address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/7192.png",
      balance: 0,
    },
  ],
  80001: [
    {
      name: "MATIC",
      symbol: "MATIC",
      address: "0x0000000000000000000000000000000000001010",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/3890.png",
      balance: 0,
    },
    {
      name: "Wrapped MATIC",
      symbol: "WMATIC",
      address: "0x9c3c9283d3e44854697cd22d3faa240cfb032889",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/8925.png",
      balance: 0,
    },
    {
      name: "Wrapped Ether",
      symbol: "WETH",
      address: "0xA6FA4fB5f76172d178d61B04b0ecd319C5d1C0aa",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/2396.png",
      balance: 0,
    },
  ],
  11155111: [
    {
      name: "Ethereum",
      symbol: "sETH",
      address: "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png",
      balance: 0,
    },
    {
      name: "Uniswap",
      symbol: "UNI",
      address: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/7083.png",
      balance: 0,
    },
    {
      name: "WETH",
      symbol: "WETH",
      address: "0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/2396.png",
      balance: 0,
    },
  ],
  97: [
    {
      name: "BNB",
      symbol: "tBNB",
      address: "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      decimal: 18,
      logo: "https://s2.coinmarketcap.com/static/img/coins/64x64/1839.png",
      balance: 0,
    },
  ],
};

export default tokens;
