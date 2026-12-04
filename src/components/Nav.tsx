

const Nav = () => {
  return (
    <div className='fixed top-0 left-0 z-50 w-full h-15 bg-transparent flex items-center justify-around px-4 '>
        <div className='bg-gray-200/50 px-3 py-3 rounded-[5px] flex items-center justify-center text-[#30302E]  font-medium text-sm leading-none'>
            Aniruddhya Deasi
        </div>
        <div className='bg-gray-200/50 px-3 py-3 rounded-[5px] flex items-center justify-center text-[#30302E] font-medium text-sm leading-none'>UI/UX + Design Engineer</div>
        <div className="bg-gray-200/50 px-3 py-3 rounded-[5px] flex items-center justify-center text-[#30302E] font-medium text-sm leading-none gap-4">
            <a href="#work" className='text-[#30302E] hover:text-gray-300'>
                Work
            </a>
            <a href="#about" className='text-[#30302E] hover:text-gray-300 ml-4'>
                About
            </a>
            <a href="#contact" className='text-[#30302E] hover:text-gray-300 ml-4'>
                Blog
            </a>
        </div>
        <div className='bg-gray-200/50 px-3 py-3 rounded-[5px] gap-2 flex items-center justify-center text-[#30302E] font-medium text-sm leading-none cursor-pointer hover:text-gray-300'>
            Contact me <ArrowRightIcon/>
        </div>

    </div>
  )
}

export default Nav

const ArrowRightIcon = () => {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="icon icon-tabler icons-tabler-outline icon-tabler-arrow-right">
	<path stroke="none" d="M0 0h24v24H0z" fill="none" />
	<path d="M5 12l14 0" />
	<path d="M13 18l6 -6" />
	<path d="M13 6l6 6" />
</svg>
    )
}