import { useEffect, useState } from 'react'

const empty = { id: '', title: '', artist: '', price: '' }

export default function App() {
  const [albums, setAlbums] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(false)

  const [token, setToken] = useState('')

  const login = async (e) => {
    e.preventDefault()
    const body = JSON.stringify(Object.fromEntries(new FormData(e.target)))
    const res = await fetch('/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    if (!res.ok) return alert('Login fehlgeschlagen')
    setToken((await res.json()).token)
  }

  // Schreibende Anfragen mit Token; bei 401 (z. B. abgelaufen) neu anmelden
  const authFetch = async (url, options) => {
    const res = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) {
      setToken('')
      alert('Bitte neu anmelden')
    }
  }

  // READ
  const load = () => fetch('/albums').then(r => r.json()).then(setAlbums)
  useEffect(() => { load() }, [])

  // CREATE + UPDATE
  const save = async (e) => {
    e.preventDefault()
    const body = JSON.stringify({ ...form, price: Number(form.price) })
    if (editing) {
      await authFetch(`/albums/${form.id}`, { method: 'PUT', body })
    } else {
      await authFetch('/albums', { method: 'POST', body })
    }
    setForm(empty)
    setEditing(false)
    load()
  }

  // DELETE
  const remove = async (id) => {
    await authFetch(`/albums/${id}`, { method: 'DELETE' })
    load()
  }

  const edit = (a) => { setForm(a); setEditing(true) }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 20 }}>
      <h1>Albums</h1>

      {token ? (
        <p>Angemeldet <button onClick={() => setToken('')}>Abmelden</button></p>
      ) : (
        <form onSubmit={login} style={{ marginBottom: 20 }}>
          <input name="username" placeholder="Benutzer" required />
          <input name="password" type="password" placeholder="Passwort" required />
          <button>Anmelden</button>
        </form>
      )}

      <form onSubmit={save}>
        <input name="id" placeholder="ID" value={form.id} onChange={change} disabled={editing} required />
        <input name="title" placeholder="Titel" value={form.title} onChange={change} required />
        <input name="artist" placeholder="Künstler" value={form.artist} onChange={change} required />
        <input name="price" type="number" step="0.01" placeholder="Preis" value={form.price} onChange={change} required />
        <button>{editing ? 'Speichern' : 'Hinzufügen'}</button>
        {editing && <button type="button" onClick={() => { setForm(empty); setEditing(false) }}>Abbrechen</button>}
      </form>

      <table border="1" cellPadding="6" style={{ marginTop: 20, borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Titel</th><th>Künstler</th><th>Preis</th><th></th></tr>
        </thead>
        <tbody>
          {albums.map(a => (
            <tr key={a.id}>
              <td>{a.id}</td><td>{a.title}</td><td>{a.artist}</td><td>{a.price}</td>
              <td>
                <button onClick={() => edit(a)}>Bearbeiten</button>
                <button onClick={() => remove(a.id)}>Löschen</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
