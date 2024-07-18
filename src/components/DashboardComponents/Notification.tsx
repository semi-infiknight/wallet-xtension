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
  scrollPosition: number;
};

export default function Notification({
  accentColor,
  scrollPosition,
}: NotificationProps) {
  const [allIgnored, setAllIgnored] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickedAdDetails, setClickedAdDetails] = useState<any>(null);

  const [adDetails, setAdDetails] = useState([
    {
      bannerImage: "https://via.placeholder.com/270x130",
      isIgnored: false,
      title: "One ID PatnerShip",
      description: "WalletX is now partnering with One ID!",
      actionButtonText: "Button 1",
      redirectLink: "https://user.getwalletx.com/",
      navigateRoute: "/",
      points: [
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 1",
          description: "Description 1",
        },
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 2",
          description: "Description 2",
        },
      ],
    },
    {
      bannerImage: "https://via.placeholder.com/270x130",
      isIgnored: false,
      title: "One ID PatnerShip",
      description: "WalletX is now partnering with One ID!",
      actionButtonText: "Button 1",
      redirectLink: "https://user.getwalletx.com/",
      navigateRoute: "/",
      points: [
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 1",
          description: "Description 1",
        },
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 2",
          description: "Description 2",
        },
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 3",
          description: "Description 3",
        },
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 4",
          description: "Description 4",
        },
      ],
    },
    {
      bannerImage: "https://via.placeholder.com/270x130",
      isIgnored: false,
      title: "One ID PatnerShip",
      description: "WalletX is now partnering with One ID!",
      actionButtonText: "Button 1",
      redirectLink: "https://user.getwalletx.com/",
      navigateRoute: "/",
      points: [
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 1",
          description: "Description 1",
        },
        {
          iconSVG: "https://via.placeholder.com/50x50",
          title: "Point 2",
          description: "Description 2",
        },
      ],
    },
  ]);

  useEffect(() => {
    if (adDetails.every((data) => data.isIgnored)) {
      setAllIgnored(true);
    } else {
      setAllIgnored(false);
    }
  }, [adDetails]);

  const handleClick = (data: any) => {
    setClickedAdDetails(data);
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
      <NotificationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        adDetails={clickedAdDetails}
      />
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
              // lowers the z-index of slider below the header to hide and make it clickable when it is scrolled
              zIndex: scrollPosition > 202 ? 0 : 20,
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
              mousewheel={true}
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
            >
              {adDetails.map((data, index) =>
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
                        data.isIgnored = true;
                        setAdDetails([...adDetails]);
                      }}
                    />
                    <img
                      src={data.bannerImage}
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
