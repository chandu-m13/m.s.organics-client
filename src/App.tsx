import { Suspense } from 'react'
import './App.css'
import { useRoutes } from 'react-router-dom'
import { routes } from './routes'
import { Toaster } from 'react-hot-toast'

function App() {
  const element = useRoutes(routes);

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <Suspense fallback={<div>Loading....</div>}> {element} </Suspense>
    </>
  )
}

export default App
