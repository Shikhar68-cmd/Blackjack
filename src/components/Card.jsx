import React from 'react'

const Card = ({ image, hidden = false }) => {
    return (
        <div className="
      select-none
      overflow-hidden
      flex
      w-32
      h-44
      justify-center
      items-center
      p-1
      border-5
    border-amber-100
      rounded-xl
      shadow-lg
    ">
            <img
                src={
                    hidden
                        ? 'https://deckofcardsapi.com/static/img/back.png'
                        : image
                }
                alt="Playing Card"
                className="w-full h-full object-contain"
            />
        </div>
    )
}

export default Card