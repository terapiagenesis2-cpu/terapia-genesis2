
import React from 'react';
import {FirebaseProvider} from "./src/components/FirebaseContext";
import { RamificacionProvider } from "./src/context/RamificacionContext";
import { CorreccionProvider } from "./src/context/LegadoContext";
import { ApartadoProvider } from "./src/context/ApartadoContext";


export const wrapRootElement = ({ element }) => {
  return (
      <FirebaseProvider>
        <RamificacionProvider>
         <CorreccionProvider>
          <ApartadoProvider>
           {element}
          </ApartadoProvider>
        </CorreccionProvider>
       </RamificacionProvider>
    </FirebaseProvider>
  );
};

export const onServiceWorkerUpdateReady = () => {
  const answer = window.confirm(
      `La aplicacion se ha actualizado ` +
      `Necesitas recargarla para no perderte los nuevos cambios`
  )

  if (answer === true) {
    window.location.reload()
  }
}





