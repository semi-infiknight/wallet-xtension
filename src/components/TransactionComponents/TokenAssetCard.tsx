import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useRecoilState } from "recoil";
import { X } from "react-feather";
import { Token, TransferStateType } from "../../constants/Types";
import { transferState } from "../../state/TransferState";
import { ASSET_TYPE } from "../../constants/Enums";

type TokenAssetCardType = {
  token: Token;
  transactionUID: string;
  assetUID: string;
  openAssetSelectionDrawer: () => void;
  openRemoveAssetModal: () => void;
};

const TokenAssetCard = ({
  token,
  transactionUID,
  assetUID,
  openAssetSelectionDrawer,
  openRemoveAssetModal,
}: TokenAssetCardType) => {
  const [transferData, setTransferData] = useRecoilState(transferState);
  const [amountIsInvalid, setAmountIsInvalid] = useState<boolean>(false);
  const location = useLocation();
  const currentLocation = location.pathname;
  const [tokenAmount, setTokenAmount] = useState<number | undefined>(
    token.amount,
  );
  const [defaultKey, setDefaultKey] = useState(token.address);

  const updateAmount = (enteredAmount: number) => {
    const updatedAmount = transferData.map(
      (transferDetail: TransferStateType) => {
        const data: TransferStateType = { ...transferDetail };

        if (transferDetail.uid === transactionUID && data.assets) {
          const updatedAssets = data.assets.map((asset) => {
            if (
              asset.assetUID === assetUID &&
              asset.assetType === ASSET_TYPE.TOKEN
            ) {
              const { tokenDetails } = asset;

              if (tokenDetails) {
                setTokenAmount(enteredAmount);
                return {
                  ...asset,
                  tokenDetails: {
                    ...tokenDetails,
                    amount: enteredAmount,
                  },
                };
              }
            }

            return asset;
          });

          data.assets = updatedAssets;
        }

        return data;
      },
    );

    setTransferData(updatedAmount);
  };

  const handleAmountChange = (e: any) => {
    const enteredAmount = parseFloat(e.target.value);

    const isAmountValid = transferData.some((transferDetails) => {
      if (transferDetails.uid === transactionUID && transferDetails.assets) {
        const asset = transferDetails.assets.find(
          (_asset) => _asset.assetUID === assetUID,
        );

        if (asset && asset.assetType === ASSET_TYPE.TOKEN) {
          const { tokenDetails } = asset;

          if (tokenDetails && tokenDetails.balance) {
            return tokenDetails.balance >= enteredAmount;
          }
        }
      }

      return false;
    });

    if (isAmountValid) {
      updateAmount(enteredAmount);
      setAmountIsInvalid(false);
    } else {
      setAmountIsInvalid(true);
    }
  };

  useEffect(() => {
    if (token.amount === 0) {
      setTokenAmount(0);
    }

    setDefaultKey(token.address);
  }, [token]);

  return (
    <>
      <div className="group flex relative flex-col gap-2 justify-center items-center w-full py-1 ">
        <div
          className={` ${
            amountIsInvalid === true ? "invalid__shake" : ""
          } flex  w-[95%] place-self-end bg-card-bg2 border  border-black py-1  gap-2 rounded-lg px-2   h-12  justify-between  items-center z-20 `}
        >
          <div
            onClick={() => {
              if (
                currentLocation !==
                "/dashboard/transaction/approve-transactions"
              ) {
                openAssetSelectionDrawer();
              }
            }}
            className="flex justify-center items-center gap-2 hover:cursor-pointer"
          >
            <img
              className="h-8  object-scale-down rounded-full  "
              src={token.logo}
              alt="tokenIcon"
            />

            <div className="flex flex-col items-start z-10 ">
              <div className=" flex flex-col ">
                <div className="flex justify-start items-center gap-1">
                  <p className="text-sm place-self-center text-center font-semibold">
                    {token.symbol}
                  </p>
                </div>
                <p className="text-xs ">
                  Balance: <span>{Number(token?.balance).toFixed(5)}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end text-sm  px-1">
            <div className=" flex gap-2 ">
              <input
                disabled={
                  currentLocation ===
                  "/dashboard/transaction/approve-transactions"
                }
                className="bg-transparent  border-black outline-none max-w-[50px] text-right "
                type="number"
                min={0}
                placeholder="0"
                defaultValue={`${tokenAmount === 0 ? "" : tokenAmount}`}
                key={defaultKey}
                onChange={(e) => {
                  handleAmountChange(e);
                }}
              />
            </div>

            {/* <p className="text-xs text-gray-200">$0.19 USD</p> */}
          </div>
        </div>

        {currentLocation !== "/dashboard/transaction/approve-transactions" && (
          <button
            onClick={() => {
              openRemoveAssetModal();
            }}
            className="absolute group top-[-0.15em] right-[-0.1em] bg-neutral-500 border border-black hover:bg-[#b91c1c] font-semibold text-sm -z-10 group-hover:z-20  rounded-full "
          >
            <X size={11} color="black" />
          </button>
        )}

        <div className="absolute w-4 h-20 border-l-2 border-b rounded-bl-xl border-neutral-700 top-[-2.75em] left-[0.25em] z-10 "></div>
      </div>
    </>
  );
};

export default TokenAssetCard;
