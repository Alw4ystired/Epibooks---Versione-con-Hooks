import { useState, useEffect } from 'react'
import { Form, Button, Alert, ListGroup, Badge, Spinner } from 'react-bootstrap'
import { COMMENTS_URL, authHeaders } from '../config'
import '../CommentArea.css'

const statoForm = { comment: '', rate: '1' }

const CommentArea = ({ libro }) => {
  const [commenti, setCommenti] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [errore, setErrore] = useState(null)
  const [inviato, setInviato] = useState(false)
  const [nuovo, setNuovo] = useState(statoForm)

  const asin = libro?.asin // undefined finché non clicchi un libro

  // parte al montaggio e ogni volta che cambia asin (al posto di didMount + didUpdate)
  useEffect(() => {
    // libro nuovo: svuoto tutto, così non si vedono i dati del precedente
    setCommenti([])
    setNuovo(statoForm)
    setInviato(false)
    setErrore(null)

    if (!asin) return // nessun libro selezionato: niente fetch

    const controller = new AbortController()

    const carica = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(COMMENTS_URL + asin, {
          headers: authHeaders(),
          signal: controller.signal,
        })
        if (response.status === 401) throw new Error('token non valido o scaduto')
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        setCommenti(await response.json())
      } catch (err) {
        // AbortError non è un errore vero: l'abbiamo annullata noi
        if (err.name !== 'AbortError') {
          setErrore(`Errore nel caricamento: ${err.message}`)
        }
      } finally {
        // se è stata annullata, sta già caricando il libro nuovo: non toccare isLoading
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    carica()

    // cleanup: annulla la richiesta se cambi libro prima che finisca
    return () => controller.abort()
  }, [asin])

  // un solo handler per testo e valutazione: usa il name del campo
  const handleChange = (e) => {
    const { name, value } = e.target
    setNuovo((prev) => ({ ...prev, [name]: value }))
    setInviato(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrore(null)
    setInviato(false)
    try {
      const response = await fetch(COMMENTS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          comment: nuovo.comment,
          rate: Number(nuovo.rate),
          elementId: asin,
        }),
      })
      if (response.status === 401) throw new Error('token non valido o scaduto')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const salvato = await response.json()
      // aggiorna senza mutare e svuota il form
      setCommenti((prev) => [...prev, salvato])
      setNuovo(statoForm)
      setInviato(true)
    } catch (err) {
      setErrore(`Invio non riuscito: ${err.message}`)
    }
  }

  const eliminaCommento = async (id) => {
    setErrore(null)
    setInviato(false)
    try {
      const response = await fetch(COMMENTS_URL + id, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (response.status === 401) throw new Error('puoi eliminare solo le tue recensioni')
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setCommenti((prev) => prev.filter((c) => c._id !== id))
    } catch (err) {
      setErrore(`Eliminazione non riuscita: ${err.message}`)
    }
  }

  // return anticipato DOPO tutti gli hook: mai prima (regole degli hook)
  if (!libro) {
    return (
      <p className="small text-secondary">
        Seleziona un libro per leggerne le recensioni.
      </p>
    )
  }

  return (
    <div className="comment-area">
      <h6 className="fw-semibold mb-3">Recensioni · {libro.title}</h6>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-2" controlId="comment">
          <Form.Label className="small">Recensione</Form.Label>
          <Form.Control
            name="comment"
            size="sm"
            placeholder="Inserisci qui il testo"
            value={nuovo.comment}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-2" controlId="rate">
          <Form.Label className="small">Valutazione</Form.Label>
          <Form.Select
            name="rate"
            size="sm"
            value={nuovo.rate}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Button type="submit" size="sm">Invia</Button>
      </Form>

      {inviato && (
        <Alert variant="success" className="mt-3 mb-0 py-2 small">
          Recensione inviata!
        </Alert>
      )}
      {errore && (
        <Alert variant="danger" className="mt-3 mb-0 py-2 small">
          {errore}
        </Alert>
      )}

      <h6 className="mt-3 small fw-semibold">Recensioni</h6>

      {isLoading && (
        <Spinner animation="border" size="sm" role="status">
          <span className="visually-hidden">Caricamento...</span>
        </Spinner>
      )}

      {!isLoading && !errore && commenti.length === 0 && (
        <p className="small text-secondary mb-0">Ancora nessuna recensione.</p>
      )}

      {commenti.length > 0 && (
        <ListGroup>
          {commenti.map((c) => (
            <ListGroup.Item
              key={c._id}
              className="d-flex align-items-center gap-2 small"
            >
              <Badge bg="warning" text="dark">{c.rate}</Badge>
              <div className="flex-grow-1">
                <div>{c.comment}</div>
                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                  {c.author}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => eliminaCommento(c._id)}
              >
                Elimina
              </Button>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </div>
  )
}

export default CommentArea