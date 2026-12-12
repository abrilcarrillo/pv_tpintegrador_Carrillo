import axios from "axios";

const URL = "https://fakestoreapi.com/users";
const STORAGE_CLIENTES = "clientes";

const codificarPassword = (cliente) => {
    const { password, ...datosCliente } = cliente;

    if (password == null) {
        return datosCliente;
    }

    return {
        ...datosCliente,
        passwordCodificada: btoa(password)
    };
};

const guardarClientes = (clientes) => {
    localStorage.setItem(
        STORAGE_CLIENTES,
        JSON.stringify(clientes)
    );
};

const cargarClientesGuardados = () => {
    const datos = localStorage.getItem(STORAGE_CLIENTES);

    if (datos === null) {
        return null;
    }

    const clientes = JSON.parse(datos).map(codificarPassword);

    guardarClientes(clientes);

    return clientes;
};

const cargarClientes = async () => {
    const clientesGuardados = cargarClientesGuardados();

    if (clientesGuardados !== null) {
        return clientesGuardados;
    }

    const respuesta = await axios.get(URL);

    const clientes = respuesta.data.map((cliente) => ({
        ...codificarPassword(cliente),
        disponible: true,
        creadoLocalmente: false
    }));

    guardarClientes(clientes);

    return clientes;
};

const obtenerClientes = async () => {
    const clientes = await cargarClientes();

    return clientes.filter(
        (cliente) => cliente.disponible !== false
    );
};

const obtenerCliente = async (id) => {
    const clientes = await cargarClientes();

    const cliente = clientes.find(
        (cliente) =>
            String(cliente.id) === String(id) &&
            cliente.disponible !== false
    );

    if (!cliente) {
        return null;
    }

    if (cliente.creadoLocalmente) {
        return cliente;
    }

    const respuesta = await axios.get(`${URL}/${id}`);

    return codificarPassword(respuesta.data);
};

const crearCliente = async (cliente) => {
    const clientes = await cargarClientes();

    const respuesta = await axios.post(URL, cliente);
    const idServidor = respuesta.data.id;

    const nuevoId = clientes.length > 0
        ? Math.max(...clientes.map((c) => Number(c.id))) + 1
        : 1;

    const nuevoCliente = {
        ...codificarPassword(cliente),
        id: nuevoId,
        idServidor: idServidor,
        disponible: true,
        creadoLocalmente: true
    };

    clientes.push(nuevoCliente);

    guardarClientes(clientes);

    return nuevoCliente;
};

const eliminarCliente = async (id) => {
    const clientes = await cargarClientes();

    const cliente = clientes.find(
        (c) =>
            String(c.id) === String(id) &&
            c.disponible !== false
    );

    if (!cliente) {
        return null;
    }

    if (!cliente.creadoLocalmente) {
        await axios.delete(`${URL}/${id}`);
    }

    cliente.disponible = false;

    guardarClientes(clientes);

    return cliente;
};

export default {
    obtenerClientes,
    obtenerCliente,
    crearCliente,
    eliminarCliente
};
