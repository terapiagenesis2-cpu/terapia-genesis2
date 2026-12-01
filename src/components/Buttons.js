import styled, { keyframes, css } from 'styled-components';
import { navigate } from "gatsby";
import { useEffect, useState } from "react";
import { useLocation } from "@reach/router";
import { Alert } from "@mui/material";
import { useRamificacion } from "../context/RamificacionContext";
import { useCorreccion } from "../context/LegadoContext";
import { useApartado, ApartadoAviso } from "../context/ApartadoContext";
import SidePanel from "./navigation/SidePanel";
import { BotonesVolver } from "./navigation/Btn-quantum";
import historySave, { borrarUltimo, estaRamificando, estaEnLegado, cajaMagicaDe } from "./navigation/History";
import { usarIconoRespaldo } from "./apis/apartados";
import { NavigationPill } from "./navigation/NavigationButtons";

// ─────────────────────────────────────────────────────────────
// ASSETS
// ─────────────────────────────────────────────────────────────
const ASSET_BASE_URL = "/genesis-assets";
const A = (name) => `${ASSET_BASE_URL}/${name}.svg`;

const SPHERE_PETALO = {
  red: A("petalo_red"),
  orange: A("petalo_orange"),
  yellow: A("petalo_yellow"),
  green: A("petalo_greenLight"),
  greenLight: A("petalo_greenLight"),
  purple: A("petalo_purple"),
  blueLight: A("petalo_blueLight"),
  blue: A("petalo_blue"),
};

const SPHERE_NUM = [
  A("petalo_red"), A("petalo_orange"), A("petalo_yellow"), A("petalo_greenLight"), A("petalo_purple"),
  A("petalo_blueLight"), A("petalo_blue"), A("petalo_blueNigth"), A("petalo_white"), A("petalo_brown"),
];

const SPHERE_ICON = {
  red: A("icon_simbolo1"),
  orange: A("icon_simbolo2"),
  yellow: A("icon_simbolo3"),
  greenLight: A("icon_simbolo4"),
  purple: A("icon_simbolo5"),
  blueLight: A("icon_simbolo6"),
  blue: A("icon_simbolo7"),
};

const CENTER_RING_1 = A("center_ring1");
const CENTER_RING_2 = A("center_ring2");

// ─────────────────────────────────────────────────────────────
// COLORES Y METADATA
// ─────────────────────────────────────────────────────────────
const COLOR_MAP = {
  red: "#FF2D2D",
  yellow: "#FFD700",
  blue: "#3A6FFF",
  green: "#00C853",
  orange: "#FF8C00",
  purple: "#B44DFF",
  brown: "#A0522D",
  greenLight: "#00FFB2",
  blueLight: "#00BFFF",
  yellowLight: "#FFE066",
  redLight: "#FF6B6B",
  default: "#CC88CC",
};

const PETALO_CONFIG = {

  red: { label: "Corazón", svgName: "icon_simbolo1", dx: 0, dy: -237 },
  orange: {label: "Emocional",svgName: "icon_simbolo2",dx: 187,dy: -147},
  yellow: {label: "Mental",svgName: "icon_simbolo3", dx: 232, dy: 51},
  greenLight: { label: "Materia", svgName: "icon_simbolo4", dx: 97, dy: 218 },
  purple: { label: "Presencia", svgName: "icon_simbolo5", dx: -100, dy: 216},
  blueLight: { label: "Umbral", svgName: "icon_simbolo6", dx: -232, dy: 51},
  blue: { label: "Arquetipo", svgName: "icon_simbolo7", dx: -183, dy: -152},
};

const NUMBER_COLORS = [
  "#FF2D2D", "#FF8C00", "#FFD700", "#00C853",
  "#B44DFF", "#00BFFF", "#3A6FFF", "#3A6FFF",
  "#FFFFFF", "#FFD700",
];

const getColorFromBorder = (text) => COLOR_MAP[text] ?? COLOR_MAP.default;
const getColorFromNumber = (n) => n in NUMBER_COLORS ? NUMBER_COLORS[n] : COLOR_MAP.default;

const PI = Math.PI;
const xPos = (angle, r) => Math.sin((angle * PI) / 180) * r;
const yPos = (angle, r) => -Math.cos((angle * PI) / 180) * r;

const findPetalo = (petalos, linkName) => {
  for (let p of petalos) {
    if (p.linkName === linkName) return p;
    if (p.subPetalos) {
      const found = findPetalo(p.subPetalos, linkName);
      if (found) return found;
    }
  }
  return null;
};

// ─────────────────────────────────────────────────────────────
// ANIMATIONS
// ─────────────────────────────────────────────────────────────
const makeGlowAnim = (color) => keyframes`
  0%, 100% { filter: drop-shadow(0 0 4px ${color}44) drop-shadow(0 0 8px ${color}22); }
  50%       { filter: drop-shadow(0 0 14px ${color}bb) drop-shadow(0 0 28px ${color}55); }
`;

const flashSourceAnim = (color) => keyframes`
  0% { filter: drop-shadow(0 0 4px ${color}66); }
  35% { filter: drop-shadow(0 0 24px ${color}) drop-shadow(0 0 48px ${color}aa); }
  100% { filter: drop-shadow(0 0 4px ${color}44); }
`;

const softGlowAnim = keyframes`
  0%, 100% { filter: drop-shadow(0 0 2px rgba(255,255,255,0.18)) drop-shadow(0 0 5px rgba(255,255,255,0.08)); }
  50% { filter: drop-shadow(0 0 7px rgba(255,255,255,0.42)) drop-shadow(0 0 14px rgba(255,255,255,0.18)); }
`;

const floatCenter = keyframes`
  0%, 100% { transform: translate(-50%, -50%) translateY(0px); }
  50%       { transform: translate(-50%, -50%) translateY(-6px); }
`;

const orbitalPulse = keyframes`
  0%, 100% {
    opacity: 0.35;
    filter: drop-shadow(0 0 2px rgba(255,255,255,0.12));
  }
  50% {
    opacity: 0.8;
    filter: drop-shadow(0 0 8px rgba(255,255,255,0.28));
  }
`;

const centerRingPulse = keyframes`
  0%, 100% {
    opacity: 0.42;
    box-shadow: 0 0 5px rgba(210, 225, 235, 0.14);
  }
  50% {
    opacity: 0.9;
    box-shadow: 0 0 18px rgba(210, 225, 235, 0.42);
  }
`;

// ─────────────────────────────────────────────────────────────
// ESFERA PÉTALO
// ─────────────────────────────────────────────────────────────
const PetaloSphere = ({ colorBorder, size = 138, label, onClick, isNumber, numberText, isSmallText, flashColor, glowColor, softGlow, textoGrande }) => {
  const color = isNumber ? getColorFromNumber(numberText) : getColorFromBorder(colorBorder);
  const sphereSrc = isNumber ? SPHERE_NUM[numberText] : SPHERE_PETALO[colorBorder];
  const iconSrc = !isNumber && !isSmallText ? SPHERE_ICON[colorBorder] : null;

  return (
    <PetaloOuter $color={glowColor || color} $flashColor={flashColor} $softGlow={softGlow} $size={size} onClick={onClick}>
      {sphereSrc && (
        <SphereLayer src={sphereSrc} alt="" style={{
          position: "absolute", top: 0, left: 0,
          width: "100%", height: "100%",
          objectFit: "contain", pointerEvents: "none",
        }} />
      )}
      {iconSrc && (
        <SphereLayer src={iconSrc} alt={label} style={{
          position: "absolute", top: "29%", left: "35%",
          width: "30%", height: "28%",
          objectFit: "contain", pointerEvents: "none",
          filter: "brightness(0) invert(1)", opacity: 0.92,
        }} />
      )}
      {isNumber && <PetaloText>{numberText}</PetaloText>}
      {isSmallText && <PetaloText $small $large={numberText.length === 1} $grande={textoGrande} $largo={numberText.length > 10} $color={color}> {numberText} </PetaloText>}
      {!isNumber && !isSmallText && label && <PetaloInnerLabel>{label}</PetaloInnerLabel>}
    </PetaloOuter>
  );
};

// ─────────────────────────────────────────────────────────────
// ESFERA CENTRAL
// ─────────────────────────────────────────────────────────────
// logoApartado: el ícono es el logo de Fertilidad / Dinero (sin deformar y con respaldo si todavía no se subió)
const CenterSphere = ({ size = 250, onClick, title, centerIcon, centerSphere, subtitle, circuloBase, logoApartado }) => (
  <CenterOuter onClick={onClick} $circuloBase={circuloBase}>
    <CenterWrap $size={size}>
      <CenterHalo $size={size} />
      <SphereLayer src={CENTER_RING_1} alt="" style={{
        position: "absolute", top: "-1.64%", left: "-1.64%",
        width: "103.3%", height: "103.3%",
        pointerEvents: "none", zIndex: 1,
      }} />
      <SphereLayer src={centerSphere} alt="" style={{
        position: "absolute", top: "-8.31%", left: "-8.31%",
        width: "116.62%", height: "116.62%",
        pointerEvents: "none", zIndex: 2,
      }} />
      <SphereLayer src={CENTER_RING_2} alt="" style={{
        position: "absolute", top: "13%", left: "13%",
        width: "74%", height: "74%",
        pointerEvents: "none", zIndex: 3,
      }} />
      <CenterInner>
        <HomeIcon src={centerIcon} alt="center" $logo={logoApartado} onError={logoApartado ? usarIconoRespaldo : undefined} />
        <CenterLabel>{title}</CenterLabel>
        {subtitle && <CenterSubtitle>{subtitle}</CenterSubtitle>}
      </CenterInner>
    </CenterWrap>
  </CenterOuter>
);

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────────────────────
// enApartado: rueda de Fertilidad / Dinero -> letra más grande en las esferas, logo en el centro y Quantum Raíz abajo
// sinBotonesVolver: no muestra la caja de abajo a la izquierda (ruedas de interferencias)
const Buttons = ({ petalos, bigButtonTitle, centerIcon, centerSphere, circuloBase, onClick, noNumber, subtitle, flashColor, glowColor, softGlow, enApartado = false, sinBotonesVolver = false }) => {
  const [showAlertRamificar, setShowAlertRamificar] = useState(false);
  const [showAlertBorrar, setShowAlertBorrar] = useState(false);
  const [showAlertCorreccion, setShowAlertCorreccion] = useState(false);
  const [flashingIndex, setFlashingIndex] = useState(null);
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

  // ── HANDLERS ──────────────────────────────────────────────

  const handleRamificar = () => {
    let history = localStorage.getItem("history");
    if (!history) history = [];
    else history = JSON.parse(history);

    setIsRamificando(prev => !prev);
    setShowAlertRamificar(true);
    setTimeout(() => setShowAlertRamificar(false), 4000);

    const ramificarCount = history.filter(item => item === "ramificar").length;
    // abrir: se inserta 2-3 pasos atrás; con menos de 2 pasos (ej. recién activada una terapia) se agrega al final
    if (ramificarCount % 2 === 0 && history.length >= 2) {
      const linkPetaloDosAtras = history[history.length - 2]
        .replace('/circulo-base/', '').replace(/^\//, '');
      const petaloDosAtras = findPetalo(petalos, linkPetaloDosAtras.split(':')[0] || linkPetaloDosAtras);
      if (petaloDosAtras && petaloDosAtras.title.length === 1)
        history.splice(history.length - 3, 0, "ramificar");
      else
        history.splice(history.length - 2, 0, "ramificar");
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

  const handlePetaloClick = (index) => {
    setFlashingIndex(index);
    setTimeout(() => setFlashingIndex(null), 500);
    onClick(index);
  };

  // ── KEYBOARD SHORTCUTS ────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey) {
        let history = localStorage.getItem("history");
        if (!history) history = [];
        else history = JSON.parse(history);

        if (event.key === 'Control')
          descargarPDF().then(() => console.log("PDF CREADO CORRECTAMENTE"));
        else if (event.key === 'c' || event.key === 'C') {
          setIsCorreccion(prev => !prev);
          setShowAlertCorreccion(true);
          setTimeout(() => setShowAlertCorreccion(false), 4000);
          history.push("correccion");
          localStorage.setItem("history", JSON.stringify(history));
        }
        else if (event.key === 'r' || event.key === 'R') handleRamificar();
        else if (event.key === 'b' || event.key === 'B') handleBorrar();
        else if (event.key === 'Backspace') navigate("/");
        else if (event.key === 'o' || event.key === 'O') navigate("/intro-text");
      } else {
        switch (event.key) {
          case 'ArrowLeft': navigate(-1); break;
          case 'ArrowRight': navigate(+1); break;
          case 'Enter': navigate("/circulo-base"); break;
          default:
            if (/^[0-9]$/.test(event.key)) onClick(parseInt(event.key));
            break;
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClick, showAlertBorrar, showAlertRamificar, petalos]);

  const SPHERE_SIZE = 148;
  const SPHERE_SIZE_NUM = 120;
  const CENTER_SIZE = 220;
  const ORBIT_RADIUS =
    petalos.length <= 3 ? 210 : 225;
  const ORBIT_RADIUS_CB = 410;
  const ORBIT_RING_RADIUS = circuloBase
    ? ORBIT_RADIUS_CB
    : petalos.length <= 3 ? 150 : ORBIT_RADIUS;

  return (
    <PageContainer>
      <DarkOverlay />
      <ButtonsContainerCenter>

        {isRamificando && <ContainerAlert><Alert severity="info">Ramificando</Alert></ContainerAlert>}
        {showAlertRamificar && <ContainerAlert><Alert severity="success">Ramificacion</Alert></ContainerAlert>}
        {showAlertBorrar && <ContainerAlert><Alert severity="success">Punto borrado de la sesion</Alert></ContainerAlert>}
        {isCorreccion && <ContainerAlert><Alert severity="info">Trabajando Legado</Alert></ContainerAlert>}
        {showAlertCorreccion && <ContainerAlert><Alert severity="success">{isCorreccion ? "Trabajando Legado" : "Fin del trabajo de Legado"}</Alert></ContainerAlert>}
        <ApartadoAviso />

        {/* Escala el círculo según la altura de la pantalla (ver OrbitScale) */}
        <OrbitScale>
          {/* Anillo orbital decorativo */}
          <OrbitalRing $r={ORBIT_RING_RADIUS} />

          {/* Botón central */}
          <CenterSphere
            size={CENTER_SIZE}
            onClick={() => navigate("/circulo-base")}
            title={bigButtonTitle}
            centerIcon={centerIcon}
            centerSphere={centerSphere}
            logoApartado={enApartado}
            subtitle={subtitle}
            circuloBase={circuloBase}
          />

          {/* MODO CÍRCULO BASE */}
          {circuloBase && petalos.map((petalo) => {
            const cfg = PETALO_CONFIG[petalo.colorBorder];
            if (!cfg) return null;
            return (
              <PetaloWrapperAbs key={petalo.index} $dx={cfg.dx} $dy={cfg.dy}>
                <PetaloSphere
                  colorBorder={petalo.colorBorder}
                  size={SPHERE_SIZE}
                  label={cfg.label}
                  onClick={() => handlePetaloClick(petalo.index + 1)}
                  flashColor={flashingIndex === petalo.index + 1 ? flashColor : null}
                  glowColor={glowColor}
                  softGlow={softGlow}
                />
              </PetaloWrapperAbs>
            );
          })}

          {/* MODO NUMÉRICO */}
          {!circuloBase && !noNumber && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => {
            const angle = (number / 10) * 360 - 90;
            return (
              <PetaloWrapper key={number} $angle={angle} $radius={ORBIT_RADIUS}>
                <PetaloSphere
                  colorBorder="default"
                  size={SPHERE_SIZE_NUM}
                  isNumber
                  numberText={number}
                  onClick={() => handlePetaloClick(number)}
                  flashColor={flashingIndex === number ? flashColor : null}
                  glowColor={glowColor}
                  softGlow={softGlow}
                />
              </PetaloWrapper>
            );
          })}

          {/* MODO TÍTULO */}
          {!circuloBase && noNumber && petalos.map((petalo) => {
            const angle = (petalo.index / petalos.length) * 360 - 90;
            return (
              <PetaloWrapper key={petalo.index} $angle={angle} $radius={ORBIT_RADIUS}>
                <PetaloSphere
                  colorBorder={petalo.colorBorder}
                  size={SPHERE_SIZE_NUM}
                  isSmallText
                  textoGrande={enApartado}
                  numberText={petalo.label || petalo.title}
                  onClick={() => handlePetaloClick(petalo.index + 1)}
                  flashColor={flashingIndex === petalo.index + 1 ? flashColor : null}
                  glowColor={glowColor}
                  softGlow={softGlow}
                />
              </PetaloWrapper>
            );
          })}
        </OrbitScale>

      </ButtonsContainerCenter>

      <div style={{ flexGrow: 0.5 }} />

      {/* ── NAVEGACIÓN ANTERIOR / SIGUIENTE (también con ← →) ── */}
      <NavBar>
        <NavigationPill />
      </NavBar>

      {/* ── ABAJO A LA IZQUIERDA: Quantum Raíz + esfera del apartado activo ── */}
      {/* circuloBase: esta pantalla es Quantum Raíz, su botón no hace falta */}
      {!sinBotonesVolver && <BotonesVolver conQuantum={enApartado} enApartado={enApartado} enQuantumRaiz={circuloBase} />}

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
  );
};

export default Buttons;


// ══════════════════════════════════════════════════════════════
// STYLED COMPONENTS
// ══════════════════════════════════════════════════════════════

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

// Abajo al centro, igual que en FinalPageTemplate (en Figma: 43px desde el borde inferior)
const NavBar = styled.div`
  position: fixed;
  bottom: 43px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
`;

// Breakpoints por ALTO: achica el círculo para que los pétalos de abajo no choquen con la NavBar.
// Escala = (alto / 2 - 100) / 300 en el límite inferior de cada tramo.
const OrbitScale = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  transform-origin: center;

  @media (max-height: 820px) { transform: scale(0.93); }
  @media (max-height: 760px) { transform: scale(0.83); }
  @media (max-height: 700px) { transform: scale(0.73); }
  @media (max-height: 640px) { transform: scale(0.63); }
  @media (max-height: 580px) { transform: scale(0.53); }
`;

const ButtonsContainerCenter = styled.div`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const DarkOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.30);
  pointer-events: none;
  z-index: 0;
`;

const CenterOuter = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: ${floatCenter} 5s ease-in-out infinite;
  z-index: 10;
  cursor: pointer;
`;

const CenterWrap = styled.div`
  position: relative;
  width:  ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  transition: transform 0.2s ease;
  &:hover { transform: scale(1.06); }
  @media (max-width: 540px) {
    width:  ${({ $size }) => Math.round($size * 0.72)}px;
    height: ${({ $size }) => Math.round($size * 0.72)}px;
  }
  @media (max-width: 370px) {
    width:  ${({ $size }) => Math.round($size * 0.58)}px;
    height: ${({ $size }) => Math.round($size * 0.58)}px;
  }
`;

const CenterHalo = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: ${({ $size }) => $size * 1.20}px;
  height: ${({ $size }) => $size * 1.20}px;
  border-radius: 50%;
  border: 3px solid rgba(192,191,191,0.5);
  filter: blur(1.75px);
  pointer-events: none;
  z-index: 0;
  animation: ${centerRingPulse} 4s ease-in-out infinite;
`;

const CenterInner = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  z-index: 10;
`;

const HomeIcon = styled.img`
  width: 68px;
  height: 58px;
  object-fit: ${({ $logo }) => ($logo ? 'contain' : 'fill')}; /* el logo de un apartado no se deforma */
  filter: brightness(0) invert(1);
  opacity: 0.95;
  margin-bottom: 4px;
  @media (max-width: 540px) { width: 28px; height: 22px; }
`;

const CenterLabel = styled.span`
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
  text-align: center;
  line-height: 1.15;
  padding: 0 12px;
  user-select: none;
  @media (max-width: 540px) { font-size: 11px; letter-spacing: 0; }
`;

const CenterSubtitle = styled.span`
  color: #a8a8a8;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  text-align: center;
  margin-top: 0;
  user-select: none;
  @media (max-width: 540px) { font-size: 11px; }
`;

const OrbitalRing = styled.div`
  position: absolute;
  top: 50%; left: 50%;
  width:  ${({ $r }) => $r * 2}px;
  height: ${({ $r }) => $r * 2}px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.05);
  transform: translate(-50%, -50%);
  animation: ${orbitalPulse} 5s ease-in-out infinite;
  pointer-events: none;
  z-index: 1;
`;

const PetaloWrapperAbs = styled.div`
   position: absolute;

  top: calc(50% + ${({ $dy }) => $dy}px);
  left: calc(50% + ${({ $dx }) => $dx}px);

  transform: translate(-50%, -50%) scale(
    ${({ $scale }) => $scale || 1}
  );

  @media (max-width: 1400px) {
    top: calc(
      50% + ${({ $dy }) => Math.round($dy * 0.95)}px
    );
    left: calc(
      50% + ${({ $dx }) => Math.round($dx * 0.95)}px
    );

    transform: translate(-50%, -50%) scale(0.95);
  }

  @media (max-width: 1200px) {
    top: calc(
      50% + ${({ $dy }) => Math.round($dy * 0.85)}px
    );
    left: calc(
      50% + ${({ $dx }) => Math.round($dx * 0.85)}px
    );

    transform: translate(-50%, -50%) scale(0.85);
  }

  @media (max-width: 1000px) {
    top: calc(
      50% + ${({ $dy }) => Math.round($dy * 0.75)}px
    );
    left: calc(
      50% + ${({ $dx }) => Math.round($dx * 0.75)}px
    );

    transform: translate(-50%, -50%) scale(0.75);
  }

  @media (max-width: 800px) {
    top: calc(
      50% + ${({ $dy }) => Math.round($dy * 0.65)}px
    );
    left: calc(
      50% + ${({ $dx }) => Math.round($dx * 0.65)}px
    );

    transform: translate(-50%, -50%) scale(0.65);
  }

  @media (max-width: 600px) {
    top: calc(
      50% + ${({ $dy }) => Math.round($dy * 0.55)}px
    );
    left: calc(
      50% + ${({ $dx }) => Math.round($dx * 0.55)}px
    );

    transform: translate(-50%, -50%) scale(0.55);
  }
`;

const PetaloWrapper = styled.div`
  position: absolute;
  top:  calc(50% + ${({ $angle, $radius }) => yPos($angle, $radius)}px);
  left: calc(50% + ${({ $angle, $radius }) => xPos($angle, $radius)}px);
  transform: translate(-50%, -50%);
  @media (max-width: 540px) {
    top:  calc(50% + ${({ $angle }) => yPos($angle, 155)}px);
    left: calc(50% + ${({ $angle }) => xPos($angle, 155)}px);
  }
`;

const PetaloOuter = styled.div`
  position: relative;
  cursor: pointer;
  user-select: none;
  width:  ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: visible;
  animation: ${({ $color, $flashColor, $softGlow }) => $flashColor
    ? css`${flashSourceAnim($flashColor)} 500ms ease-out`
    : $softGlow ? css`${softGlowAnim} 3s ease-in-out infinite`
    : $color ? css`${makeGlowAnim($color)} 3s ease-in-out infinite` : "none"};
  transition: transform 0.18s ease;
  &:hover { transform: scale(1.1); z-index: 5; }
  @media (max-width: 540px) {
    width:  ${({ $size }) => Math.round($size * 0.65)}px;
    height: ${({ $size }) => Math.round($size * 0.65)}px;
  }
`;

const SphereLayer = styled.img`
  display: block;
  user-select: none;
  pointer-events: none;
`;

const PetaloInnerLabel = styled.span`
  position: absolute;
  bottom: 26%;
  left: 0; right: 0;
  color: rgba(220,225,235,0.92);
  font-size: 12px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  letter-spacing: 0.3px;
  text-align: center;
  line-height: 1.1;
  white-space: nowrap;
  text-shadow: 0 1px 6px rgba(0,0,0,0.9);
  user-select: none;
  z-index: 5;
  @media (max-width: 540px) { font-size: 8px; }
`;

const PetaloText = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  padding: ${({ $small }) => $small ? '0 8px' : '0'};
  color: white;
  font-family: ${({ $small }) =>
    $small ? "'Inter', sans-serif" : "'Roboto', Arial, sans-serif"};

  /* $grande (Fertilidad / Dinero): palabras legibles; $largo baja un poco para que entren en la esfera */
  font-size: ${({ $small, $large, $grande, $largo }) =>
    !$small ? '42px' : $large ? '30px' : $grande ? ($largo ? '13px' : '15px') : '9px'};

  font-weight: ${({ $small }) => $small ? '700' : '300'};
  text-align: center;
  line-height: ${({ $grande }) => $grande ? 1.15 : 1};
  text-shadow: 0 2px 5px rgba(0,0,0,0.8);
  user-select: none;

  @media (max-width: 540px) {
    font-size: ${({ $small, $large, $grande, $largo }) =>
      !$small ? '30px' : $large ? '24px' : $grande ? ($largo ? '11px' : '12px') : '8px'};
  }
`;

const ContainerAlert = styled.div`
  position: fixed;
  left: 20px; top: 20px;
  z-index: 999;
`;
