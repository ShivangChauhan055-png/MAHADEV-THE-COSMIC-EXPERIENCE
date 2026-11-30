import Experience from './experience/Experience'
import LoadingScreen from './ui/LoadingScreen'
import HUD from './ui/HUD'
import DivineInfoPanel from './ui/DivineInfoPanel'
import MeditationOverlay from './ui/MeditationOverlay'
import NaadPanel from './ui/NaadPanel'
import ErrorBoundary from './ui/ErrorBoundary'

export default function App() {
  return (
    <ErrorBoundary>
      <Experience />
      <HUD />
      <NaadPanel />
      <DivineInfoPanel />
      <MeditationOverlay />
      <LoadingScreen />
    </ErrorBoundary>
  )
}
