import axios from 'axios'
import { useState, useEffect } from 'react'


const DisplayWeather = ({ country }) => {
  const [weather, setWeather] = useState(null)

  const lat = country.capitalInfo?.latlng?.[0]
  const lon = country.capitalInfo?.latlng?.[1]
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY

  useEffect(() => {
    if (lat === undefined || lon === undefined) return

    axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    ).then(response => {
      setWeather(response.data)
    })
  }, [lat, lon])

  if (!weather) {
    return <p>Loading weather...</p>
  }

  return (
    <>
      <h2>Weather in {country.capital?.[0]}</h2>
      <p>Temperature: {weather.main.temp} °C</p>
      <p>Condition: {weather.weather[0].description}</p>
      <p>Wind speed: {weather.wind.speed} m/s</p>
    </>
  )
}

const ShowCountry = ({country}) =>{
  return(
    <>
     <h1>{country.name.common}</h1> 
     <p>Capital {country.capital}</p> 
     <p>Area {country.area}</p> 
     <h1>Languages</h1> 
     <ul>
  {Object.values(country.languages).map(language => (
    <li key={language}>{language}</li>
  ))}
</ul>
<img src={country.flags.png} alt={country.flags.alt} width="150"/>
<DisplayWeather country={country}/>
    </>
  )
}


const App = ()=>{
  const [countryName, setCountryName] = useState('')
  const [countries, setCountries] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(null)

  const handleShowCountry = (event) =>{
  setCountryName(event.target.value)
  setSelectedCountry(null)
  }

  useEffect(()=>{
    axios.get('https://studies.cs.helsinki.fi/restcountries/api/all')
    .then(response=> {
      setCountries(response.data)
    })
  }, [])
 
  const countriesToShow = countries.filter(country=>{
   return country.name.common.toLowerCase().includes(countryName.toLowerCase())
  })


  return(
    <>
     find countries <input  value={countryName} onChange={handleShowCountry}/>
     {
  selectedCountry ? (
    <ShowCountry country={selectedCountry} />
  ) : (
    countriesToShow.length > 10 ?
      <p>too many matches, specify another filter</p>
      :
      countriesToShow.length === 1 ?
        <ShowCountry country={countriesToShow[0]} />
        :
        countriesToShow.map(country => (
          <div key={country.name.common}>
            <p>{country.name.common}</p>
            <button onClick={() => setSelectedCountry(country)}>
              show
            </button>
          </div>
        ))
  )
}
    </>
  )
}

export default App;