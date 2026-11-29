import Experience from './experience/Experience'
import LoadingScreen from './ui/LoadingScreen'
import HUD from './ui/HUD'
import DivineInfoPanel from './ui/DivineInfoPanel'
import MeditationOverlay from './ui/MeditationOverlay'

export default function App() {
  return (
    <>
      <Experience />
      <HUD />
      <DivineInfoPanel />
      <MeditationOverlay />
      <LoadingScreen />
    </>
  )
}
