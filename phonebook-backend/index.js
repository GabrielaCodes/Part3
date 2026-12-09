
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const config = require('./utils/config')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.json())

// GET: Fetch all persons
app.get('/api/persons', async (request, response, next) => {
  try {
    const persons = await Person.find({})
    response.json(persons)
  } catch (error) {
    next(error)
  }
})

// GET: Fetch one person by ID
app.get('/api/persons/:id', async (request, response, next) => {
  try {
    const person = await Person.findById(request.params.id)

    if (person) {
      response.json(person)
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// POST: Add a new person
app.post('/api/persons', async (request, response, next) => {
  try {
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
  } catch (error) {
    next(error)
  }
})

// PUT: Update an existing person
app.put('/api/persons/:id', async (request, response, next) => {
  try {
    const body = request.body

    const updatedPerson = await Person.findByIdAndUpdate(
      request.params.id,
      {
        name: body.name,
        number: body.number
      },
      {
        new: true,
        runValidators: true,
        context: 'query'
      }
    )

    if (updatedPerson) {
      response.json(updatedPerson)
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// DELETE: Remove a person
app.delete('/api/persons/:id', async (request, response, next) => {
  try {
    const deletedPerson = await Person.findByIdAndDelete(
      request.params.id
    )

    if (deletedPerson) {
      response.status(204).end()
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// GET: Phonebook information
app.get('/info', async (request, response, next) => {
  try {
    const count = await Person.countDocuments({})

    response.send(`
      <p>Phonebook has info for ${count} people</p>
      <p>${new Date()}</p>
    `)
  } catch (error) {
    next(error)
  }
})

// Serve frontend production build
app.use(express.static(path.join(__dirname, 'dist')))

// Unknown endpoint middleware
const unknownEndpoint = (request, response) => {
  response.status(404).json({
    error: 'unknown endpoint'
  })
}

app.use(unknownEndpoint)

// Error handler middleware
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).json({
      error: 'malformatted id'
    })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({
      error: error.message
    })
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
