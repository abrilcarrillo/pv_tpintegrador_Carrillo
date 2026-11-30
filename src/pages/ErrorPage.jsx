import '../css/errorpage.css'
import { Link } from 'react-router-dom'

const ErrorPage = () => {
    return (
        <div className="error-page">
            <h1>Error 404</h1>

            <h2>Página no encontrada</h2>

            <p>La página a la que intentás acceder no existe.</p>

            <Link to="/" className="btn btn-primary">
                Volver al inicio
            </Link>
        </div>
    )
}

export default ErrorPage