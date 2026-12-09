const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const config = require('./utils/config')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.json())

// GET: Fetch all persons from MongoDB
app.get('/api/persons', async (request, response) => {
  const persons = await Person.find({})
  response.json(persons)
})

// POST: Save a new person to MongoDB
app.post('/api/persons', async (request, response) => {
  const body = request.body

  if (!body.name || !body.number) {
    return response.status(400).json({
      error: 'name or number missing'
    })
  }

  const person = new Person({
    name: body.name,
    number: body.number
  })

  const savedPerson = await person.save()

  response.status(201).json(savedPerson)
})

// Info route
app.get('/info', async (request, response) => {
  const persons = await Person.find({})

  response.send(`
    <p>Phonebook has info for ${persons.length} people</p>
    <p>${new Date()}</p>
  `)
})

// Unknown endpoint
const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

// Error handler
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  next(error)
}

app.use(errorHandler)

// Connect to MongoDB and start server
mongoose.connect(config.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB')

    app.listen(config.PORT, () => {
      console.log(`Server running on port ${config.PORT}`)
    })
  })
  .catch(error => {
    console.error('Error connecting to MongoDB:', error.message)
  })