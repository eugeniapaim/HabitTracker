/* eslint-disable react/jsx-no-undef */
import BarraLateral from './container/BarraLateral'
import { Container, GlobalStyle } from './styles'
import { NavBar } from './container/MenuSup'
import Dashboard from './components/Dashboard'

function App() {
  return (
    <div className="App">
      <GlobalStyle />
      <Container>
        <BarraLateral></BarraLateral>
        <main>
          <NavBar></NavBar>
          <Dashboard />
        </main>
      </Container>
    </div>
  )
}

export default App
