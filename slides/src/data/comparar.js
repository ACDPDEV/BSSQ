export const PILA_ROWS = [
  ["Estructura", "valores[64] + longitud", "cima* + cantidad (nodos)"],
  ["Tope", "64 fijo: apilar falla si llena", "Sin tope fijo: falla solo sin memoria"],
  ["Apilar", "Índice O(1)", "new en cima O(1)"],
  ["Desapilar", "Índice O(1)", "Cima O(1), con delete"],
  ["Ver cima", "valores[longitud − 1]", "cima → valor"],
  ["Vaciar", "longitud = 0 (datos quedan)", "Recorre y delete nodo por nodo"],
  ["Memoria", "Contigua para 64", "Nodos según uso"],
];
export const PILA_FOOT = "Misma interfaz apilar / desapilar / ver_cima; cambia dónde viven los datos y el tope de 64.";
export const COLA_ROWS = [
  ["Estructura", "valores[64] + longitud", "frente* + fondo* + cantidad"],
  ["Tope", "64 fijo: encolar falla si llena", "Sin tope: encolar siempre entra"],
  ["Encolar", "Índice O(1)", "Fondo O(1) con new"],
  ["Desencolar", "Desplaza a la izquierda O(n)", "Frente O(1), con delete"],
  ["Ver frente", "valores[0]", "frente → valor"],
  ["Vaciar", "longitud = 0 (datos quedan)", "Recorre y delete; fondo = null"],
  ["Memoria", "Contigua para 64", "Nodos según uso"],
];
export const COLA_FOOT = "Misma interfaz encolar / desencolar / ver_frente; la lista evita el desplazamiento O(n) del arreglo.";
