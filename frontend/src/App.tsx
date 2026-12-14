import { Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Download } from './pages/Download'
import { DocPageRoute } from './pages/Docs'
import { DocsOverview } from './pages/DocsOverview'
import { PackagePage, PackagesIndex } from './pages/PackagePage'
import { ObsidianHome } from './pages/Obsidian'
import { Community, Learn, NotFound } from './pages/Simple'

export function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/download" element={<Download />} />
        <Route path="/docs" element={<DocsOverview />} />
        <Route path="/docs/:slug" element={<DocPageRoute book="docs" />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/packages" element={<PackagesIndex />} />
        <Route path="/packages/*" element={<PackagePage />} />
        <Route path="/obsidian" element={<ObsidianHome />} />
        <Route path="/obsidian/:slug" element={<DocPageRoute book="obsidian" />} />
        <Route path="/community" element={<Community />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}
