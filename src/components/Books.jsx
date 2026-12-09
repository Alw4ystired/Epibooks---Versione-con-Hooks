import { useState } from 'react'
import { Row, Col, Card, ButtonGroup, Button, Form, Alert } from 'react-bootstrap'
import fantasy from '../data/fantasy.json'
import Search from './Search'
import Select from './Select'

// fuori dal componente: non cambiano mai
const ordinamenti = [
  { id: 'alfabetico', label: 'Ordine Alfabetico' },
  { id: 'crescente', label: 'Prezzo Crescente' },
  { id: 'decrescente', label: 'Prezzo Decrescente' },
]

const euro = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
})

// funzione pura fuori dal componente: riceve i dati, restituisce un array nuovo
const filtraEOrdina = (libri, filtri, ordine) => {
  const testo = filtri.titolo.trim().toLowerCase()

  const filtrati = libri.filter((libro) => {
    const titoloOk = libro.title.toLowerCase().includes(testo)
    const prezzoOk = filtri.prezzoMax === '' || libro.price <= Number(filtri.prezzoMax)
    return titoloOk && prezzoOk
  })

  if (ordine === 'crescente') {
    return filtrati.toSorted((a, b) => a.price - b.price)
  }
  if (ordine === 'decrescente') {
    return filtrati.toSorted((a, b) => b.price - a.price)
  }
  return filtrati.toSorted((a, b) => a.title.localeCompare(b.title, 'it'))
}

const Books = ({ selezionato, onSeleziona }) => {
  const [ordine, setOrdine] = useState('alfabetico')
  const [filtri, setFiltri] = useState({ titolo: '', prezzoMax: '' })

  // un solo handler per Search e Select: usa il name dell'input
  const handleChange = (e) => {
    const { name, value } = e.target
    // il setter RIMPIAZZA lo state: lo spread copia l'altro campo
    setFiltri((prev) => ({ ...prev, [name]: value }))
  }

  // invio con Enter: niente ricarica della pagina
  const handleSubmit = (e) => {
    e.preventDefault()
  }

  // calcolato a ogni render: non va nello state
  const libri = filtraEOrdina(fantasy, filtri, ordine)

  return (
    <>
      <Form onSubmit={handleSubmit} className="mb-3">
        <Row className="g-3">
          <Col md={8}>
            <Search value={filtri.titolo} onChange={handleChange} />
          </Col>
          <Col md={4}>
            <Select value={filtri.prezzoMax} onChange={handleChange} />
          </Col>
        </Row>
      </Form>

      <ButtonGroup className="mb-3">
        {ordinamenti.map((o) => (
          <Button
            key={o.id}
            size="sm"
            variant={ordine === o.id ? 'dark' : 'outline-dark'}
            onClick={() => setOrdine(o.id)}
          >
            {o.label}
          </Button>
        ))}
      </ButtonGroup>

      <p className="small text-secondary">
        {libri.length} {libri.length === 1 ? 'libro trovato' : 'libri trovati'}
      </p>

      {libri.length === 0 && (
        <Alert variant="light">Nessun libro corrisponde alla ricerca.</Alert>
      )}

      <Row xs={1} sm={2} lg={3} className="g-3">
        {libri.map((libro) => {
          const attivo = selezionato?.asin === libro.asin
          return (
            <Col key={libro.asin}>
              <Card
                className={`h-100 ${attivo ? 'border-2' : ''}`}
                style={{
                  cursor: 'pointer',
                  borderColor: attivo ? '#8b1a1a' : undefined,
                }}
                onClick={() => onSeleziona(libro)}
              >
                <Card.Img
                  variant="top"
                  src={libro.img}
                  alt={libro.title}
                  style={{ height: 350, objectFit: 'cover' }}
                />
                <Card.Body>
                  <Card.Title className="fs-6 fw-normal">{libro.title}</Card.Title>
                  <Card.Text className="small">{euro.format(libro.price)}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          )
        })}
      </Row>
    </>
  )
}

export default Books