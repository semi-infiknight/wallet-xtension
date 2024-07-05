import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserSettingsType } from "../../constants/Types";
import {
  getUserSettingsData,
  setUserSettingsData,
  log,
} from "../../utils/helper";
import { useConfig } from "../../context/ConfigProvider";
import { THEMECOLOR } from "../../constants/Enums";

type ThemeModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const ThemeModal = ({ isOpen, onClose }: ThemeModalProps) => {
  const [selected, setSelected] = useState<THEMECOLOR>(THEMECOLOR.DEFAULT);
  const { EOA } = useConfig();

  const handleColorChange = (color: THEMECOLOR) => {
    setSelected(color);
  };

  const stopPropagation = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  const fetchTheme = async () => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        const userTheme =
          usersSettings[userIndex].settings.preferences.theme ||
          THEMECOLOR.DEFAULT;

        setSelected(userTheme as THEMECOLOR);
      } else {
        setSelected(THEMECOLOR.DEFAULT);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  const updateTheme = async (theme: THEMECOLOR) => {
    try {
      const usersSettings: UserSettingsType[] = await getUserSettingsData();
      const userIndex = usersSettings.findIndex(
        (user: UserSettingsType) => user.address === EOA,
      );

      if (userIndex !== -1) {
        usersSettings[userIndex].settings.preferences.theme = theme;
      }

      await setUserSettingsData(usersSettings);
    } catch (error) {
      log("Error updating theme:", error);
    }
  };

  useEffect(() => {
    fetchTheme();
  }, []);

  useEffect(() => {
    updateTheme(selected);
  }, [selected]);

  const colors = Object.entries(THEMECOLOR)
    .filter(([name]) => name !== "DEFAULT")
    .map(([name, color]) => ({
      name: name.charAt(0) + name.slice(1).toLowerCase(),
      color,
    }));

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

            <div className="grid grid-cols-3 gap-4 mt-4">
              {colors.map(({ name, color }) => (
                <div
                  key={name}
                  style={{
                    backgroundColor: color,
                    boxShadow: `0px 0px 0px 0px ${color}`,
                    transition: "box-shadow 0.1s ease-in-out",
                  }}
                  onClick={() =>
                    handleColorChange(
                      THEMECOLOR[name.toUpperCase() as keyof typeof THEMECOLOR],
                    )
                  }
                  className={`${
                    selected ===
                    THEMECOLOR[name.toUpperCase() as keyof typeof THEMECOLOR]
                      ? "border-2 border-white"
                      : ""
                  } h-14 w-14 mx-auto rounded-full cursor-pointer hover:shadow-lg`}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0px 0px 14px 2px ${color}`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = `0px 0px 0px 0px ${color}`;
                  }}
                ></div>
              ))}
            </div>

            <div className="flex gap-2 justify-end items-center mt-4">
              <input
                onChange={() => handleColorChange(THEMECOLOR.DEFAULT)}
                checked={selected === THEMECOLOR.DEFAULT}
                type="checkbox"
                className="h-5 w-5"
              />
              <p>Use Default</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ThemeModal;
