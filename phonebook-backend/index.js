
const express = require('express')
const morgan = require('morgan')
const path = require('path')

const app = express()

app.use(express.json())
app.use(morgan('tiny'))

let persons = [
  { id: '1', name: 'Arto Hellas', number: '040-123456' },
  { id: '2', name: 'Ada Lovelace', number: '39-44-5323523' },
  { id: '3', name: 'Dan Abramov', number: '12-43-234345' },
  { id: '4', name: 'Mary Poppendieck', number: '39-23-6423122' }
]

// Exercise 3.1
app.get('/api/persons', (request, response) => {
  response.json(persons)
})

// Exercise 3.2
app.get('/info', (request, response) => {
  response.send(`
    <p>Phonebook has info for ${persons.length} people</p>
    <p>${new Date()}</p>
  `)
})

// Exercise 3.3
app.get('/api/persons/:id', (request, response) => {
  const person = persons.find(person => person.id === request.params.id)

  if (person) {
    response.json(person)
  } else {
    response.status(404).end()
  }
})

// Exercise 3.4
app.delete('/api/persons/:id', (request, response) => {
  const person = persons.find(person => person.id === request.params.id)

  if (person) {
    persons = persons.filter(person => person.id !== request.params.id)
    response.status(204).end()
  } else {
    response.status(404).end()
  }
})

// Exercise 3.5 and 3.6
app.post('/api/persons', (request, response) => {
  const body = request.body

  if (!body.name || !body.number) {
    return response.status(400).json({
      error: 'name or number is missing'
    })
  }

  const existingPerson = persons.find(
    person => person.name === body.name
  )

  if (existingPerson) {
    return response.status(400).json({
      error: 'name must be unique'
    })
  }

  const person = {
    id: String(Math.floor(Math.random() * 100000000)),
    name: body.name,
    number: body.number
  }

  persons.push(person)
  response.status(201).json(person)
})

// Exercise 3.11: Serve frontend production build
app.use(express.static('dist'))



const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
