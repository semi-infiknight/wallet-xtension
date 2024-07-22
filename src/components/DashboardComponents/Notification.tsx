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

type NotificationProps = {
  accentColor: string;
};

export default function Notification({ accentColor }: NotificationProps) {
  const [allIgnored, setAllIgnored] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickedId, setClickedId] = useState<number | null>(null);

  const [notificationData, setNotificationData] = useState([
    {
      id: 1,
      image: "https://via.placeholder.com/270x130",
      isIgnored: false,
      modal: {
        message: "This is a test message",
      },
    },
    {
      id: 2,
      image: "https://via.placeholder.com/270x130",
      isIgnored: false,
      modal: {
        message: "This is a test message",
      },
    },
    {
      id: 3,
      image: "https://via.placeholder.com/270x130",
      isIgnored: false,
      modal: {
        message: "This is a test message",
      },
    },
    {
      id: 4,
      image: "https://via.placeholder.com/270x130",
      isIgnored: false,
      modal: {
        message: "This is a test message",
      },
    },
  ]);

  useEffect(() => {
    if (notificationData.every((data) => data.isIgnored)) {
      setAllIgnored(true);
    } else {
      setAllIgnored(false);
    }
  }, [notificationData]);

  const handleClick = (id: number) => {
    setClickedId(id);
    setIsModalOpen(true);
  };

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
      <AnimatePresence>
        {isModalOpen && (
          <NotificationModal id={clickedId} setIsModalOpen={setIsModalOpen} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!allIgnored && (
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
              {notificationData.map((data) =>
                data.isIgnored ? null : (
                  <SwiperSlide
                    className="relative cursor-pointer"
                    key={data.id}
                    style={{
                      width: "270px",
                      height: "130px",
                    }}
                    onClick={() => handleClick(data.id)}
                  >
                    <img
                      src={X}
                      alt=""
                      className="h-5 w-5 absolute right-1 top-1 hover:bg-card-bg2 rounded-full cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setNotificationData((prev) =>
                          prev.map((item) =>
                            item.id === data.id
                              ? { ...item, isIgnored: true }
                              : item,
                          ),
                        );
                      }}
                    />
                    <img src={data.image} alt="image" className="rounded-xl" />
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
