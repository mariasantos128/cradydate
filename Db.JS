// ============================================================
//  db.js  –  Mini-framework IndexedDB
//  Abra direto no navegador (sem Live Server) para evitar CORS
// ============================================================

const DB_NAME    = "AniversariosCaoticosBD";
const DB_VERSION = 1;
const STORE_NAME = "datas";

// Abre (ou cria) o banco
function abrirBanco() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
        console.log("[db.js] Object store criada com sucesso!");
      }
    };

    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror   = (e) => reject(e.target.error);
  });
}

// Adiciona um registro
async function adicionarData(objeto) {
  const db  = await abrirBanco();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).add(objeto);
    req.onsuccess = () => {
      console.log("[db.js] Data salva! ID:", req.result);
      resolve(req.result);
    };
    req.onerror = (e) => reject(e.target.error);
  });
}

// Lista todos os registros
async function listarDatas() {
  const db  = await abrirBanco();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = (e) => reject(e.target.error);
  });
}

// Remove pelo id
async function removerData(id) {
  const db  = await abrirBanco();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror   = (e) => reject(e.target.error);
  });
}