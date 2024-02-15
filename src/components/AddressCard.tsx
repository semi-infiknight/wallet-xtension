import { generateAddressIcon, getShortDisplayString } from "../utils/helper";

type addressesProps = {
  name: string;
  addresses: string;
  isSelected: boolean;
  getClickedAddress: (addresses: any) => any;
  onClick: () => void;
};

const AddressCard = ({
  name,
  addresses,
  getClickedAddress,
  isSelected,
  onClick,
}: addressesProps) => {
  const sendAddress = () => {
    const clickedAddress = addresses;

    getClickedAddress(clickedAddress);
  };

  return (
    <>
      <div
        onClick={() => {
          sendAddress();
          onClick();
        }}
        className="max-w-[92%] mx-auto m-3 "
      >
        <div
          className={`flex flex-row gap-3 items-center bg-card-bg text-white rounded-xl shadow-md px-4 py-3 border-2 border-black hover:border-white ${
            isSelected ? "border-2 border-solid border-white " : ""
          }`}
        >
          <img
            src={generateAddressIcon(addresses)}
            alt="Address Logo"
            className=" w-12 h-12 rounded-xl object-cover mr-4 border-2 border-gray-100 "
          />

          <div className="w-[80%]">
            <p className="text-md font-semibold">{name} </p>
            <p
              className={` ${
                name === "" ? "text-md" : "text-sm"
              }  text-gray-200 font-semibold w-fit`}
            >
              {getShortDisplayString(addresses)}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddressCard;
