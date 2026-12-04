import About from "./components/About"
import Blog from "./components/Blogs"
import CTA from "./components/CTA"
import Footer from "./components/Footer"
import Hero from "./components/Hero"
import HowIDesign from "./components/HowIDesign"
import Nav from "./components/Nav"
import Works from "./components/Works"


function App() {
  

  return (
    <div className="min-h-screen w-full">
    <Nav/>
     <main >
        <Hero />
        <About />
        <Works />
        <HowIDesign/>
        <Blog/>
        <CTA />
        <Footer/>
        
      </main>
    
    </div>
  )
}

export default App
