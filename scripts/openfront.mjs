// Les appels à l'API publique d'OpenFront. À partir du 25 décembre 2026, elle refuse les appels sans clé. La clé se
// demande sur https://api.openfront.io/developers et se range dans le secret OPENFRONT_API_KEY du dépôt. Une clé dure
// 90 jours au plus : il faut en créer une nouvelle avant qu'elle expire, sur la même page. Avec la clé, chaque appel
// envoie aussi le nom du bot donné à la demande de clé, sinon OpenFront répond 403. Sans le secret, les appels partent
// sans clé, comme avant.
export const API = "https://api.openfront.io/public";
export const BOT_NAME = "frclan-fr";
const KEY = process.env.OPENFRONT_API_KEY?.trim();

// OpenFront refuse la clé (401) ou le nom (403) : tous les appels suivants seraient refusés aussi. Le script s'arrête
// au lieu de les compter comme des parties introuvables ou des profils masqués.
export class Refused extends Error {}

// fetch sur un chemin de l'API (« /clan/FR/members… »), avec la clé quand il y en a une. Les options (signal…) passent.
export async function openfront(path, init = {}) {
  const headers = { Accept: "application/json" };
  if (KEY) Object.assign(headers, { Authorization: `Bearer ${KEY}`, "User-Agent": BOT_NAME });
  const res = await fetch(`${API}${path}`, { ...init, headers });
  if (res.status === 401 || res.status === 403) {
    const why = !KEY
      ? "OpenFront refuse les appels sans clé : il faut le secret OPENFRONT_API_KEY"
      : res.status === 401
        ? "OpenFront refuse la clé OPENFRONT_API_KEY : expirée, révoquée ou mal copiée ?"
        : `OpenFront refuse le nom ${BOT_NAME} : il doit être celui donné à la demande de clé`;
    // Sans l'identifiant d'un joueur : les journaux d'Actions sont publics.
    const where = path.split("?")[0].replace(/^\/player\/.*/, "/player/…");
    throw new Refused(`${where} -> HTTP ${res.status} : ${why}`);
  }
  return res;
}
