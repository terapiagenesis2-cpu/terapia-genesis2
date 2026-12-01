import { navigate } from 'gatsby';
import styled from 'styled-components';
import { useApartado } from '../../context/ApartadoContext';
import { APARTADOS, usarIconoRespaldo } from '../apis/apartados';

// Caja de botones de abajo a la izquierda: Quantum Raíz y, trabajando Fertilidad / Dinero desde círculo base,
// la esfera para volver al apartado. En una misma fila para que queden alineados (121x122, como el SVG de Quantum Raíz).
//   conQuantum: muestra Quantum Raíz (páginas finales y páginas de los apartados)
//   enApartado: la página es de Fertilidad / Dinero -> no hace falta la esfera para volver (ya estás ahí)
//   enQuantumRaiz: la página ES Quantum Raíz (círculo base con las 7 fuentes) -> no hace falta su botón
// En círculo base con una terapia activa se muestran los dos juntos (salvo Quantum Raíz estando en Quantum Raíz).
export const BotonesVolver = ({ conQuantum = true, enApartado = false, enQuantumRaiz = false }) => {
    const { modo } = useApartado();
    const mostrarEsfera = !!modo && !enApartado;
    const mostrarQuantum = (conQuantum || mostrarEsfera) && !enQuantumRaiz;
    if (!mostrarQuantum && !mostrarEsfera) return null;
    return (
        <Caja>
            {mostrarQuantum && (
                <Boton onClick={() => navigate('/circulo-base')} title="Quantum Raíz">
                    <img src="/genesis-assets/quantum-raiz.svg" alt="Quantum Raiz" />
                </Boton>
            )}
            {mostrarEsfera && (
                <Boton onClick={() => navigate(APARTADOS[modo].ruta)} title={`Volver a ${APARTADOS[modo].nombre}`}>
                    {/* mismo SVG que Quantum Raíz sin la casa ni el texto, con el anillo en los colores del fondo
                        del apartado (esfera-fertilidad.svg / esfera-dinero.svg); el logo y el nombre van en sus lugares */}
                    <img src={`/genesis-assets/esfera-${modo}.svg`} alt="" />
                    <Logo src={APARTADOS[modo].icono} onError={usarIconoRespaldo} alt="" />
                    <Nombre>{APARTADOS[modo].nombreCorto}</Nombre>
                </Boton>
            )}
        </Caja>
    );
};

const Caja = styled.div`
    position: fixed;
    bottom: 20px;
    left: 20px;
    z-index: 1000;
    display: flex;
    align-items: flex-end;
    gap: 10px;

    /* pantallas angostas: la esfera arriba de Quantum Raíz, así no tapa anterior/siguiente (abajo al centro) */
    @media (max-width: 700px) {
        flex-direction: column-reverse;
        align-items: flex-start;
    }
`;

const Boton = styled.div`
    position: relative;
    width: 121px;
    height: 122px;
    cursor: pointer;

    img:first-child {
        display: block;
        width: 121px;
        height: 122px;
    }

    &:hover {
        filter: brightness(1.1);
    }
`;

// posiciones medidas sobre quantum-raiz.svg (lienzo 121x122): casa en (45.1, 32.8) de 28.2x28.2, texto en y=69.7 de 9px
const Logo = styled.img`
    position: absolute;
    left: 45.1px;
    top: 32.8px;
    width: 28.2px;
    height: 28.2px;
    object-fit: contain;
    filter: brightness(0) invert(1);
    pointer-events: none;
`;

const Nombre = styled.span`
    position: absolute;
    left: 0;
    width: 118.46px; /* centrado en el círculo (centro x = 59.23) */
    top: 68.7px;
    height: 11px;
    line-height: 11px;
    text-align: center;
    color: white;
    font-family: 'Inter', sans-serif;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    pointer-events: none;
`;
