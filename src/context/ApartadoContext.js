import { createContext, useCallback, useContext, useRef, useState } from "react";
import { navigate } from "gatsby";
import styled from "styled-components";
import { Alert } from "@mui/material";
import { APARTADOS, apartadoActivo, leerHistorial } from "../components/apis/apartados";
import generarPDFs from "../components/apis/pdf-email";

// El modo (Fertilidad / Dinero) se deduce SIEMPRE del historial guardado en localStorage,
// así sobrevive a recargas y a "Borrar último".
const ApartadoContext = createContext({
    modo: null,
    aviso: null,
    alternarApartado: () => {},
    sincronizar: () => {},
    descargarPDF: () => {},
    mostrarAviso: () => {},
});

export const ApartadoProvider = ({ children }) => {
    const [modo, setModo] = useState(null);
    const [aviso, setAviso] = useState(null);
    const timer = useRef(null);

    const sincronizar = useCallback(() => setModo(apartadoActivo(leerHistorial())), []);

    // tipo: "success" (verde), "info" (azul) o "error" (rojo)
    const mostrarAviso = useCallback((texto, ms = 2500, tipo = "success") => {
        setAviso({ texto, tipo });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAviso(null), ms);
    }, []);

    // Botón del panel: activa / desactiva el modo (no descarga nada; eso lo hace "Guardar como PDF")
    const alternarApartado = useCallback((key) => {
        const history = leerHistorial();
        const actual = apartadoActivo(history);
        if (actual && actual !== key) history.push(actual); // cierra el otro apartado antes de abrir este
        history.push(key);
        localStorage.setItem("history", JSON.stringify(history));

        const nuevo = apartadoActivo(history);
        setModo(nuevo);

        if (nuevo) {
            mostrarAviso(`Inicio del trabajo de ${APARTADOS[key].nombre}`);
            navigate(APARTADOS[key].ruta);
        } else {
            mostrarAviso(`Fin del trabajo de ${APARTADOS[key].nombre}`);
        }
    }, [mostrarAviso]);

    // "Guardar como PDF": un PDF por cada cosa trabajada (círculo base, Fertilidad, Dinero). Si alguno falla se avisa.
    const descargarPDF = useCallback(async () => {
        const { fallidos } = await generarPDFs();
        if (fallidos.length) mostrarAviso(`No se pudo generar el PDF de: ${fallidos.join(", ")}`, 6000, "error");
    }, [mostrarAviso]);

    return (
        <ApartadoContext.Provider value={{ modo, aviso, alternarApartado, sincronizar, descargarPDF, mostrarAviso }}>
            {children}
        </ApartadoContext.Provider>
    );
};

export const useApartado = () => useContext(ApartadoContext);

// Cartel fijo "Trabajando ..." (igual que "Ramificando") + aviso al abrir/cerrar
export const ApartadoAviso = () => {
    const { modo, aviso } = useApartado();
    return <>
        {modo && <ContainerAlert><Alert severity="info">Trabajando {APARTADOS[modo].nombre}</Alert></ContainerAlert>}
        {aviso && <ContainerAlert><Alert severity={aviso.tipo}>{aviso.texto}</Alert></ContainerAlert>}
    </>;
};

// debajo de los carteles de Ramificando / Legado para no taparlos
const ContainerAlert = styled.div`
  position: absolute;
  left: 20px;
  top: 75px;
  z-index: 999;
`;
