
import { useState, useEffect } from 'react'
import phoneService from './services/backend'
import Notification from './components/notification'

const Filter = ({ filteredName, handleFilterContact }) => {
  return (
    <>
      <p>filter shown with</p>
      <input
        value={filteredName}
        onChange={handleFilterContact}
      />
    </>
  )
}

const PersonForm = ({
  addName,
  newName,
  handleContactChange,
  newNumber,
  handleNumberChange
}) => {
  return (
    <form onSubmit={addName}>
      <div>
        name: <input
          value={newName}
          onChange={handleContactChange}
        />
      </div>

      <div>
        number: <input
          value={newNumber}
          onChange={handleNumberChange}
        />
      </div>

      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Person = ({ person, deletePerson }) => {
  return (
    <p>
      {person.name} {person.number}
      <button onClick={() => deletePerson(person)}>
        delete
      </button>
    </p>
  )
}

const Persons = ({ personsToShow, deletePerson }) => {
  return (
    <>
      {personsToShow.map(person => (
        <Person
          key={person.id}
          person={person}
          deletePerson={deletePerson}
        />
      ))}
    </>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filteredName, setFilteredName] = useState('')
  const [message, setMessage] = useState('')
  const [notificationType, setNotificationType] = useState('')

  const showNotification = (text, type) => {
    setMessage(text)
    setNotificationType(type)

    setTimeout(() => {
      setMessage('')
    }, 5000)
  }

  const addName = (event) => {
    event.preventDefault()

    if (newName.trim() === '') return

    const personObject = {
      name: newName.trim(),
      number: newNumber
    }

    const person = persons.find(
      person => person.name.toLowerCase() === newName.trim().toLowerCase()
    )

    if (person) {
      const result = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )

      if (result) {
        const changedPerson = {
          ...person,
          number: newNumber
        }

        phoneService.update(person.id, changedPerson)
          .then(returnedPerson => {
            setPersons(prevPersons =>
              prevPersons.map(p =>
                p.id === person.id ? returnedPerson : p
              )
            )

            setNewName('')
            setNewNumber('')

            showNotification(
              `Updated ${returnedPerson.name}`,
              'success'
            )
          })
          .catch(error => {
            showNotification(
              `Information of ${person.name} has already been removed from server`,
              'error'
            )

            setPersons(prevPersons =>
              prevPersons.filter(p => p.id !== person.id)
            )
          })
      }

      return
    }

    phoneService.create(personObject)
      .then(returnedPerson => {
        setPersons(prevPersons =>
          prevPersons.concat(returnedPerson)
        )

        setNewName('')
        setNewNumber('')

        showNotification(
          `Added ${returnedPerson.name}`,
          'success'
        )
      })
      .catch(error => {
        showNotification(
          'Failed to add contact',
          'error'
        )
      })
  }

  const handleContactChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterContact = (event) => {
    setFilteredName(event.target.value)
  }

  useEffect(() => {
    phoneService.getAll().then(initialContact => {
      setPersons(initialContact)
    })
  }, [])

  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filteredName.toLowerCase())
  )

  const deletePerson = (person) => {
    if (window.confirm(`Delete ${person.name}?`)) {
      phoneService.remove(person.id)
        .then(() => {
          setPersons(prevPersons =>
            prevPersons.filter(p => p.id !== person.id)
          )

          showNotification(
            `Deleted ${person.name}`,
            'success'
          )
        })
        .catch(error => {
          showNotification(
            `Information of ${person.name} has already been removed from server`,
            'error'
          )

          setPersons(prevPersons =>
            prevPersons.filter(p => p.id !== person.id)
          )
        })
    }
  }

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification
        message={message}
        type={notificationType}
      />

      <Filter
        filteredName={filteredName}
        handleFilterContact={handleFilterContact}
      />

      <PersonForm
        addName={addName}
        newName={newName}
        handleContactChange={handleContactChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />

      <h2>Numbers</h2>

      <Persons
        personsToShow={personsToShow}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App
