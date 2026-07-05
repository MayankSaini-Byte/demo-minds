import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import ParticleCanvas from './components/ParticleCanvas'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SmoothScroll from './components/SmoothScroll'
import TargetCursor from './components/TargetCursor'

import Hero from './pages/Hero'
import Minds from './pages/Minds'
import MindDetail from './pages/MindDetail'
import Events from './pages/Events'
import Blitz from './pages/Blitz'

function App() {
  const location = useLocation()
  
  return (
    <SmoothScroll>
      <TargetCursor />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Hero />} />
          <Route path="/minds" element={<Minds />} />
          <Route path="/minds/:slug" element={<MindDetail />} />
          <Route path="/events" element={<Events />} />
          <Route path="/blitz" element={<Blitz />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </SmoothScroll>
  )
}

export default App
