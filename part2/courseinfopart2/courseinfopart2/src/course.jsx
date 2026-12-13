const Header = ({course})=>{
  return(
    <>
     <h1>{course.name}</h1>
    </>
  )
}

const Part = ({part}) => {
 return(
  <p>{part.name} {part.exercises}</p>
 )
}

const Content = ({parts}) =>{
  return(
    <>
    {parts.map((part)=>(
      <Part key={part.id} part={part}/>
    ))}
    </>
  )
}

const Total = ({parts}) =>{
  const total = parts.reduce((sum, part) =>{
    return sum + part.exercises
  },0)
  return(
    <>
     <p>Number of exercises {total}</p>
    </>
  )
}

const Course = ({course}) =>{
  return(
    <>
    <Header course={course} />
    <Content parts={course.parts}/>
    <Total parts={course.parts}/>
    </>
  )
}

export default Course;