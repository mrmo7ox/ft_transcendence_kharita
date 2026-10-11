'use client';
import Image from 'next/image';
import {Swiper , SwiperSlide} from 'swiper/react';
import {Autoplay} from 'swiper/modules';
import { useTranslations } from 'next-intl';
import 'swiper/css';
import 'swiper/css/autoplay';

const trajets = [
    { key: 'sarah', nom: 'Sarah J.', image: '/images/sarah.jpeg' },
    { key: 'omar', nom: 'Omar T.', image: '/images/omar.jpeg' },
    { key: 'mehdi', nom: 'Mehdi R.', image: '/images/mehdi.jpeg' },
    { key: 'ayoub', nom: 'Ayoub T.', image: '/images/ayoub.jpeg' },
    { key: 'fatihi', nom: 'Fatihi H.', image: '/images/fatihi.jpeg' },
];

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
                    {trajets.map((trajet) => (
                    <SwiperSlide key={trajet.nom} className="h-auto!">
                    <div className="border-2 border-(--color-text) shadow-[4px_4px_0_0_var(--color-text)] bg-(--color-surface) h-full flex flex-col">
                        <div className="bg-(--color-text) text-(--color-bg) px-4 py-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide">{t(`items.${trajet.key}.path`)}</span>
                        <span className="text-(--color-accent-soft)">{'</>'}</span>
                        </div>

                        <div className="p-6 flex flex-col flex-1">
                        <div className="relative w-16 h-16 rounded-full border-2 border-(--color-text) mb-4 overflow-hidden">
                            <Image src={trajet.image} alt={trajet.nom} fill sizes="64px" className="object-cover" />
                        </div>
                        <h3 className="text-xl font-black uppercase mb-4">{trajet.nom}</h3>
                        <p className="text-sm border-s-2 border-(--color-text) ps-3 italic rtl:not-italic flex-1">{t(`items.${trajet.key}.quote`)}</p>
                        </div>
                    </div>
                    </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </section>
    );
}