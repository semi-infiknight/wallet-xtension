type switchParam = {
  value: boolean;
  onChange: () => void;
  isDisable?: boolean;
};

const Switch = ({ value, onChange, isDisable }: switchParam) => {
  const toggleClass = "transform  translate-x-6";

  const colorClass = () => {
    if (isDisable) return " bg-[#7e3ee755] ";

    if (value) return " bg-[#7e3ee7] ";

    return " bg-gray-300 ";
  };

  return (
    <>
      <div
        onClick={onChange}
        className={` w-[52px] h-6 flex items-center ${
          value === true ? "bg-gray-700" : "bg-gray-600"
        } rounded-full pl-1  cursor-pointer `}
      >
        <div
          className={` ${colorClass()}  h-5 w-5 rounded-full shadow-md transition transform duration-500  ${
            value ? toggleClass : null
          }`}
        ></div>
      </div>
    </>
  );
};

export default Switch;
