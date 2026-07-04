import React from 'react'
import { useState } from 'react'
import axios from 'axios'
import { useEffect } from 'react'
import Card from './components/Card'
import gsap from 'gsap'

const App = () => {

  const [deckId, setDeckId] = useState('')
  const [playerCards, setPlayerCards] = useState([])
  const [dealerCards, setDealerCards] = useState([])
  const [gameStarted, setGameStarted] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [message, setMessage] = useState('')
  const [result, setResult] = useState('')
  const [dealerRevealed, setDealerRevealed] = useState(false)



  const showResult = (type) => {
    setResult(type)

    gsap.set('#result-screen', {
      y: '-100%'
    })

    gsap.timeline()
      .to('#result-screen', {
        y: '0%',
        duration: 1,
        ease: 'power3.out'
      })
      .to({}, { duration: 1.5 })
      .to('#result-screen', {
        y: '-100%',
        duration: 1.2,
        ease: 'power2.inOut',
        onComplete: () => setResult('')
      })
  }

  const getDeck = async () => {
    const res = await axios.get(
      'https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1'
    )

    setDeckId(res.data.deck_id)

    setPlayerCards([])
    setDealerCards([])
    setGameStarted(false)
    setDealerRevealed(false)


  }


  const hit = async () => {
    const res = await axios.get(
      `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`
    )

    const newCard = res.data.cards[0]

    const updatedHand = [...playerCards, newCard]

    setPlayerCards(updatedHand)

    if (calculateHand(updatedHand) > 21) {
      setDealerRevealed(true)
      setGameStarted(false)

      showResult('lose')
      return
    }

    if (drawing) return

    setDrawing(true)

    // axios request

    setDrawing(false)
  }

  const stand = async () => {
    setDealerRevealed(true)

    let currentDealer = [...dealerCards]

    while (calculateHand(currentDealer) < 17) {
      const res = await axios.get(
        `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`
      )

      currentDealer.push(res.data.cards[0])
    }

    setDealerCards(currentDealer)

    const playerTotal = calculateHand(playerCards)
    const dealerTotal = calculateHand(currentDealer)

    let message = ''

    if (dealerTotal > 21) {
      showResult('win')
    } else if (playerTotal > dealerTotal) {
      showResult('win')
    } else if (dealerTotal > playerTotal) {
      showResult('lose')
    } else {
      showResult('push')
    }

    setGameStarted(false)

  }


  const startGame = async () => {

    setPlayerCards([])
    setDealerCards([])
    const res = await axios.get(
      `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=4`
    )

    const cards = res.data.cards

    setPlayerCards([cards[0], cards[2]])
    const playerHand = [cards[0], cards[2]]

    if (calculateHand(playerHand) === 21) {
      alert("BLACKJACK! 🎉")
    }
    setDealerCards([cards[1], cards[3]])
    setDealerRevealed(false)

    setGameStarted(true)

  }

  useEffect(() => {
    getDeck()
  }, [])




  const calculateHand = (cards) => {
    let total = 0
    let aces = 0

    cards.forEach(card => {
      if (card.value === 'ACE') {
        total += 11
        aces++
      } else if (
        ['KING', 'QUEEN', 'JACK'].includes(card.value)
      ) {
        total += 10
      } else {
        total += Number(card.value)
      }
    })

    while (total > 21 && aces > 0) {
      total -= 10
      aces--
    }

    return total
  }






  return (

    <div className='bg-slate-800 h-screen w-100% flex flex-col gap-10'>
      <div
        id="result-screen"
        className={`
    fixed
    top-0
    left-0
    w-screen
    h-screen
    z-50
    flex
    justify-center
    items-center
    text-8xl
    font-bebas
    tracking-widest
    pointer-events-none
    translate-y-[-100%]
    ${result === 'win'
            ? 'bg-green-300 text-green-900'
            : result === 'lose'
              ? 'bg-yellow-300 text-yellow-900'
              : 'bg-sky-300 text-sky-900'
          }
  `}
      >
        {
          result === 'win'
            ? 'YOU WIN'
            : result === 'lose'
              ? 'YOU LOSE'
              : 'PUSH'
        }
      </div>

      <div className='flex flex-row justify-center items-center h-[5rem] w-full'>
        <h1 className='select-none font-rustic mt-10 text-5xl font-extrabold text-gray-100'>Blackjack</h1>
      </div>

      <div className='flex flex-row justify-self gap-20 items-start p-10 items-top font-mono text-3xl text-blue-200 h-[15rem] w-100%'>
        <h2 className='mr-15 '>Dealer: </h2>






        <div className="flex gap-4">
          {dealerCards.map((card, index) => (

            <Card
              key={index}
              image={card.image}
              hidden={!dealerRevealed && index === 1}
            />



          ))}

        </div>

        <h2 className='mr-15 text-sm'>Dealer Score: {dealerRevealed ? calculateHand(dealerCards) : '?'}  </h2>

      </div>


      <div className='flex flex-row justify-self gap-20 items-start p-10 items-top font-mono text-3xl text-blue-200 h-[15rem] w-100%'>
        <h2 className='mr-15 '>Player: </h2>

        <div className="flex gap-4">
          {playerCards.map((card, index) => (

            <Card
              key={index}
              image={card.image}
            />


          ))}
        </div>

        <h2 className='mr-15 text-sm'>Player Score: {calculateHand(playerCards)}  </h2>
      </div>


      <div className="flex gap-4 justify-center items-center mt-8">
        {!gameStarted ? (
          <button
            onClick={startGame}
            disabled={!deckId}
            className="px-16 py-3 rounded-xl font-bebas text-xl border-2 active:scale-95 bg-emerald-400 hover:bg-black hover:text-emerald-400 cursor-pointer disabled:opacity-50 font-semibold transition-all duration-200 ease-in"
          >
            Deal Cards
          </button>
        ) : (
          <>
            <button
              onClick={hit}
              className="hover:tracking-widest px-16 py-3 rounded-xl bg-purple-300 hover:bg-purple-400 hover:text-amber-100 active:scale-95 cursor-pointer font-bebas text-xl transition-all duration-300 ease-in font-semibold transition"
            >
              Hit
            </button>

            <button
              onClick={stand}
              className="hover:tracking-widest px-16 py-3 rounded-xl bg-amber-400 text-xl font-bebas  hover:bg-gray-900 hover:text-amber-400 transition-all duration-300 ease-in cursor-pointer active:scale-95 font-semibold transition"
            >
              Stand
            </button>
          </>
        )}

        <button
          onClick={getDeck}
          className="font-bebas px-16 py-3 rounded-xl text-xl border-2 active:scale-95 text-cyan-300 bg-zinc-800 hover:bg-cyan-300 hover:text-zinc-700 cursor-pointer font-semibold transition-all duration-200 ease-in"
        >
          New Deck
        </button>
      </div>





    </div>
  )
}

export default App