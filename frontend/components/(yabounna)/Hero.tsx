import {getTranslations} from 'next-intl/server'
import Link from "next/link";

export default async function Hero()
{
    return(
        <section>
            <p className="inline-block border-2 border-black bg-lime-300 px-4 py-1 mb-6 text-us font-bold uppercase">
                The future is loading...
            </p>
            <h1 className="text-5x1 font uppercase">
                Plan For Your Success.
            </h1>
            <p className="mt-8 max-w-2x1 border-2 border-black p-6 text-lg">
                Traditional pathways are broken. Kharita is the brutalist compass for the next
                generation of students. Decode the system, share intel, and forge your own trajectory.
            </p>
            <div className="mt-8 flex gap-4">
                <Link href="#" className="border-2 border-black bg-lime-300 px6 py-3 font-bold uppercase">
                Enter the Grid →
                </Link>
                <a href="#contact" className="border-2 border-black bg-white px-6 py-3 font-bold uppercase">
                    Contact Us
                </a>
            </div>
        </section>
    )
}