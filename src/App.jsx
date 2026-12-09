import { useState } from 'react'
import { Container, Row, Col } from 'react-bootstrap'
import MyNav from './components/MyNav'
import Welcome from './components/Welcome'
import Books from './components/Books'
import CommentArea from './components/CommentArea'
import MyFooter from './components/MyFooter'

const App = () => {
  // libro cliccato, condiviso tra Books e CommentArea (state lifting)
  const [selezionato, setSelezionato] = useState(null)

  return (
    <>
      <MyNav />
        <Welcome />
        <Container>
          <Row className="g-4">
            <Col md={8}>
              <Books selezionato={selezionato} onSeleziona={setSelezionato} />
            </Col>
            <Col md={4}>
              <CommentArea libro={selezionato} />
            </Col>
          </Row>
        </Container>
        <MyFooter />
      </>
    )
  }

export default App