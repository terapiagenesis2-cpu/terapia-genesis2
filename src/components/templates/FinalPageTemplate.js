import ResponsiveText from "../apis/ResponsiveText";
import {useEffect, useState} from "react";
import {navigate} from "gatsby";
import {NavigationPill} from "../navigation/NavigationButtons";
import { BotonesVolver } from '../navigation/Btn-quantum';
import styled from "styled-components";
import { Helmet } from "react-helmet";
import {Background} from "../Commons";
import LoginCheck from "../login/LoginCheck";
import {Alert, TextField} from "@mui/material";
import {petalos} from "../../../static/data";
import { bloquesExtraPorPrefijo } from "../../../static/oraciones";
import { useRamificacion } from "../../context/RamificacionContext"; // Ajustá la ruta si es necesario
import { useCorreccion } from "../../context/LegadoContext";
import { useApartado, ApartadoAviso } from "../../context/ApartadoContext";
import { useLocation } from "@reach/router";
import { LegadoButton  } from "../navigation/LegadoButton";
import SidePanel from "../navigation/SidePanel";
import historySave, { guardarTextoEnHistorial, borrarUltimo, estaRamificando, estaEnLegado, cajaMagicaDe } from "../navigation/History";

const FinalPageTemplate = ({ pageContext }) => {

  const [isTextFieldFocused, setIsTextFieldFocused] = useState(false);
  const [showAlertRamificar, setShowAlertRamificar] = useState(false);
  const [showAlertBorrar, setShowAlertBorrar] = useState(false);
  const [showAlertCorreccion, setShowAlertCorreccion] = useState(false);
  const [valoresCampos, setValoresCampos] = useState({});
  const { isRamificando, setIsRamificando } = useRamificacion();
  const { isCorreccion, setIsCorreccion } = useCorreccion();
  const { modo: modoApartado, alternarApartado, sincronizar: sincronizarApartado, descargarPDF, mostrarAviso } = useApartado();
  const location = useLocation();

  // Estado del panel lateral (reemplaza el antiguo open del menú flotante)
  const [panelOpen, setPanelOpen] = useState(false);

  // el modo Fertilidad / Dinero se lee del historial (puede haber cambiado en otra página o al empezar sesión nueva)
  useEffect(() => { sincronizarApartado(); }, [sincronizarApartado]);

  // Corrección solo visible en estas rutas (igual que LegadoButton)
  const mostrarCorreccion = [
    "/circulo-base/petalo-3/3/",
    "/circulo-base/petalo-3/3/1/",
    "/circulo-base/petalo-3/3/2/",
    "/circulo-base/petalo-3/3/3/"
  ].includes(location.pathname);

    const handleRamificar = () => {
        let history = localStorage.getItem("history");
        if (!history) history = [];
        else history = JSON.parse(history);

        setIsRamificando(prev => !prev); // Toggle ramificación
        setShowAlertRamificar(true);
        setTimeout(() => setShowAlertRamificar(false), 4000);

        const ramificarCount = history.filter(item => item === "ramificar").length;

        // abrir: se inserta 2-3 pasos atrás; con menos de 2 pasos (ej. recién activada una terapia) se agrega al final
        if (ramificarCount % 2 === 0 && history.length >= 2) {
            const linkPetaloDosAtras = history[history.length - 2]
                .replace('/circulo-base/', '')
                .replace(/^\//, '');

            const petaloDosAtras = findPetalo(petalos, linkPetaloDosAtras.split(':')[0] || linkPetaloDosAtras);

            if (petaloDosAtras && petaloDosAtras.title.length === 1) {
                history.splice(history.length - 3, 0, "ramificar");
            } else {
                history.splice(history.length - 2, 0, "ramificar");
            }
        } else {
            if (history.length === 0 || history[history.length - 1] !== "ramificar")
                history.push("ramificar");
        }

        localStorage.setItem("history", JSON.stringify(history));
    };

    // borra el último recorrido completo (o deshace el último botón) y actualiza los carteles según lo que quedó
    const handleBorrar = () => {
        const history = borrarUltimo();
        setShowAlertBorrar(true);
        setTimeout(() => setShowAlertBorrar(false), 4000);
        setIsRamificando(estaRamificando(history));
        setIsCorreccion(estaEnLegado(history));
        sincronizarApartado();
    };
    const handlePDF = () => descargarPDF().then(() => console.log("PDF CREADO CORRECTAMENTE"));
    const irAOracionesSinBorrar = () => navigate("/intro-text5D");
    const iniciarSesionNueva = () => {
        localStorage.removeItem("paciente");
        localStorage.removeItem("dob");
        localStorage.removeItem("problems");
        localStorage.setItem("history", JSON.stringify([]));
        sincronizarApartado();
        navigate("/intro-text5D");
    };
    const handleApartado = (key) => {
        setPanelOpen(false);
        alternarApartado(key);
    };
    // Caja mágica (panel): abre la del Quantum de esta pantalla; fuera de un Quantum avisa
    const handleCajaMagica = () => {
        setPanelOpen(false);
        const link = cajaMagicaDe(location.pathname);
        if (!link) return mostrarAviso("Entrá a un Quantum para usar la Caja mágica", 3500, "info");
        if (location.pathname.replace(/\/$/, "") === link) return; // ya estás en la caja
        historySave(link);
        navigate(link);
    };
    const volverAlLegado = () => navigate("/circulo-base/petalo-3/3/");
    const handleCorreccion = () => {
        let history = localStorage.getItem("history");
        if (!history) history = [];
        else history = JSON.parse(history);
        setIsCorreccion(prev => !prev);
        setShowAlertCorreccion(true);
        setTimeout(() => setShowAlertCorreccion(false), 1000);
        history.push("correccion");
        localStorage.setItem("history", JSON.stringify(history));
    };

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (isTextFieldFocused) return

             if (event.altKey) {
                let history = localStorage.getItem("history");

                if (!history) history = [];
                else history = JSON.parse(history);
                 if (event.key === 'Control')
                     descargarPDF().then(() => console.log("PDF CREADO CORRECTAMENTE"))
                 else if (event.key === 'c' || event.key === 'C') {
                    setIsCorreccion(prev => !prev);
                    setShowAlertCorreccion(true);
                    setTimeout(() => {
                        setShowAlertCorreccion(false);
                    }, 4000);
                    history.push("correccion")
                    localStorage.setItem("history", JSON.stringify(history))
                }
                 else if (event.key === 'r' || event.key === 'R' || event.key === 'b' || event.key === 'B') {

                     if (event.key === 'r' || event.key === 'R') {
                        handleRamificar();
                     } else if (event.key === 'b' || event.key === 'B') {
                         handleBorrar();
                        }
                     
                 } else if (event.key === 'Backspace')
                     navigate("/")
                 else if (event.key === 'o' || event.key === 'O')
                     navigate("/intro-text");
             }
             else if (event.key === 'Enter')
                 navigate("/circulo-base")
             else if (event.key === 'ArrowLeft')
                navigate(-1)
            else if (event.key === 'ArrowRight')
                navigate(+1)
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isTextFieldFocused, showAlertBorrar, showAlertRamificar, setShowAlertRamificar, setShowAlertBorrar]);



    const {desc, titleText, image, imageBody, titlePage, separation, separate, fieldText, linkName, subPetalos, cajaMagica, opcionesParaElegir} = pageContext
    
    // ✅ Chequea si el TextField debe mostrarse: propio o algún hijo
    // Función recursiva que verifica si un pétalo o cualquiera de sus subPetalos
    // tiene 'fieldText' habilitado. Devuelve true si encuentra alguno, false si no.
    // Parámetro:
    //   petalo -> objeto pétalo que puede tener 'fieldText' y un array de 'subPetalos'.
    const hasFieldTextRecursive = (petalo) => {
        if (!petalo) return false; // Si el pétalo no existe, devolvemos false
        if (petalo.fieldText) return true; // Si el pétalo actual tiene fieldText, devolvemos true
        if (petalo.subPetalos) {
            // Revisamos recursivamente todos los subPetalos
            return petalo.subPetalos.some(p => hasFieldTextRecursive(p));
        }
        return false; // Si no hay fieldText ni subPetalos, devolvemos false
    };

    const hasFieldText = hasFieldTextRecursive(pageContext);

    // Guarda lo escrito en el paso de esta página ("link:texto"), que es lo que lee el PDF
    const linkPagina = (pageContext.apartado ? "/" : "/circulo-base/") + linkName;
    const guardarTexto = (texto) => guardarTextoEnHistorial(texto, linkPagina);

    // Con "separate" (ej. vidas pasadas A) hay un campo por dato: desc "AÑO (AC/DC) | SEXO | EDAD".
    // Se guardan separados por ":" para que el PDF los imprima como viñetas.
    const campos = separate ? desc.split("|").map(campo => campo.trim()) : [];
    const guardarCampo = (campo, valor) => {
        const nuevos = {...valoresCampos, [campo]: valor};
        setValoresCampos(nuevos);
        guardarTexto(campos.filter(c => nuevos[c]).map(c => `${c} ${nuevos[c]}`).join(":"));
    };

    // Emociones / Emociones positivas: cada opción ("ABRUMADO. ABURRIMIENTO. ...") es un botón para marcar.
    // Se guardan las marcadas (en el orden de la lista) + lo escrito en el cuadro, separados por ":" como siempre,
    // así el PDF las imprime como viñetas igual que cuando se escribían a mano.
    const opciones = opcionesParaElegir ? desc.split(". ").map(o => o.replace(/\.+$/, "").trim()).filter(Boolean) : [];
    const [elegidas, setElegidas] = useState([]);
    const [otras, setOtras] = useState("");
    const guardarEmociones = (nuevasElegidas, nuevasOtras) => {
        setElegidas(nuevasElegidas);
        setOtras(nuevasOtras);
        guardarTexto([...opciones.filter(o => nuevasElegidas.includes(o)), nuevasOtras.trim()].filter(Boolean).join(":"));
    };
    const marcar = (opcion) => guardarEmociones(
        elegidas.includes(opcion) ? elegidas.filter(o => o !== opcion) : [...elegidas, opcion], otras);

    // "Caja mágica": título, subtítulo y texto se guardan juntos como JSON (así ":" o los renglones no los mezclan)
    const [caja, setCaja] = useState({ titulo: "", subtitulo: "", texto: "" });
    const guardarCaja = (campo, valor) => {
        const nueva = { ...caja, [campo]: valor };
        setCaja(nueva);
        guardarTexto(JSON.stringify(nueva));
    };
    const textFieldProps = {
        variant: "filled",
        margin: "normal",
        onFocus: () => setIsTextFieldFocused(true),
        onBlur: () => setIsTextFieldFocused(false),
        sx: {
            backgroundColor: 'white',
            '&:hover': { backgroundColor: 'white' },
            '&.Mui-focused': { backgroundColor: 'white' },
            '& .MuiFilledInput-root': { backgroundColor: 'white' }
        }
    };

    const imagePath = "/images/" + image + ".webp";
    // Fuente 7 (símbolos) muestra solo la imagen; el resto (ej. arcanos) la muestra junto a su información
    const esSimbolo = linkName.startsWith("petalo-7/") && !cajaMagica;
    const imageBodyPath = "/images/simbolos/" + imageBody;

    const color = getColorWithFuente(linkName);
    let textSeparate;
    let textComponents;
    if (separation) {
        textSeparate = desc.split(". ");
        textComponents = textSeparate.map((sentence, index) => {
            return <div>
                <ResponsiveText key={index} scale={0.5} color={color}>
                    {sentence.replace(".", "")}
                </ResponsiveText>
            </div>
        });
    }

    // Oración que va debajo de la descripción (static/oraciones.js), como en el Nivel 1
    const bloqueExtra = bloquesExtraPorPrefijo.find(item => {
        const prefijos = Array.isArray(item.prefijo) ? item.prefijo : [item.prefijo];
        return prefijos.some(pref => item.exacto ? linkName === pref : linkName.startsWith(pref));
    })?.bloqueExtra;

    return <LoginCheck>
        <PageContainer>
            <Background style={{
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url(${imagePath})`
            }}>
                <Content>
                    {isRamificando && <ContainerAlert>
                        <Alert severity="info">
                        Ramificando
                        </Alert> 
                    </ContainerAlert>}
                    
                    {showAlertRamificar && <ContainerAlert>
                        <Alert severity="success">
                            Ramificacion
                        </Alert>
                    </ContainerAlert>}

                    {showAlertBorrar && <ContainerAlert>
                        <Alert severity="success">
                            Punto borrado de la sesion
                        </Alert>
                    </ContainerAlert>}

                    {isCorreccion && <ContainerAlert>
                        <Alert severity="info">
                            Trabajando Legado
                        </Alert>
                    </ContainerAlert>}

                    {showAlertCorreccion && <ContainerAlert>
                        <Alert severity="success">
                            {isCorreccion ? "Trabajando Legado" : "Fin del trabajo de Legado"}
                        </Alert>
                    </ContainerAlert>}

                    <ApartadoAviso />
                    
                    {esSimbolo ? (
                        <SymbolView>
                            <Helmet>
                                <link
                                    href="https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap"
                                    rel="stylesheet"
                                />
                            </Helmet>
                            <SymbolImage src={imageBodyPath} alt={titleText}/>
                            <SymbolTitle scale={0.8} color={color} bold>{titleText}</SymbolTitle>
                        </SymbolView>
                    ) : (
                        <BlurredBox>
                            <ResponsiveText scale={0.9} color={color}>{titlePage}</ResponsiveText>
                            <ResponsiveText scale={0.7} color={color}>{titleText}</ResponsiveText>
                            {imageBody && <BodyImage src={imageBodyPath} alt={titleText}/>}
                            {opcionesParaElegir ? (
                                <Opciones>
                                    {opciones.map(opcion => (
                                        <Opcion key={opcion} type="button" $marcada={elegidas.includes(opcion)} onClick={() => marcar(opcion)}>
                                            {elegidas.includes(opcion) ? "✓ " : ""}{opcion}
                                        </Opcion>
                                    ))}
                                </Opciones>
                            ) : separation ? textComponents
                                : !separate && <Text scale={0.5} color={color}>{desc}</Text>}

                            {hasFieldText && (
                                    <div
                                    style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    alignItems: "center",
                                    gap: "12px",
                                    minHeight: "100px",
                                    justifyContent: "center"
                                    }}
                                >
                                    {cajaMagica ? (
                                        <CajaMagica>
                                            <TextField label="Título" fullWidth
                                                onChange={(e) => guardarCaja("titulo", e.target.value)} {...textFieldProps} />
                                            <TextField label="Subtítulo" fullWidth
                                                onChange={(e) => guardarCaja("subtitulo", e.target.value)} {...textFieldProps} />
                                            <TextField label="Texto" fullWidth multiline minRows={6}
                                                onChange={(e) => guardarCaja("texto", e.target.value)} {...textFieldProps} />
                                        </CajaMagica>
                                    ) : separate ? campos.map(campo => (
                                        <TextField
                                            key={campo}
                                            label={campo}
                                            onChange={(e) => guardarCampo(campo, e.target.value)}
                                            {...textFieldProps}
                                        />
                                    )) : (
                                        <TextField
                                            id={`emocion-${linkName}`} // 🔹 ID único por pétalo
                                            // en las listas para elegir, el cuadro es para agregar otras además de las marcadas
                                            onChange={(e) => opcionesParaElegir ? guardarEmociones(elegidas, e.target.value) : guardarTexto(e.target.value)}
                                            {...(opcionesParaElegir && { placeholder: "Otras…" })}
                                            {...textFieldProps}
                                        />
                                    )}
                                    </div>
                                )}

                            {bloqueExtra && (
                                <ExtraBlock>
                                    {bloqueExtra.contenido.map((item, index) => (
                                        <ExtraInfoText
                                            key={index}
                                            scale={item.scale}
                                            color={color}
                                            style={{
                                                marginTop: `${item.mt ?? 10}px`,
                                                lineHeight: 1.6,
                                                fontWeight: item.bold ? "bold" : "normal"
                                            }}
                                        >
                                            {item.text}
                                        </ExtraInfoText>
                                    ))}
                                </ExtraBlock>
                            )}
                        </BlurredBox>
                    )}

                    <NavContainer>
                        <NavigationPill/>
                    </NavContainer>

                    {/* Quantum Raíz (+ esfera para volver al apartado, salvo en sus preguntas y en interferencias) */}
                    <BotonesVolver enApartado={!!pageContext.apartado || pageContext.tipo === "interferencia"}/>

                </Content>
                
            </Background>
            {/* ── PANEL LATERAL ── */}
            <SidePanel
                isOpen={panelOpen}
                onToggle={() => setPanelOpen(prev => !prev)}
                isRamificando={isRamificando}
                isCorreccion={isCorreccion}
                mostrarCorreccion={mostrarCorreccion}
                onRamificar={handleRamificar}
                onBorrar={handleBorrar}
                onPDF={handlePDF}
                onOraciones={irAOracionesSinBorrar}
                onInicio={iniciarSesionNueva}
                onLegado={volverAlLegado}
                onCorreccion={handleCorreccion}
                modoApartado={modoApartado}
                onApartado={handleApartado}
                onCajaMagica={handleCajaMagica}
            />

        </PageContainer>
    </LoginCheck>
}

const findPetalo = (petalos, linkName) => {
    for (let petalo of petalos) {
        if (petalo.linkName === linkName) {
            return petalo;
        }
        if (petalo.subPetalos) {
            const encontrado = findPetalo(petalo.subPetalos, linkName);
            if (encontrado) return encontrado;
        }
    }
    return null;
};

const getColorWithFuente = (link) => {
    
     if (link.startsWith("interferencias")) {
        return "#fdf8f8";
    }
    const match = link.match(/petalo-(\d+)/);

    if (!match) {
        return "#fdf8f8"; // color por defecto para interferencias
    }

    return "white";
}

const ContainerAlert = styled.div`
  position: absolute;
  left: 20px;
  top: 20px;
  z-index: 999;
`;


// Vista de la fuente 7 (diseño Figma "Ejemplo implementación simbolo"): símbolo 405px centrado + título
const SymbolView = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  flex: 1;
  padding: 20px;
`;

const SymbolImage = styled.img`
  width: min(405px, 49vh, 80vw);
  aspect-ratio: 1;
  border-radius: 50%;
`;

// Imagen junto a la información del pétalo (ej. carta de los arcanos mayores)
const BodyImage = styled.img`
  display: block;
  height: min(360px, 40vh);
  margin: 20px auto 0;
  border-radius: 12px;
`;

// Navegación abajo al centro (en Figma: 43px desde el borde inferior)
const NavContainer = styled.div`
  margin-top: auto;
  padding: 20px 0 43px;
`;

const SymbolTitle = styled(ResponsiveText)`
  font-family: 'Inter', sans-serif;
`;
const Text = styled(ResponsiveText)`
  padding-top: 30px
`;

// Oración debajo de la descripción (static/oraciones.js)
// Emociones para marcar: botones en fila (se acomodan en varias líneas), marcados en blanco
const Opciones = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin: 16px 0 8px;
`;

const Opcion = styled.button`
  padding: 10px 18px;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  background: ${({ $marcada }) => ($marcada ? "white" : "rgba(0, 0, 0, 0.25)")};
  color: ${({ $marcada }) => ($marcada ? "#1b1b1b" : "white")};
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: ${({ $marcada }) => ($marcada ? 700 : 500)};
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${({ $marcada }) => ($marcada ? "white" : "rgba(255, 255, 255, 0.18)")};
  }
`;

// formulario de la Caja mágica: los tres campos uno debajo del otro, a todo el ancho del recuadro
const CajaMagica = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;

  /* el campo de varios renglones de MUI se pinta gris: blanco como los otros dos */
  .MuiFilledInput-root, .MuiFilledInput-root:hover, .MuiFilledInput-root.Mui-focused {
    background-color: white;
  }
`;

const ExtraBlock = styled.div`
  margin-top: 7%;
  padding-top: 7%;
`;

const ExtraInfoText = styled(ResponsiveText)`
  display: block;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
`;

const Container = styled.div`
  margin-top: auto;

  @media (max-width: 768px) { /* Ajusta el valor para dispositivos móviles */
    padding-bottom: 100px; /* Ajusta este valor según tus necesidades */
  }
`;

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const BottomRightBox = styled.div`
  position: fixed;      /* 📌 fijo a la pantalla */
  bottom: 20px;
  right: 20px;          /* mejor usar px para que no se mueva con zoom */
  
  display: flex;
  flex-direction: column; /* apilar LoadButtons arriba y toggle abajo */
  align-items: flex-end;  /* alineado a la derecha */
  gap: 10px;
  z-index: 1000; 
`;

const Toggle = styled.button`
  width: 3vw;
  height: 3vw;
  cursor: pointer;
  background-color: white;
  padding: 1px;
  margin: 0vw;
  border-radius: 50%;
  transition: box-shadow 0.3s ease;
  border: none;
  margin-bottom: 7px;
  
  max-width: 55px;   /* nunca más grande que el original */
  max-height: 55px;
  min-width: 20px;   /* nunca más grande que el original */
  min-height: 20px;

  &:hover {
    box-shadow:
      0 0 10px white,
      0 0 10px white,
      0 0 10px white,
      0 0 10px #ffffff,
      0 0 10px #ffffff;
  }

  
  display: flex;
  align-items: center;
  justify-content: center;

`;
const ToggleIcon = styled.img`
  width: 3vw;
  height: 3vw;
  

  max-width: 55px;   /* nunca más grande que el original */
  max-height: 55px;
  min-width: 20px;   /* nunca más grande que el original */
  min-height: 20px;

`;

const LoadButtons = styled.div`
 position: absolute;
 bottom: 0;
 right: 70px; /* ✅ typo corregido */

 display: flex;
 flex-direction: row-reverse; /* ✅ los ítems se alinean de derecha a izquierda */
 gap: 10px;

 opacity: ${props => props.$open ? 1 : 0};
 transform: ${props => props.$open ? "translateX(10px)" : "translateX(0)"};
 pointer-events: ${props => props.$open ? "auto" : "none"};
 transition: opacity 0.3s ease, transform 0.3s ease;

 
`;

const LoadB = styled.img`
  width: 3vw;
  height: 3vw;
  cursor: pointer;
  background-color: white;
  padding: 1px;
  margin: 5px;
  border-radius: 50%;
  transition: box-shadow 0.3s ease;

  max-width: 55px;   /* nunca más grande que el original */
  max-height: 55px;

  min-width: 20px;   /* nunca más grande que el original */
  min-height: 20px;
  
  &:hover {
    box-shadow:
      0 0 10px white,
      0 0 10px white,
      0 0 10px white,
      0 0 10px #ffffff,
      0 0 10px #ffffff;
  }


`;

const BlurredBox = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 20px;
  padding: 40px;
  max-width: 90vw;
  width: 100%;
  box-sizing: border-box;
  margin: 5px auto;
  
`;



export default FinalPageTemplate;
