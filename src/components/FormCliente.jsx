import '../css/formcliente.css';
import { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import clientesService from "../services/clientesService";

const FormCliente = ({ onClienteCreado }) => {

    const [formulario, setFormulario] = useState({
        nombre: "",
        apellido: "",
        email: "",
        telefono: "",
        ciudad: ""
    });

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [camposModificados, setCamposModificados] = useState({});

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });

        setCamposModificados({
            ...camposModificados,
            [name]: true
        });

        setError("");
    };

    const validar = () => {
        const { nombre, apellido, email, telefono, ciudad } = formulario;

        return {
            nombre: [
                {
                    mensaje: "El nombre es obligatorio",
                    valido: nombre.trim() !== ""
                },
                {
                    mensaje: "Mínimo 3 caracteres",
                    valido: nombre.trim().length >= 3
                },
                {
                    mensaje: "Solo letras y espacios",
                    valido: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(nombre)
                }
            ],

            apellido: [
                {
                    mensaje: "El apellido es obligatorio",
                    valido: apellido.trim() !== ""
                },
                {
                    mensaje: "Mínimo 3 caracteres",
                    valido: apellido.trim().length >= 3
                },
                {
                    mensaje: "Solo letras y espacios",
                    valido: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(apellido)
                }
            ],

            email: [
                {
                    mensaje: "El email es obligatorio",
                    valido: email.trim() !== ""
                },
                {
                    mensaje: "Ingrese un email con formato válido",
                    valido: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)
                }
            ],

            telefono: [
                {
                    mensaje: "El teléfono es obligatorio",
                    valido: telefono.trim() !== ""
                },
                {
                    mensaje: "Solo números",
                    valido: /^[0-9]+$/.test(telefono)
                },
                {
                    mensaje: "Mínimo 7 dígitos",
                    valido: telefono.length >= 7
                }
            ],

            ciudad: [
                {
                    mensaje: "La ciudad es obligatoria",
                    valido: ciudad.trim() !== ""
                },
                {
                    mensaje: "Mínimo 2 caracteres",
                    valido: ciudad.trim().length >= 2
                },
                {
                    mensaje: "Solo letras y espacios",
                    valido: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(ciudad)
                }
            ]
        };
    };

    const validaciones = validar();

    const campoValido = (campo) => {
        return validaciones[campo].every((regla) => regla.valido);
    };

    const mostrarValidaciones = (campo) => {
    if (!camposModificados[campo] || campoValido(campo)) {
        return null;
    }

    const reglasPendientes = validaciones[campo].filter(
        (regla) => !regla.valido
    );

    if (!formulario[campo].trim()) {
        return (
            <div className="validaciones-campo">
                <div className="regla-invalida">
                    ✗ {reglasPendientes[0].mensaje}
                </div>
            </div>
        );
    }

    return (
        <div className="validaciones-campo">
            {reglasPendientes.map((regla, index) => (
                <div
                    key={index}
                    className="regla-invalida"
                >
                    ✗ {regla.mensaje}
                </div>
            ))}
        </div>
    );
};

    const manejarSubmit = async (e) => {

        e.preventDefault();

        setMensaje("");
        setError("");

        setCamposModificados({
            nombre: true,
            apellido: true,
            email: true,
            telefono: true,
            ciudad: true
        });

        const formularioValido = Object.keys(formulario).every(
            (campo) => campoValido(campo)
        );

        if (!formularioValido) {
            return;
        }

        const { nombre, apellido, email, telefono, ciudad } = formulario;

        const nuevoCliente = {
            email: email.trim(),
            username: nombre.toLowerCase().replace(/\s/g, ""),
            password: "1234",
            name: {
                firstname: nombre.trim(),
                lastname: apellido.trim()
            },
            address: {
                city: ciudad.trim()
            },
            phone: telefono.trim()
        };

        try {

            setLoading(true);

            const respuesta = await clientesService.crearCliente(nuevoCliente);

            setMensaje(`Cliente creado correctamente. ID: ${respuesta.id}`);

            setTimeout(() => {
                setMensaje("");
            }, 3000);

            setFormulario({
                nombre: "",
                apellido: "",
                email: "",
                telefono: "",
                ciudad: ""
            });

            setCamposModificados({});

            onClienteCreado?.(respuesta);

        } catch {
            setError("Ocurrió un error al crear el cliente.");
        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="formulario-cliente">

            <h3>Nuevo Cliente</h3>

            <Form onSubmit={manejarSubmit}>

                <Form.Group className="mb-3">

                    <Form.Label>Nombre</Form.Label>

                    <Form.Control
                        type="text"
                        name="nombre"
                        value={formulario.nombre}
                        onChange={manejarCambio}
                        isValid={camposModificados.nombre && campoValido("nombre")}
                        isInvalid={camposModificados.nombre && !campoValido("nombre")}
                    />

                    {mostrarValidaciones("nombre")}

                </Form.Group>

                <Form.Group className="mb-3">

                    <Form.Label>Apellido</Form.Label>

                    <Form.Control
                        type="text"
                        name="apellido"
                        value={formulario.apellido}
                        onChange={manejarCambio}
                        isValid={camposModificados.apellido && campoValido("apellido")}
                        isInvalid={camposModificados.apellido && !campoValido("apellido")}
                    />

                    {mostrarValidaciones("apellido")}

                </Form.Group>

                <Form.Group className="mb-3">

                    <Form.Label>Email</Form.Label>

                    <Form.Control
                        type="text"
                        name="email"
                        value={formulario.email}
                        onChange={manejarCambio}
                        isValid={camposModificados.email && campoValido("email")}
                        isInvalid={camposModificados.email && !campoValido("email")}
                    />

                    {mostrarValidaciones("email")}

                </Form.Group>

                <Form.Group className="mb-3">

                    <Form.Label>Teléfono</Form.Label>

                    <Form.Control
                        type="text"
                        name="telefono"
                        value={formulario.telefono}
                        onChange={manejarCambio}
                        isValid={camposModificados.telefono && campoValido("telefono")}
                        isInvalid={camposModificados.telefono && !campoValido("telefono")}
                    />

                    {mostrarValidaciones("telefono")}

                </Form.Group>

                <Form.Group className="mb-3">

                    <Form.Label>Ciudad</Form.Label>

                    <Form.Control
                        type="text"
                        name="ciudad"
                        value={formulario.ciudad}
                        onChange={manejarCambio}
                        isValid={camposModificados.ciudad && campoValido("ciudad")}
                        isInvalid={camposModificados.ciudad && !campoValido("ciudad")}
                    />

                    {mostrarValidaciones("ciudad")}

                </Form.Group>

                <Button
                    variant="primary"
                    type="submit"
                    disabled={loading}
                >

                    {loading ? <Spinner size="sm" /> : "Guardar Cliente"}

                </Button>

            </Form>

            {mensaje && (
                <Alert className="mt-3" variant="success">
                    {mensaje}
                </Alert>
            )}

            {error && (
                <Alert className="mt-3" variant="danger">
                    {error}
                </Alert>
            )}

        </div>

    );
};

export default FormCliente;
