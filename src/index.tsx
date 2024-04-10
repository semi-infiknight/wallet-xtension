import localforage from "localforage";
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

localforage.config({
  driver: localforage.INDEXEDDB,
  name: "WalletX",
  storeName: "tokensData",
});

const root = document.createElement("div");

root.className = "root";
document.body.appendChild(root);
const rootDiv = ReactDOM.createRoot(root);

rootDiv.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

reportWebVitals();
