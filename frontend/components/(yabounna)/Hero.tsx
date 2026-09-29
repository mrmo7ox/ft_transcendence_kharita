import {getTranslations} from 'next-intl/server'

export default async function Hero()
{
    return(
        <section>
            <p className="inline-block border-2 border-black bg-lime-300 px-4 py-1 mb-6 text-us font-bold uppercase">
                The future is loading...
            </p>
            <h1 className="text-5x1 font uppercase">
                Plan for your success.
            </h1>
        </section>
    )
}