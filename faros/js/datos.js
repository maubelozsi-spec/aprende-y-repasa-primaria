// ============================================================
// Los Faros Apagados — acceso a Firestore.
//
// Colecciones (prefijo "far"):
//   farPartidas  una aventura abierta por el docente para una o varias
//                clases (clases: lista de ids; las primeras partidas
//                guardaban una sola en "clase"):
//                cuadrillas, quién está en cada una (miembros, por
//                identificador público, nunca la clave), modo del chat,
//                ranking visible o no y la luz de cada cuadrilla.
//   farEquipos   lo que hace cada cuadrilla en esa partida (id
//                "{partida}__{cuadrilla}"): paso, opciones,
//                justificaciones, compromisos y la puntuación del docente.
//   farChat      mensajes de consejo entre cuadrillas. Solo se ven los
//                que están "visible"; en modo revisión entran como
//                "pendiente" hasta que el docente los aprueba.
//
// Consumo (plan Spark), clase de 25 con 6 cuadrillas y una sesión:
//   - Escrituras del alumnado: solo al elegir, al pulsar Seguir o al
//     salir de un cuadro de texto; nunca por pulsación. Unas 15-20 por
//     cuadrilla → ~120. Chat: 1 por mensaje.
//   - Lecturas: cada alumno escucha la partida, SU equipo y el chat
//     visible. Con 60 mensajes en la sesión ≈ 25 × 60 = 1.500 lecturas;
//     el docente escucha partida, 6 equipos y el chat. Total por sesión
//     muy por debajo de 5.000 lecturas.
// ============================================================

import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, limit, onSnapshot, serverTimestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import { db } from "../../js/firebase-init.js";
import { CUADRILLAS } from "./aventuras.js";

const PARTIDAS = "farPartidas";
const EQUIPOS = "farEquipos";
const CHAT = "farChat";

export const idEquipo = (partidaId, cuadrilla) => partidaId + "__" + cuadrilla;

// ---------- partidas ----------

export async function crearPartida(teacherId, datos) {
  const ref = doc(collection(db, PARTIDAS));
  const lote = writeBatch(db);
  const usadas = CUADRILLAS.filter((c) => Object.values(datos.miembros).includes(c.id));
  lote.set(ref, {
    teacherId,
    aventura: datos.aventura,
    clases: datos.clases || [],
    estado: "abierta",
    chat: "revision",
    ranking: false,
    cuadrillas: usadas.map((c) => c.id),
    miembros: datos.miembros,
    luz: Object.fromEntries(usadas.map((c) => [c.id, 0])),
    acumuladoPrevio: datos.acumuladoPrevio || 0,
    creadaEn: serverTimestamp(),
    actualizadoEn: serverTimestamp(),
  });
  usadas.forEach((c) => {
    lote.set(doc(db, EQUIPOS, idEquipo(ref.id, c.id)), {
      teacherId, partidaId: ref.id, cuadrilla: c.id,
      paso: 0, ch: {}, why: {}, com: {},
      r: {}, rm: 0, ayuda: 0, roles: 0,
      porId: "", actualizadoEn: serverTimestamp(),
    });
  });
  await lote.commit();
  return ref.id;
}

export function escucharPartidasDelDocente(teacherId, cb) {
  const q = query(collection(db, PARTIDAS), where("teacherId", "==", teacherId));
  return onSnapshot(q, (snap) => {
    const lista = snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    lista.sort((a, b) => (b.creadaEn?.seconds || 0) - (a.creadaEn?.seconds || 0));
    cb(lista);
  });
}

// Partidas abiertas del docente del alumno en las que está en alguna
// cuadrilla. El filtro por teacherId lo exigen las reglas.
export async function partidasDelAlumno(publicId, teacherId) {
  const q = query(collection(db, PARTIDAS),
    where("teacherId", "==", teacherId), where("estado", "==", "abierta"));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => Object.assign({ id: d.id }, d.data()))
    .filter((p) => p.miembros && p.miembros[publicId])
    .sort((a, b) => (b.creadaEn?.seconds || 0) - (a.creadaEn?.seconds || 0));
}

export function escucharPartida(id, cb) {
  return onSnapshot(doc(db, PARTIDAS, id), (s) => cb(s.exists() ? Object.assign({ id: s.id }, s.data()) : null));
}

export async function actualizarPartida(id, cambios) {
  await updateDoc(doc(db, PARTIDAS, id), Object.assign({ actualizadoEn: serverTimestamp() }, cambios));
}

export async function borrarPartida(partida) {
  const lote = writeBatch(db);
  (partida.cuadrillas || []).forEach((c) => lote.delete(doc(db, EQUIPOS, idEquipo(partida.id, c))));
  const msgs = await getDocs(query(collection(db, CHAT),
    where("partidaId", "==", partida.id), where("teacherId", "==", partida.teacherId)));
  msgs.forEach((m) => lote.delete(m.ref));
  lote.delete(doc(db, PARTIDAS, partida.id));
  await lote.commit();
}

// ---------- equipos ----------

export function escucharEquipo(partidaId, cuadrilla, cb) {
  return onSnapshot(doc(db, EQUIPOS, idEquipo(partidaId, cuadrilla)),
    (s) => cb(s.exists() ? s.data() : null));
}

export function escucharEquipos(partidaId, teacherId, cb) {
  const q = query(collection(db, EQUIPOS), where("partidaId", "==", partidaId), where("teacherId", "==", teacherId));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))));
}

// Lo que escribe el alumnado: solo paso, ch.N, why.N, com.N y quién
// lo ha guardado (porId, su identificador público). Las reglas no le
// dejan tocar la puntuación.
export async function guardarEquipo(partidaId, cuadrilla, publicId, cambios) {
  await updateDoc(doc(db, EQUIPOS, idEquipo(partidaId, cuadrilla)),
    Object.assign({ porId: publicId, actualizadoEn: serverTimestamp() }, cambios));
}

// Puntuación del docente: la guarda en el equipo y recalcula la luz de
// la cuadrilla en la partida, en un solo lote.
export async function puntuar(partidaId, cuadrilla, cambios, luzNueva) {
  const lote = writeBatch(db);
  lote.update(doc(db, EQUIPOS, idEquipo(partidaId, cuadrilla)), cambios);
  lote.update(doc(db, PARTIDAS, partidaId), { ["luz." + cuadrilla]: luzNueva, actualizadoEn: serverTimestamp() });
  await lote.commit();
}

export function luzDe(eq) {
  if (!eq) return 0;
  const r = eq.r || {};
  return [0, 1, 2].reduce((a, k) => a + (Number(r[k]) || 0), 0)
    + (Number(eq.rm) || 0) + (Number(eq.ayuda) || 0) + (Number(eq.roles) || 0);
}

// ---------- chat ----------

export async function enviarMensaje(partida, cuadrilla, publicId, texto) {
  await addDoc(collection(db, CHAT), {
    teacherId: partida.teacherId,
    partidaId: partida.id,
    cuadrilla,
    autorId: publicId,
    texto: String(texto).slice(0, 280),
    estado: partida.chat === "directo" ? "visible" : "pendiente",
    ts: serverTimestamp(),
  });
}

// Alumnado: solo los mensajes visibles (la consulta tiene que llevar los
// tres filtros para que las reglas la acepten).
export function escucharChatVisible(partida, cb) {
  const q = query(collection(db, CHAT),
    where("partidaId", "==", partida.id), where("teacherId", "==", partida.teacherId),
    where("estado", "==", "visible"), limit(200));
  return onSnapshot(q, (snap) => cb(ordenar(snap)));
}

export function escucharChatDocente(partidaId, teacherId, cb) {
  const q = query(collection(db, CHAT), where("partidaId", "==", partidaId), where("teacherId", "==", teacherId));
  return onSnapshot(q, (snap) => cb(ordenar(snap)));
}

function ordenar(snap) {
  return snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))
    .sort((a, b) => (a.ts?.seconds || 9e12) - (b.ts?.seconds || 9e12));
}

export async function cambiarMensaje(id, estado) {
  await updateDoc(doc(db, CHAT, id), { estado });
}

export async function borrarMensaje(id) {
  await deleteDoc(doc(db, CHAT, id));
}

export { getDoc, doc, db };
