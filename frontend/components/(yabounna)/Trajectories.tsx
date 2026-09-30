'use client';
import Image from 'next/image';
import {Swiper , SwiperSlide} from 'swiper/react';
import {Autoplay} from 'swiper/modules';
import { useTranslations } from 'next-intl';
import 'swiper/css';
import 'swiper/css/autoplay';

export default  function Trajectories (){
    const t = useTranslations('home.trajet');
    return(
        <section className="border-t-4 border-(--color-text)">
            <div className="container mx-auto px-6 py-24">
                <h2 className="text-4xl sm:text-5xl font-black uppercase mb-10">
                    {t("title")}
                </h2>
                <Swiper
                    modules={[Autoplay]}
                    spaceBetween={24}
                    slidesPerView={1}
                    loop={true}
                    autoplay={{
                        delay: 5000,
                        disableOnInteraction: false,
                    }}
                    breakpoints={{
                        768: { slidesPerView: 2 },
                        1024: { slidesPerView: 3 },
                    }}
                    className="w-full"
                >
                </Swiper>

            </div>
        </section>
    );
}