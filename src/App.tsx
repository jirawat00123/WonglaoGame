import { useState } from 'react'
import Home from './components/Home'
import WheelGame from './components/WheelGame'

type Screen = 'home' | 'wheel'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  return screen === 'home'
    ? <Home onPlayWheel={() => setScreen('wheel')} />
    : <WheelGame onExit={() => setScreen('home')} />
}
