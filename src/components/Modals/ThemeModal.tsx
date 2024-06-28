import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type ThemeModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const ThemeModal = ({ isOpen, onClose }: ThemeModalProps) => {
  const [selected, setSelected] = useState<string>("");
  const [defaultTheme, setDefaultTheme] = useState<boolean>(true);

  //   const handleDefaultTheme = () => {
  //     if (defaultTheme === true) {
  //       setDefaultTheme(false);
  //     } else {
  //       setSelected("");
  //       setDefaultTheme(true);
  //     }
  //   };

  const handleColorChange = (color: string) => {
    if (defaultTheme === true) {
      setDefaultTheme(false);
      setSelected(color);
    } else {
      setSelected(color);
    }
  };

  const stopPropagation = (event: any) => {
    event.stopPropagation();
  };

  const colors = [
    {
      color: "#dc2626",
      name: "Red",
    },
    {
      color: "#f97316",
      name: "Orange",
    },
    {
      color: "#fcd34d",
      name: "Yellow",
    },
    {
      color: "#4ade80",
      name: "Green",
    },
    {
      color: "#22d3ee",
      name: "Cyan",
    },
    {
      color: "#3b82f6",
      name: "Blue",
    },
    {
      color: "#6366f1",
      name: "Indigo",
    },
    {
      color: "#8b5cf6",
      name: "Violet",
    },
    {
      color: "#a855f7",
      name: "Purple",
    },
    {
      color: "#d946ef",
      name: "Fuchsia",
    },
    {
      color: "#f472b6",
      name: "Pink",
    },
    {
      color: "#bef264",
      name: "Lime",
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed left-1/2 translate-x-[-50%] top-0 h-full w-[94%] bg-black bg-opacity-70 flex items-end"
        >
          <motion.div
            initial={{ translateY: "110%" }}
            animate={{ translateY: "0%" }}
            exit={{ translateY: "110%" }}
            transition={{ duration: 0.5 }}
            onClick={stopPropagation}
            className="flex flex-col gap-4 w-full p-4 pb-6 pt-4 bg-card-bg rounded-t-xl"
          >
            <p className="px-2 text-center font-semibold">Select Theme</p>

            <div className="grid  grid-cols-3 gap-4  mt-4">
              {colors.map((color) => (
                <div
                  key={color.name}
                  style={{
                    backgroundColor: color.color,
                    boxShadow: `0px 0px 0px 0px ${color.color}`,
                    transition: "box-shadow 0.1s ease-in-out",
                  }}
                  onClick={() => handleColorChange(color.name)}
                  className={`${
                    selected === color.name ? "border-2 border-white" : ""
                  } h-14 w-14 mx-auto rounded-full cursor-pointer hover:shadow-lg `}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0px 0px 14px 2px ${color.color}`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = `0px 0px 0px 0px ${color.color}`;
                  }}
                ></div>
              ))}
            </div>

            {/* <div className="flex gap-2 justify-end items-center mt-4">
              <input
                onChange={() => handleDefaultTheme()}
                checked={defaultTheme}
                type="checkbox"
                className="h-5 w-5"
              />
              <p>Use Default</p>
            </div> */}

            {/* <div>
              <button
                onClick={() => onClose()}
                className="w-full bg-primary-bg text-white rounded-md p-2"
              >
                Save
              </button>
            </div> */}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ThemeModal;
