// src/utilidades/generadorCodigo.js
export function generarCodigoLicencia() {
  const fecha = new Date();
  const anio = fecha.getFullYear().toString().slice(-2);
  const aleatorio = Math.floor(1000 + Math.random() * 9000);
  return `LIC-${anio}${aleatorio}`;
}

export function generarCodigoTramite() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${y}${m}${d}-${random}`;
}
