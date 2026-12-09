import { Component } from 'react'
import { Container, Row, Col } from 'react-bootstrap'
import MyNav from './components/MyNav'
import Welcome from './components/Welcome'
import Books from './components/Books'
import CommentArea from './components/CommentArea'
import MyFooter from './components/MyFooter'

class App extends Component  {

   state = {
    selezionato: null, // libro cliccato, condiviso tra Books e CommentArea
  }

  seleziona = (libro) => {
    this.setState({ selezionato: libro })
  }

 render() {
    const { selezionato } = this.state

    return (
      <>
        <MyNav />
        <Welcome />
        <Container>
          <Row className="g-4">
            <Col md={8}>
              <Books selezionato={selezionato} onSeleziona={this.seleziona} />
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
}

export default App