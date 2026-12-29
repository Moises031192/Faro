// Arranca la web de documentación: mira la dirección, carga su página y la dibuja dentro del layout.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Contenido, Layout } from './layout'
import { paginaDe } from './layout/paginas'
import './tema/tema.css'

const pagina = paginaDe(window.location.pathname)
const Pagina = pagina && (await pagina.cargar()).default

document.title = pagina ? pagina.tituloDePestana : 'No existe esta página · Faro DS'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Layout ruta={pagina?.ruta}>
      <Contenido Pagina={Pagina} />
    </Layout>
  </StrictMode>,
)
