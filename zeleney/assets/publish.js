// Publishing: one commit through the GitHub git-data API. The key only ever travels to api.github.com.
import { pages, renderDocument } from './render.js?v=008db103';
const API = 'https://api.github.com';
export class PublishError extends Error { constructor(msg, code) { super(msg); this.code = code; } }
const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };

export const checkTarget = t => {
  if (!/^[\w.-]+\/[\w.-]+$/.test(t.repo)) return 'El repositorio se escribe como «usuario/nombre».';
  if (!/^[\w.-]+(\/[\w.-]+)*$/.test(t.branch) || t.branch.includes('..')) return 'El nombre de la rama no es válido.';
  if (!/^[\w-]+(\/[\w-]+)*$/.test(t.folder)) return 'La carpeta no es válida.';
  return '';
};

// Every page of the site as finished HTML, so the published pages never lag behind the content.
export const documents = c => [...pages(c), { id: 'coleccion', path: 'maceteros/coleccion/' }].map(p => [p.path + 'index.html', renderDocument(c, p.id, p.path)]);

export async function publish({ key, target, content, base, uploads = {}, force = false, step = () => {} }) {
  const wrong = checkTarget(target); if (wrong) throw new PublishError(wrong, 'target');
  const { repo, branch, folder } = target;
  async function call(path, body, method = body ? 'POST' : 'GET', raw = false) {
    let r;
    try {
      r = await fetch(`${API}/repos/${repo}/${path}`, { method, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', body: body && JSON.stringify(body), headers: { Authorization: 'Bearer ' + key, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
    } catch { throw new PublishError('No hay conexión con GitHub. Comprueba internet y vuelve a intentarlo. Tu borrador sigue guardado.', 'red'); }
    if (r.ok) return r.json();
    if (raw && r.status === 404) return null;
    if (r.status === 401) throw new PublishError('GitHub no reconoce la clave. Puede estar mal copiada o caducada.', 401);
    if (r.status === 403 || r.status === 429) throw new PublishError('GitHub no permite esta acción. La clave necesita permiso de escritura («Contents: Read and write») en este repositorio, o has hecho demasiados intentos seguidos.', 403);
    if (r.status === 404) throw new PublishError('No se encuentra el repositorio o la rama. Revisa los datos y que la clave tenga acceso a ese repositorio.', 404);
    if (r.status === 409 || (r.status === 422 && method === 'PATCH')) throw new PublishError('Alguien ha cambiado el repositorio mientras publicabas. Vuelve a pulsar «Publicar».', 409);
    throw new PublishError(`GitHub ha respondido con un error (${r.status}). Inténtalo de nuevo más tarde. Tu borrador sigue guardado.`, r.status);
  }
  const ref = branch.split('/').map(encodeURIComponent).join('/');
  step('Comprobando la versión publicada…');
  const head = (await call(`git/ref/heads/${ref}`)).object.sha;
  const live = await call(`contents/${folder}/content.json?ref=${head}`, null, 'GET', true);
  const liveVersion = Number.isSafeInteger(live?.version) ? live.version : 0;
  if (!force && liveVersion > base) throw new PublishError('En la web hay una versión más nueva que la que estás editando. Si publicas, tus cambios sustituirán a los de esa versión.', 'version');
  const next = { ...content, version: Math.max(liveVersion, base, content.version) + 1, updated: new Date().toISOString() };
  const used = JSON.stringify(next), pics = Object.entries(uploads).filter(([s]) => used.includes(JSON.stringify(s)));
  const tree = [['content.json', JSON.stringify(next)], ...documents(next)].map(([p, text]) => ({ path: `${folder}/${p}`, mode: '100644', type: 'blob', content: text }));
  let n = 0;
  for (const [src, blob] of pics) {
    step(`Subiendo fotos: ${++n} de ${pics.length}…`);
    tree.push({ path: `${folder}/${src}`, mode: '100644', type: 'blob', sha: (await call('git/blobs', { content: await b64(blob), encoding: 'base64' })).sha });
  }
  // pages of collections that no longer exist
  const now = new Set((next.colecciones || []).map(k => k.id));
  for (const k of Array.isArray(live?.colecciones) ? live.colecciones : []) if (/^[a-z0-9-]+$/.test(k?.id) && !now.has(k.id) && k.id !== 'coleccion') {
    const path = `${folder}/maceteros/${k.id}/index.html`;
    if (await call(`contents/${path}?ref=${head}`, null, 'GET', true).catch(e => { if (e instanceof PublishError) throw e; return true; })) tree.push({ path, mode: '100644', type: 'blob', sha: null });
  }
  step('Publicando…');
  const from = (await call(`git/commits/${head}`)).tree.sha;
  const made = await call('git/trees', { base_tree: from, tree });
  const commit = await call('git/commits', { message: `Zeleney: contenido versión ${next.version}`, tree: made.sha, parents: [head] });
  await call(`git/refs/heads/${ref}`, { sha: commit.sha, force: false }, 'PATCH');
  return { content: next, commit: commit.sha };
}
