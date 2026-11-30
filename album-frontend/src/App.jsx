import { useEffect, useState } from 'react'

const empty = { id: '', title: '', artist: '', price: '' }

export default function App() {
  const [albums, setAlbums] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(false)

  // READ
  const load = () => fetch('/albums').then(r => r.json()).then(setAlbums)
  useEffect(() => { load() }, [])

  // CREATE + UPDATE
  const save = async (e) => {
    e.preventDefault()
    const body = JSON.stringify({ ...form, price: Number(form.price) })
    const headers = { 'Content-Type': 'application/json' }
    if (editing) {
      await fetch(`/albums/${form.id}`, { method: 'PUT', headers, body })
    } else {
      await fetch('/albums', { method: 'POST', headers, body })
    }
    setForm(empty)
    setEditing(false)
    load()
  }

  // DELETE
  const remove = async (id) => {
    await fetch(`/albums/${id}`, { method: 'DELETE' })
    load()
  }

  const edit = (a) => { setForm(a); setEditing(true) }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 20 }}>
      <h1>Albums</h1>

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
