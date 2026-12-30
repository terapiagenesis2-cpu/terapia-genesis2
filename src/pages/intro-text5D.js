import { useEffect, useRef, useState } from "react";
import logoImg from "../images/logo.png";
import { navigate } from "gatsby";
import styled, { keyframes } from "styled-components";
import { TextField } from "@mui/material";
import LoginCheck from "../components/login/LoginCheck";

const fadeSlide = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;

/*
  STEPS:
  0 → Génesis 5D (aviso)         — sin dots → rueda de oraciones (/oraciones)
  1 → Ho'oponopono + nombre/DOB  — dot 1 (al volver de /oraciones con "Continuar")
  2 → Conexión paciente + probl. — dot 2 → "Activar conexión"
*/
const TOTAL_STEPS = 2;

const V2 = ({ location }) => {
  const [step,      setStep]      = useState(location.state?.paso || 0);
  const [paciente,  setPaciente]  = useState("");
  const [dob,       setDob]       = useState({ day: "", month: "", year: "" });
  const [problems,  setProblems]  = useState(["", ""]);
  const [focused,   setFocused]   = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [errorPaciente, setErrorPaciente] = useState(false);
  const [errorProblems, setErrorProblems] = useState(false);
  const [modoSesion, setModoSesion] = useState(false);
  
  useEffect(() => {
    if (localStorage.getItem("paciente")) setModoSesion(true);
  }, []);

  useEffect(() => {
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflowX = "hidden";
    return () => {
      document.documentElement.style.margin = null;
      document.documentElement.style.padding = null;
      document.body.style.margin = null;
      document.body.style.padding = null;
      document.body.style.overflowX = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (focused) return;
      if (e.key === "Backspace" || e.key === "ArrowLeft") handleBack();
      if (e.key === "ArrowRight" || e.key === "Enter")    handleNext();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step, paciente, dob, problems, focused]);



  const showError = () => {
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3500);
  };

  const handleBack = () => {
    if (step === 0) navigate("/");
    else if (step === 1) navigate("/oraciones");
    else setStep((s) => s - 1);
  };

  const handleNext = () => {
  if (step === 0) {
    navigate("/oraciones");
    return;
  }

  if (step === 1) {
    if (!paciente.trim() || !dob.day || !dob.month || !dob.year) {
      setErrorPaciente(true);
      return;
    }
    setErrorPaciente(false);
  }

  if (step === TOTAL_STEPS) {
    if (!problems.some((p) => p && p.trim())) {
      setErrorProblems(true);
      return;
    }

    const dobStr = ` (${dob.day}/${dob.month}/${dob.year})`;

    localStorage.setItem("paciente", paciente.trim() + dobStr);
    localStorage.setItem("dob", JSON.stringify(dob));
    localStorage.setItem("problems", problems.filter(Boolean).join(","));
    localStorage.setItem("history", JSON.stringify([]));

    navigate("/interferencias");
    return;
  }

  setStep((s) => s + 1);
};

  const btnLabel = step === TOTAL_STEPS ? "Activar conexión" : "Continuar";

  return (
    <LoginCheck>
      <Page>
        <TopBar>
          <Logo src={logoImg} alt="Terapia Génesis" />
        
        </TopBar>

        <CardArea>
        <Card key={step}>
          {showAlert && (
            <AlertWrap>Completar todos los campos para continuar</AlertWrap>
          )}
          <HeaderRow>
            <BackLink onClick={handleBack}>Anterior</BackLink>
            {step > 0 && (
              <DotsRow>
                {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                  <Dot key={i} $active={i + 1 === step} />
                ))}
              </DotsRow>
            )}
          </HeaderRow>
            
            {modoSesion && (
              <PacienteLabel>
                Sesión actual: {localStorage.getItem("paciente")}
              </PacienteLabel>
            )}


          {step === 0 && <SlideInicio />}
          {step === 1 && (
            <SlidePaciente
              paciente={paciente} setPaciente={setPaciente}
              dob={dob}           setDob={setDob}
              setFocused={setFocused}
              errorPaciente={errorPaciente}
            />
          )}
          {step === 2 && (
            <SlideProblematicas
              problems={problems} setProblems={setProblems}
              setFocused={setFocused}
              errorProblems={errorProblems}
            />
          )}

          <FooterRow>
            {step === 0
              ? <BotonPortal onClick={handleNext} />
              : <ContinueBtn onClick={handleNext}>{btnLabel}</ContinueBtn>}
          </FooterRow>
        </Card>
        </CardArea>
      </Page>
    </LoginCheck>
  );
};

export default V2;

/* ══════════════════════════════════════════════
   BOTÓN DEL PORTAL (paso 0)
   En hover salen rayos del borde de la píldora: cada destello tiene otra forma (zigzag con ramas),
   los anteriores se apagan de a poco y a veces no hay descarga, como la electricidad real.
══════════════════════════════════════════════ */
const COLORES_RAYO = ["#ff4fd8", "#c44dff", "#5b7cff", "#4fd8ff"];

// puntos de un rayo entre dos extremos: se corre el punto medio al azar y se repite en cada mitad
const zigzag = (x1, y1, x2, y2, desvio, puntos = [[x1, y1]]) => {
  if (desvio < 2) { puntos.push([x2, y2]); return puntos; }
  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * desvio;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * desvio;
  zigzag(x1, y1, mx, my, desvio / 2, puntos);
  return zigzag(mx, my, x2, y2, desvio / 2, puntos);
};

// halo de color y núcleo blanco
const dibujarRayo = (ctx, puntos, color, ancho) => {
  ctx.beginPath();
  puntos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = color;
  ctx.lineWidth = ancho * 2.5;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = ancho;
  ctx.stroke();
};

const BotonPortal = ({ onClick }) => {
  const [activo, setActivo] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    if (!activo) return;
    // el canvas va de -45% a 145% del alto del botón: la píldora queda entre el 27% y el 73%
    const bordeArriba = h * 0.27, bordeAbajo = h * 0.73;
    const id = setInterval(() => {
      ctx.globalCompositeOperation = "destination-out"; // los rayos anteriores se apagan
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      if (Math.random() < 0.3) return; // pausa entre descargas
      for (let i = 0; i < 1 + Math.random() * 3; i++) {
        const arriba = Math.random() < 0.5;
        const x = w * (0.12 + Math.random() * 0.76);
        const y = arriba ? bordeArriba : bordeAbajo;
        const fin = [x + (Math.random() - 0.5) * w * 0.25, arriba ? 0 : h];
        const color = COLORES_RAYO[Math.floor(Math.random() * COLORES_RAYO.length)];
        const rayo = zigzag(x, y, fin[0], fin[1], h * 0.35);
        dibujarRayo(ctx, rayo, color, 1.2);
        const [bx, by] = rayo[Math.floor(rayo.length / 3)]; // una rama corta desde el primer tercio
        dibujarRayo(ctx, zigzag(bx, by, bx + (Math.random() - 0.5) * w * 0.15, (by + fin[1]) / 2, h * 0.2), color, 0.6);
      }
    }, 60);
    return () => clearInterval(id);
  }, [activo]);

  return (
    <PortalBtn onClick={onClick} onMouseEnter={() => setActivo(true)} onMouseLeave={() => setActivo(false)}>
      <RayosCanvas ref={canvasRef} />
      <img src="/images/boton-portal-genesis5d.webp" alt="Ingresar al portal Génesis 5D" />
    </PortalBtn>
  );
};

/* ══════════════════════════════════════════════
   SLIDES
══════════════════════════════════════════════ */

const SlideInicio = () => (
  <IntroWrapper>
    <MainTitle>GÉNESIS 5D</MainTitle>
    <IntroStrong>AVISO IMPORTANTE – ACCESO A NIVEL GÉNESIS® 5D</IntroStrong>
    <IntroText>
      Para garantizar la coherencia, profundidad y responsabilidad en la enseñanza del Nivel
      GÉNESIS® 5D, se establecen los siguientes requisitos obligatorios:
    </IntroText>
    <IntroList>
      <li>Experiencia mínima comprobable de 6 meses ejerciendo como terapeuta con la metodología.</li>
      <li>Aprobación de un examen de evaluación, que permitirá validar la integración real de los fundamentos, la práctica y la ética profesional del método.</li>
      <li>Uso correcto y explícito del nombre original en redes sociales, espacios terapéuticos y comunicaciones oficiales: <PinkText>Terapia Cuántica GÉNESIS®</PinkText></li>
    </IntroList>
    <IntroText>
      El Nivel 5D no es solo una formación más:<br />
      es una expansión de conciencia y de responsabilidad profesional.
    </IntroText>
    <IntroText>Por este motivo, únicamente podrán acceder quienes:</IntroText>
    <IntroList>
      <li>Hayan aplicado la técnica de manera activa.</li>
      <li>Representen fielmente la metodología.</li>
      <li>Utilicen el nombre oficial del método en su comunicación pública.</li>
    </IntroList>
    <IntroText>Esto asegura la protección, el respeto y la expansión auténtica de la frecuencia GÉNESIS®.</IntroText>
    <IntroText>Gracias por honrar el proceso y sostener la vibración del método.</IntroText>
  </IntroWrapper>
);

const SlidePaciente = ({ paciente, setPaciente, dob, setDob, setFocused, errorPaciente }) => (
  <PrayerWrapper>
    <MainTitle>Espacio de oraciones</MainTitle>
    <SectionTitle>ORACION DE HO'OPONOPONO PARA INICIO DE SESIÓN</SectionTitle>
    <PrayerText>
      Divina presencia, sana aquí y ahora desde la raíz y para siempre, el problema o situación que
      trajo aquí (nombre del consultante)... haz que desbloquee las energías negativas que le impiden
      avanzar, aportando energía sanadora, liberándome y liberándolo/a de toda responsabilidad para
      lograr su evolución. Lo siento, perdóname, te amo, gracias.
    </PrayerText>
    <InputCenter>
      <TextField
        label="Nombre y apellido"
        variant="filled"
        value={paciente}
        onChange={(e) => setPaciente(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{ ...inputSx, width: "min(380px, 100%)" }}
      />
    </InputCenter>
    <InputLabel>Fecha de nacimiento</InputLabel>
    <DateRow>
      <DateInput placeholder="Día"  value={dob.day}   onChange={(e) => setDob((d) => ({ ...d, day:   e.target.value }))} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
      <DateInput placeholder="Mes"  value={dob.month} onChange={(e) => setDob((d) => ({ ...d, month: e.target.value }))} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
      <DateInput $wide placeholder="Año" value={dob.year} onChange={(e) => setDob((d) => ({ ...d, year: e.target.value }))} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
    </DateRow>
    <Hint $error={errorPaciente}>
                  {errorPaciente
      ? "Completar todos los campos para continuar"
      : "Completar todos los campos para continuar"}
    </Hint>
  </PrayerWrapper>
);

const SlideProblematicas = ({ problems, setProblems, setFocused, errorProblems }) => (
  <PrayerWrapper>
    <MainTitle>Espacio de oraciones</MainTitle>
    <SectionTitle>CONEXIÓN CON EL PACIENTE</SectionTitle>
    <PrayerText>
      ¿Está el paciente dispuesto y abierto a recibir la terapia?<br />
      ¿Está el paciente abierto y receptivo hacia el terapeuta?<br />
      ¿Quiere el ser de (nombre del consultante)... sanar, progresar y transformarse?<br />
      ¿Acepta una sanación inmediata, completa, permitiendo encontrar una mejor versión para su bienestar y crecimiento personal?<br />
      ¿Cuál de estos puntos prioriza el ser de (nombre del consultante) para sanar?
    </PrayerText>
    <ProblemRow>
      <TextField
        label="Problemática a tratar"
        variant="filled"
        value={problems[0]}
        onChange={(e) => { const c = [...problems]; c[0] = e.target.value; setProblems(c); }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{ ...inputSx, width: "min(360px, 100%)" }}
      />
      <TextField
        label="Problemática a tratar"
        variant="filled"
        value={problems[1]}
        onChange={(e) => { const c = [...problems]; c[1] = e.target.value; setProblems(c); }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{ ...inputSx, width: "min(360px, 100%)" }}
      />
    </ProblemRow>
    <Hint $error={errorProblems}>
      {errorProblems ? "Ingresar al menos una problemática." : "Completar todos los campos para continuar"}
    </Hint>
  </PrayerWrapper>
);

/* ══════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════ */

/* ── breakpoints ── */
const sm = "@media (max-width: 480px)";
const md = "@media (max-width: 768px)";

const Page = styled.div`
  min-height: 100vh;
  width: 100%;
  background-image: url("/images/fondo-oraciones-G5D.png");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  box-sizing: border-box;
`;

const TopBar = styled.div`
  width: 100%;
  padding: 14px 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  flex-shrink: 0;
  ${md} { padding: 12px 20px; }
  ${sm} { padding: 10px 14px; }
`;

const Logo = styled.img`
  height: 95px;
  width: auto;
  filter: drop-shadow(0 6px 14px rgba(0,0,0,0.5));
  ${md} { height: 44px; }
  ${sm} { height: 36px; }
`;

const Nav = styled.div`
  display: flex;
  gap: 28px;
  ${md} { gap: 18px; }
  ${sm} { display: none; }
`;

const NavLink = styled.span`
  color: rgba(255,255,255,0.9);
  font-size: 14px;
  cursor: pointer;
  ${md} { font-size: 13px; }
`;

const CardArea = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px 40px;
  box-sizing: border-box;
  ${md} { padding: 24px 16px 32px; }
  ${sm} { padding: 16px 12px 24px; align-items: flex-start; }
`;

const Card = styled.div`
  width: 100%;
  max-width: 1080px;
  max-height: 80vh;
  overflow-y: auto;
  padding: 34px 82px 38px;
  border-radius: 26px;
  background: rgba(6, 4, 20, 0.78);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border: 1px solid rgba(255,255,255,0.12);
  box-shadow: 0 8px 48px rgba(0,0,0,0.7);
  animation: ${fadeSlide} 0.35s ease both;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,0.15) transparent;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.18); border-radius: 4px; }
  ${md} { padding: 26px 28px 30px; max-height: 84vh; border-radius: 20px; }
  ${sm} { padding: 20px 16px 24px; max-height: 88vh; border-radius: 16px; }
`;

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  ${sm} { margin-bottom: 16px; }
`;

const BackLink = styled.button`
  background: none;
  border: none;
  color: rgba(255,255,255,0.72);
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  white-space: nowrap;
  &::before { content: "‹ "; font-size: 20px; }
  ${sm} { font-size: 13px; }
`;

const DotsRow = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  ${sm} { gap: 4px; }
`;

const Dot = styled.div`
  height: 8px;
  width: ${({ $active }) => ($active ? "28px" : "8px")};
  border-radius: 999px;
  background: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,0.45)")};
  transition: all 0.3s ease;
  ${sm} { height: 6px; width: ${({ $active }) => ($active ? "20px" : "6px")}; }
`;

const MainTitle = styled.h1`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(22px, 4vw, 42px);
  font-weight: 700;
  color: #fff;
  text-align: center;
  text-shadow: 0 4px 20px rgba(0,0,0,0.6);
  margin: 0 0 16px;
  letter-spacing: 0.5px;
  ${sm} { font-size: 22px; margin-bottom: 12px; }
`;

const SectionTitle = styled.h2`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(12px, 2vw, 18px);
  font-weight: 600;
  color: #fff;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0 0 16px;
  ${sm} { font-size: 12px; letter-spacing: 0.5px; margin-bottom: 12px; }
`;

const PrayerText = styled.p`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(13px, 1.7vw, 16px);
  font-weight: 400;
  line-height: 1.65;
  color: rgba(255,255,255,0.88);
  text-align: center;
  max-width: 880px;
  margin: 0 auto 18px;
  ${sm} { font-size: 13px; line-height: 1.6; margin-bottom: 14px; text-align: left; }
`;

const IntroWrapper = styled.div`
  max-width: 680px;
  margin: 0 auto;
  ${sm} { max-width: 100%; }
`;

const IntroStrong = styled.p`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(12px, 1.5vw, 13px);
  font-weight: 800;
  color: #fff;
  margin: 0 0 14px;
`;

const IntroText = styled.p`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(12px, 1.5vw, 13px);
  font-weight: 400;
  line-height: 1.55;
  color: rgba(255,255,255,0.9);
  margin: 0 0 14px;
`;

const IntroList = styled.ul`
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(12px, 1.5vw, 13px);
  line-height: 1.55;
  color: rgba(255,255,255,0.9);
  padding-left: 18px;
  margin: 0 0 14px;
  li { margin-bottom: 6px; }
`;

const PinkText = styled.span`
  color: #ff26c9;
  font-weight: 700;
`;

const PrayerWrapper = styled.div`
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  text-align: center;
`;

const InputCenter = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 24px;
  ${sm} { margin-top: 16px; }
  /* full width on mobile */
  ${sm} input, ${sm} .MuiFormControl-root { width: 100% !important; }
`;

const ProblemRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 24px;
  ${sm} {
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
  }
  /* full width fields on mobile */
  ${sm} .MuiFormControl-root { width: 100% !important; max-width: 100%; }
`;

const InputLabel = styled.p`
  color: #fff;
  text-align: center;
  margin: 20px 0 10px;
  font-size: 14px;
  ${sm} { font-size: 13px; margin: 14px 0 8px; }
`;

const DateRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
  ${sm} { gap: 8px; }
`;

const DateInput = styled.input`
  width: ${({ $wide }) => ($wide ? "112px" : "88px")};
  padding: 14px 0;
  border-radius: 16px;
  border: 1px solid white;
  background: rgba(255,255,255,0.04);
  color: white;
  text-align: center;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
  &::placeholder { color: rgba(255,255,255,0.45); }
  &:focus { background: rgba(255,255,255,0.08); }
  ${sm} {
    width: ${({ $wide }) => ($wide ? "90px" : "72px")};
    font-size: 13px;
    padding: 12px 0;
    border-radius: 12px;
  }
`;

const Hint = styled.p`
  text-align: center;
  font-size: 12px;
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-style: italic;

  color: ${({ $error }) =>
    $error ? "#ff4d6d" : "rgba(255,255,255,0.5)"};

  &::before {
    content: ${({ $error }) => ($error ? '"⚠ "' : '"ⓘ "')};
  }

  transition: all 0.2s ease;
`;

const FooterRow = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 32px;
  ${sm} { margin-top: 24px; }
`;

const ContinueBtn = styled.button`
  padding: 14px 46px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.45);
  background: rgba(255,255,255,0.08);
  color: white;
  text-transform: uppercase;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.12em;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
  &:hover { background: rgba(255,255,255,0.14); transform: translateY(-1px); }
  &:active { transform: translateY(0); }
  ${sm} { padding: 13px 36px; font-size: 12px; width: 100%; max-width: 320px; }
`;

// paso 0: botón "Ingresar al portal Génesis 5D" (ver BotonPortal). En hover, detrás de los rayos animados, se enciende
// de fondo el resplandor de la imagen (rayos-portal-genesis5d.webp, recortada para que su píldora coincida con la del botón).
const chispazo = keyframes`
  0%, 100% { opacity: 1; }
  20% { opacity: 0.55; }
  35% { opacity: 0.95; }
  60% { opacity: 0.7; }
`;

const PortalBtn = styled.button`
  position: relative;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transition: transform 0.2s;

  img {
    position: relative; /* encima de los rayos */
    z-index: 1;
    display: block;
    width: 360px; /* el texto de la imagen se lee bien */
    max-width: 100%;
    transition: filter 0.2s;
  }

  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: -40%;
    width: 100%;
    height: 180%;
    background: url("/images/rayos-portal-genesis5d.webp") center / 100% 100%;
    mix-blend-mode: screen; /* el fondo negro de la imagen desaparece */
    -webkit-mask-image: radial-gradient(ellipse closest-side, #000 55%, transparent);
    mask-image: radial-gradient(ellipse closest-side, #000 55%, transparent);
    opacity: 0;
    transition: opacity 0.25s;
    pointer-events: none;
  }

  &:hover {
    transform: scale(1.02);
    img { filter: brightness(1.15) drop-shadow(0 0 14px rgba(214, 64, 255, 0.6)); }
    &::before { opacity: 0.6; animation: ${chispazo} 1.2s infinite; }
  }
  &:active { transform: scale(0.99); }
`;

const RayosCanvas = styled.canvas`
  position: absolute;
  left: 0;
  top: -45%;
  width: 100%;
  height: 190%;
  pointer-events: none;
`;

const alertFade = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const AlertWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 16px;
  width: 100%;
  animation: ${alertFade} 0.3s ease both;
  font-family: "Inter", system-ui, sans-serif;
  font-size: 13px;
  font-style: italic;
  color: rgba(255, 255, 255, 0.75);
  &::before { content: "ⓘ"; font-style: normal; }
`;

const inputSx = {
  "& .MuiFilledInput-root": {
    backgroundColor: "rgba(255,255,255,0.06) !important",
    border: "1px solid rgba(255,255,255,0.85)",
    borderRadius: "18px",
    color: "#fff",
    fontFamily: '"Inter", system-ui, sans-serif',

    "&:hover": {
      backgroundColor: "rgba(255,255,255,0.09) !important",
    },

    "&.Mui-focused": {
      backgroundColor: "rgba(255,255,255,0.09) !important",
    },
  },

  "& .MuiFilledInput-root::before": {
    borderBottom: "none",
  },

  "& .MuiFilledInput-root::after": {
    borderBottom: "none",
  },

  "& .MuiFilledInput-input": {
    color: "#fff",
    backgroundColor: "transparent !important",
  },

  "& .MuiInputLabel-root": {
    color: "rgba(255,255,255,0.7)",
    fontFamily: '"Inter", system-ui, sans-serif',
  },

  "& .MuiInputLabel-root.Mui-focused": {
    color: "rgba(255,255,255,0.95)",
  },

  // 🔥 AUTOFILL TRANSPARENTE REAL
  "& input:-webkit-autofill": {
    WebkitTextFillColor: "#fff !important",
    caretColor: "#fff",

    // ❗ totalmente transparente
    WebkitBoxShadow: "0 0 0 1000px transparent inset !important",
    backgroundColor: "transparent !important",

    transition: "background-color 9999s ease-in-out 0s",
  },

  "& input:-webkit-autofill:hover": {
    WebkitBoxShadow: "0 0 0 1000px transparent inset !important",
  },

  "& input:-webkit-autofill:focus": {
    WebkitBoxShadow: "0 0 0 1000px transparent inset !important",
  },
};

const PacienteLabel = styled.div`
  text-align: center;
  margin-bottom: 15px;

  font-size: 14px;
  font-family: "Inter", system-ui, sans-serif;

  color: rgba(255,255,255,0.85);
  letter-spacing: 1px;

  background: rgba(255,255,255,0.06);
  padding: 8px 14px;
  border-radius: 12px;

  backdrop-filter: blur(6px);
`;