import Experience from './experience/Experience'
import LoadingScreen from './ui/LoadingScreen'
import HUD from './ui/HUD'
import DivineInfoPanel from './ui/DivineInfoPanel'

export default function App() {
  return (
    <>
      <Experience />
      <HUD />
      <DivineInfoPanel />
      <LoadingScreen />
    </>
  )
}
