import styled from 'styled-components';
import ResponsiveText from "../apis/ResponsiveText";
import Buttons from "../Buttons";
import { useState } from "react";
import { navigate } from "gatsby";
import { Alert, TextField, ThemeProvider, createTheme } from "@mui/material";
import LoginCheck from "../login/LoginCheck";
import { Background } from "../Commons";
import historySave, { guardarTextoEnHistorial } from "../navigation/History";
import { useApartado } from "../../context/ApartadoContext";
import { APARTADOS } from "../apis/apartados";

const createdPages = require('../../../../createdPages.json');

const PetalosTemplate = ({ pageContext }) => {
    const [isTextFieldFocused, setIsTextFieldFocused] = useState(false);
    const { linkName, title, image, iconCenter, imagenCentro, noNumber, titlePage, tipo, apartado } = pageContext
    // interferencias, oraciones y árbol genealógico: solo se leen, no van al historial (ni al PDF)
    const soloLectura = ["interferencia", "oracion", "arbol"].includes(tipo);
    // oraciones: sin sesión cargada se sigue con el Ho'oponopono y los datos del paciente; con sesión, a Quantum Raíz
    const continuar = () => navigate(localStorage.getItem("paciente") ? "/circulo-base" : "/intro-text5D", { state: { paso: 1 } });
    // la Caja mágica de cada Quantum no es una opción de la rueda: se abre desde el panel lateral
    const subPetalos = pageContext.subPetalos.filter(p => !p.cajaMagica);
    const linksCaja = pageContext.subPetalos.filter(p => p.cajaMagica).map(p => `circulo-base/${p.linkName}`);
    const [showAlert, setShowAlert] = useState(false);
    const [input, setInput] = useState(0);
    const { modo: modoApartado } = useApartado();
    const imagePath = "/images/" + image + ".webp";
    const handleChange = (event) => {
        setInput(event.target.value);
    };

    const color = getColorWithFuente(linkName)

    const theme = createTheme({
        components: {
            MuiTextField: {
                styleOverrides: {
                    root: {
                        display: 'flex',
                        justifyContent: 'center',
                        '& .MuiInputBase-input': {
                            textAlign: 'center',
                        },
                        '& .MuiInputBase-root': {
                            color: 'white',
                            textAlign: 'center'
                        },
                        '& .MuiInput-underline:before': {
                            borderBottomColor: 'white',
                        },
                    },
                },
            },
        },
    });

    const ln = (linkName || "").replace(/\/+$/, "");
    const petaloRaiz = linkName.split("/")[0];
    // los apartados usan su propia esfera central: la de interferencias con el anillo en los colores de su fondo
    // (static/genesis-assets/center_fertilidad.svg / center_dinero.svg)
    const esferaCentral = apartado || petaloRaiz;
    // ruedas numeradas desde 0 (Arcanos Mayores: 0 El Loco … 21 El Mundo) dicen "Del 0 al 21" en vez de "22 opciones"
    const ultimoNumero = (subPetalos[subPetalos.length - 1].linkName || "").split("/").pop();
    const subtitulo = subPetalos[0].linkName.endsWith("/0") ? `Del 0 al ${ultimoNumero}` : `${subPetalos.length} opciones`;
    const hasFieldText = ln === "petalo-3/3" || ln.startsWith("petalo-3/3/");
    const esCirculoBase = linkName === "circulo-base";
    
    return <LoginCheck>
        <Background style={{ backgroundImage: `url(${imagePath})` }}>
            <Overlay>
                <Container>
                    {/* Título de la pantalla arriba del círculo, como en el Nivel 1 (ej. INDIVIDUOS INVOLUCRADOS) */}
                    {titlePage && <PageTitle scale={0.6} color="white" bold>{titlePage.toUpperCase()}</PageTitle>}
                    <NoCircleContainer>
                        {hasFieldText && (
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    justifyContent: "center",
                                    marginTop: "60px", // debajo del título de la pantalla (LEGADO TRANSGENERACIONAL), sin taparlo
                                    position: "relative",
                                    zIndex: 1 // por encima del círculo de botones (fijo a pantalla completa), si no no recibe los clics
                                }}
                            >

                                <span
                                    style={{
                                        fontSize: "25px",
                                        fontWeight: "bold",
                                        color: "#ffffffff",
                                        whiteSpace: "nowrap"
                                    }}
                                >
                                    HEREDADO DE :
                                </span>


                                <TextField
                                    id={`emocion-${linkName}`} // 🔹 ID único por pétalo
                                    variant="filled"
                                    margin="normal"
                                    // se guarda en el último link (la opción A/B/C elegida), sin pisar Legado / Ramificar
                                    onChange={(e) => guardarTextoEnHistorial(e.target.value)}
                                    onFocus={() => setIsTextFieldFocused(true)}
                                    onBlur={() => setIsTextFieldFocused(false)}
                                    sx={{
                                        backgroundColor: 'white',
                                        '&:hover': { backgroundColor: 'white' },
                                        '&.Mui-focused': { backgroundColor: 'white' },
                                        '& .MuiFilledInput-root': { backgroundColor: 'white' }
                                    }}
                                />
                            </div>
                        )}
                    </NoCircleContainer>
                    {showAlert && <ContainerAlert>
                        <Alert severity="error">
                            La pagina solicitada no existe
                        </Alert>
                    </ContainerAlert>}
                    <Buttons
                        //Le paso el titulo y el icono del centro para que se muestre en el centro
                        bigButtonTitle={title}
                        centerIcon={apartado ? APARTADOS[apartado].icono : `/genesis-assets/icon_${iconCenter}.svg`}
                        centerSphere={`/genesis-assets/center_${esferaCentral}.svg`}
                        centerImage={imagenCentro && `/images/simbolos/${imagenCentro}`}
                        onCenterClick={tipo === "oracion" ? continuar : undefined}
                        subtitle={subtitulo}
                        circuloBase={esCirculoBase}
                        petalos={subPetalos}
                        noNumber={noNumber}
                        flashColor="#FFFFFF"
                        glowColor="#FFFFFF"
                        softGlow
                        enApartado={!!apartado}
                        conQuantum={!!apartado || tipo === "arbol"}
                        sinBotonesVolver={soloLectura && tipo !== "arbol"} // interferencias / oraciones: antes de círculo base
                        onClick={(number) => {
                            const numberFinal = (input ? ((input * 10) + number) : number);

                            setInput(numberFinal);
                            setTimeout(() => {
                                setInput((prevInput) => {
                                    const newLink =
                                        soloLectura
                                            ? `${linkName}/${numberFinal}`             // ✅ directo (interferencias/2, oraciones/2)
                                            : apartado
                                                ? `${linkName}/${numberFinal}`         // fertilidad / dinero: ruta directa
                                                : `circulo-base/${linkName}/${numberFinal}`; // lógica original intacta

                                    if (!createdPages.includes(newLink) || linksCaja.includes(newLink)) {
                                        setShowAlert(true);
                                        setTimeout(() => setShowAlert(false), 2000);
                                        return 0;
                                    } else if (numberFinal === prevInput) {
                                        const finalPath = "/" + newLink;

                                        // ✅ no guarda interferencias ni oraciones; los apartados solo si su modo está activo
                                        // (fuera de sus marcadores no pertenecen a ningún PDF)
                                        if (!soloLectura && (!apartado || modoApartado === apartado)) {
                                            historySave(finalPath);
                                        }

                                        navigate(finalPath);
                                    }
                                    return prevInput;
                                });
                            }, 500);
                        }}
                    />
                    {tipo === "oracion" && <ContinuarBtn onClick={continuar}>Continuar</ContinuarBtn>}

                </Container>
            </Overlay>
        </Background>
    </LoginCheck>;
} // BORRE LOAD BUTTON XQ LO AGREGUE EN BUTTONSs

const getColorWithFuente = (link) => {
    const match = link.match(/petalo-(\d+)/);

    if (!match) {
        return "#fdf8f8";
    }

    const number = parseInt(match[1]);
    switch (number) {
        case 1: return "#FF2D2D";
        case 2: return "#FF8C00";
        case 3: return "#FFD700";
        case 4: return "#00C853";
        case 5: return "#00BFFF";
        case 6: return "#3A6FFF";
        default: return "#B44DFF";
    }
}


const ContainerHorizontal = styled.div`
  display: flex;
  gap: 20px;
`;

const NoCircleContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
`;

const ContainerAlert = styled.div`
  position: absolute;
  left: 20px;
  top: 20px;
  z-index: 999;
`;


const Title = styled(ResponsiveText)`
  text-shadow: 0 0 10px rgba(0,0,0,0.5);
`;

const PageTitle = styled(Title)`
  position: fixed;
  top: 30px;
  left: 0;
  right: 0;
  z-index: 1;
  pointer-events: none;
`;

// oraciones: abajo a la derecha, mismo estilo que intro-text5D
const ContinuarBtn = styled.button`
  position: fixed;
  right: 40px;
  bottom: 43px;
  z-index: 10;
  padding: 14px 46px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.45);
  background: rgba(255,255,255,0.08);
  color: white;
  text-transform: uppercase;
  font-size: 13px;
  letter-spacing: 0.12em;
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.14); }
`;

const Container = styled.div`
    display: flex;
    align-items: center;
    flex-direction: column;
`;

const Overlay = styled.div`
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.09);
    z-index: 0;
`;


export default PetalosTemplate;
