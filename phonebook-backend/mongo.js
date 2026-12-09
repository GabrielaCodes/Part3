
const mongoose = require('mongoose')

const password = process.argv[2]


if (!password) {
  console.log('Please provide a password')
  process.exit(1)
}

const url = `mongodb+srv://gabbybfernandez_db_user:${encodeURIComponent(password)}@cluster0.pdpwoqv.mongodb.net/phonebook?retryWrites=true&w=majority`

const personSchema = new mongoose.Schema({
  name: String,
  number: String
})

const Person = mongoose.model('Person', personSchema)

const main = async () => {
  try {
    await mongoose.connect(url)

    const args = process.argv.slice(2)

    if (args.length === 1) {
      const persons = await Person.find({})

      console.log('phonebook:')

      persons.forEach(person => {
        console.log(`${person.name} ${person.number}`)
      })
    } else if (args.length === 3) {
      const person = new Person({
        name: args[1],
        number: args[2]
      })

      await person.save()

      console.log(`added ${person.name} number ${person.number} to phonebook`)
    } else {
      console.log('Please provide a password, name and number')
    }
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await mongoose.connection.close()
  }
}

main()
