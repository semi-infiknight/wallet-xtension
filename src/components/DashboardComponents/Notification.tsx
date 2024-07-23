import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { AnimatePresence, motion } from "framer-motion";

import "swiper/css";
import "swiper/css/pagination";

import {
  EffectCoverflow,
  Mousewheel,
  Autoplay,
  Pagination,
} from "swiper/modules";
import X from "../../assets/NftDiscoveryPage/close.svg";

import NotificationModal from "./NotificationModal";
import {
  getUserSettingsData,
  setUserSettingsData,
  log,
} from "../../utils/helper";
import useWalletConfig from "../../lib/store/hooks/useWalletConfig";

import { getDashboardAdData } from "../../utils/api";
import { DashboardAdAPIType, UserSettingsType } from "../../constants/Types";

type NotificationProps = {
  accentColor: string;
  scrollPosition: number;
};

export default function Notification({
  accentColor,
  scrollPosition,
}: NotificationProps) {
  const [allIgnored, setAllIgnored] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickedAdDetails, setClickedAdDetails] = useState<any>(null);

  const [adDetails, setAdDetails] = useState<DashboardAdAPIType[]>([]);
  const [localStorageAdDetails, setLocalStorageAdDetails] = useState<
    DashboardAdAPIType[]
  >([]);
  const [localStorageAdDetailsEmpty, setLocalStorageAdDetailsEmpty] =
    useState(false);

  const { eoaAddress } = useWalletConfig();

  const fetchAdData = async () => {
    const data = await getDashboardAdData();

    const ignoreAddedData = data.map((item) => ({
      ...item,
      isIgnored: false,
    }));

    setAdDetails(ignoreAddedData);
  };

  // for backwards compatibility
  const localStorageAdDataBackwardsCompatibility = async () => {
    const localStorageAdData: UserSettingsType[] = await getUserSettingsData();
    const userIndex = localStorageAdData.findIndex(
      (user: UserSettingsType) => user.address === eoaAddress,
    );

    if (
      localStorageAdData[userIndex].settings.preferences.localAdData ===
      undefined
    ) {
      localStorageAdData[userIndex].settings.preferences.localAdData = [];
      setUserSettingsData([...localStorageAdData]);
    }
  };

  const saveLocalStorageAdData = async (adData: any = []) => {
    const localStorageAdData: UserSettingsType[] = await getUserSettingsData();
    const userIndex = localStorageAdData.findIndex(
      (user: UserSettingsType) => user.address === eoaAddress,
    );

    if (adData.length !== 0) {
      localStorageAdData[userIndex].settings.preferences.localAdData = adData;
      setUserSettingsData([...localStorageAdData]);
    }
  };

  const getLocalStorageAdData = async () => {
    try {
      const localStorageAdData: any = await getUserSettingsData();
      const userIndex = localStorageAdData.findIndex(
        (user: any) => user.address === eoaAddress,
      );

      if (
        userIndex !== -1 &&
        localStorageAdData[userIndex].settings.preferences.localAdData.length >
          0
      ) {
        setLocalStorageAdDetails(
          localStorageAdData[userIndex].settings.preferences.localAdData,
        );
      } else if (
        userIndex !== -1 &&
        localStorageAdData[userIndex].settings.preferences.localAdData
          .length === 0
      ) {
        setLocalStorageAdDetailsEmpty(true);
      }
    } catch (error) {
      log("Error fetching address book entries:", error);
    }
  };

  const matchAdDetails = () => {
    if (adDetails.length > 0 && localStorageAdDetails.length > 0) {
      const newAdEntries = adDetails.filter(
        (ad) =>
          !localStorageAdDetails.some((localAd) => localAd._id === ad._id),
      );

      if (newAdEntries.length === adDetails.length) {
        setLocalStorageAdDetails(adDetails);
        saveLocalStorageAdData(adDetails);
      }

      if (newAdEntries.length > 0 && newAdEntries.length < adDetails.length) {
        setLocalStorageAdDetails((prevState) => [
          ...prevState,
          ...newAdEntries,
        ]);
        saveLocalStorageAdData([...localStorageAdDetails, ...newAdEntries]);
      }
    }
  };

  const handleClick = (data: any) => {
    if (scrollPosition > 210) return;

    setClickedAdDetails(data);
    setIsModalOpen(true);
  };

  const handleIgnoreClick = (id: string) => {
    const newAdDetails = localStorageAdDetails.map((ad: any) => {
      if (ad._id === id) {
        ad.isIgnored = true;
      }

      return ad;
    });

    setLocalStorageAdDetails(newAdDetails);
    saveLocalStorageAdData(newAdDetails);
  };

  useEffect(() => {
    localStorageAdDataBackwardsCompatibility();
    fetchAdData();
    getLocalStorageAdData();
  }, []);

  useEffect(() => {
    if (localStorageAdDetailsEmpty) {
      saveLocalStorageAdData(adDetails);
    }
  }, [localStorageAdDetailsEmpty, adDetails]);

  useEffect(() => {
    matchAdDetails();
  }, [adDetails]);

  useEffect(() => {
    if (localStorageAdDetails.length > 0) {
      if (localStorageAdDetails.every((data: any) => data.isIgnored)) {
        setAllIgnored(true);
      } else {
        setAllIgnored(false);
      }
    }
  }, [adDetails]);

  return (
    <>
      <style>
        {`
            .swiper-pagination {
                display: flex;
                justify-content: center;
                align-items: center;
                padding-bottom: 5px;
            }            

          .swiper-pagination-bullet {
            background: #fff; /* Red color for dots */
            opacity: 0.5; /* Make non-active dots fully visible */
            height: 7px;
            width: 7px;
            transition: all 0.3s;
          }

          .swiper-pagination-bullet-active {
            background: ${accentColor}; /* Blue color for the active dot */
            height: 10px;
            width: 10px;
          }
        `}
      </style>
      <NotificationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        adDetails={clickedAdDetails}
        scrollPosition={scrollPosition}
        accentColor={accentColor}
      />
      <AnimatePresence>
        {!allIgnored && localStorageAdDetails.length > 0 && (
          <motion.div
            initial={{ height: 170, opacity: 0 }}
            animate={{ height: 170, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              type: "tween",
              duration: 0.3,
            }}
            className="flex items-center justify-center w-[330px] h-[170px] mt-2"
            style={{
              maskImage:
                "linear-gradient(to right, hsl(0 0% 0% / 0), hsl(0 0% 0% / 1) 10%, hsl(0 0% 0% / 1) 90%, hsl(0 0% 0% / 0))",
            }}
          >
            <Swiper
              effect="coverflow"
              slidesPerView={"auto"}
              spaceBetween={25}
              centeredSlides={true}
              pagination={{
                clickable: true,
              }}
              autoplay={{
                delay: 15000,
                disableOnInteraction: true,
              }}
              coverflowEffect={{
                rotate: 0,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: true,
              }}
              modules={[EffectCoverflow, Mousewheel, Autoplay, Pagination]}
              className="h-full w-full"
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
              }}
              mousewheel={{
                releaseOnEdges: true,
              }}
            >
              {localStorageAdDetails.map((data: any, index: number) =>
                data.isIgnored ? null : (
                  <SwiperSlide
                    className="relative cursor-pointer"
                    key={index}
                    style={{
                      width: "270px",
                      height: "130px",
                    }}
                    onClick={() => handleClick(data)}
                  >
                    <img
                      src={X}
                      alt=""
                      className="h-5 w-5 absolute right-1 top-1 hover:bg-card-bg2 rounded-full cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIgnoreClick(data._id);
                      }}
                    />
                    <img
                      src={data.bannerImageLink}
                      alt="image"
                      className="rounded-xl"
                    />
                  </SwiperSlide>
                ),
              )}
            </Swiper>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
