interface propstype {
  show: boolean;
}

export default function LoadingForm(props: propstype) {
  return (
    <>
      <form
        className={`md:w-[30%] w-[100%] bg-white rounded-md  animate-pulse [animation-duration:1s] ${props.show === true ? "flex" : "hidden"} gap-2 flex-col px-5 py-1.5 border-2 border-(--color-text) font-semibold uppercase text-xs transition-all focus:outline-none shadow-[3px_3px_0_0_rgba(0,0,0)]`}
      >
        <div className="w-full gap-1 flex flex-col my-4">
          <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
          <h3 className=" rounded-md bg-gray-300 w-full h-4  animate-pulse [animation-duration:1s]"></h3>
        </div>
        <span className="flex gap-3 flex-col">
          <div className="flex gap-2 flex-col">
            <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
            <h3 className=" rounded-xl bg-gray-300 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
            <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
            <h3 className=" rounded-xl bg-gray-300 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
          </div>
        </span>
        <h3 className=" rounded-md bg-gray-300 w-full h-4 my-2  animate-pulse [animation-duration:1s]"></h3>
        <span className="flex gap-3 flex-col">
          <div className="flex gap-2 flex-col">
            <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
            <h3 className=" rounded-xl bg-gray-300 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
            <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
            <h3 className=" rounded-xl bg-gray-300 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
            <div className=" rounded-md bg-gray-300 w-24 h-4  animate-pulse [animation-duration:1s]"></div>
            <h3 className=" rounded-xl bg-gray-300 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
          </div>
          <h3 className=" rounded-xl bg-(--color-highlight)/30 my-3 w-full h-14  animate-pulse [animation-duration:1s]"></h3>
        </span>
      </form>
    </>
  );
}
