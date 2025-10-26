import { useMemo, useState } from 'react'
import './App.css'

const generateId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Date.now().toString(36)

const initialStudents = [
  { id: 1, name: 'Nguyen Van A', score: 8.5 },
  { id: 2, name: 'Tran Thi B', score: 7.2 },
  { id: 3, name: 'Le Van C', score: 9.0 },
]

function App() {
  const [students, setStudents] = useState(initialStudents)
  const [form, setForm] = useState({ name: '', score: '' })
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')

  const filteredStudents = useMemo(() => {
    const normalizedTerm = searchTerm.trim().toLowerCase()

    let result = normalizedTerm
      ? students.filter((student) =>
          student.name.toLowerCase().includes(normalizedTerm),
        )
      : students

    if (sortOrder !== 'none') {
      const sorted = [...result].sort((a, b) =>
        sortOrder === 'asc' ? a.score - b.score : b.score - a.score,
      )
      result = sorted
    }

    return result
  }, [students, searchTerm, sortOrder])

  const resetForm = () => {
    setForm({ name: '', score: '' })
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const name = form.name.trim()
    const scoreValue = Number(form.score)

    if (!name) {
      alert('Vui lòng nhập tên sinh viên.')
      return
    }

    if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 10) {
      alert('Điểm phải nằm trong khoảng 0 đến 10.')
      return
    }

    if (editingId) {
      setStudents((current) =>
        current.map((student) =>
          student.id === editingId
            ? { ...student, name, score: scoreValue }
            : student,
        ),
      )
    } else {
      setStudents((current) => [
        ...current,
        {
          id: generateId(),
          name,
          score: scoreValue,
        },
      ])
    }

    resetForm()
  }

  const startEdit = (student) => {
    setEditingId(student.id)
    setForm({ name: student.name, score: String(student.score) })
  }

  const removeStudent = (id) => {
    const confirmed = window.confirm('Bạn có chắc muốn xóa sinh viên này?')

    if (!confirmed) {
      return
    }

    setStudents((current) => current.filter((student) => student.id !== id))
    if (editingId === id) {
      resetForm()
    }
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="app">
      <h1>Quản Lý Sinh Viên</h1>

      <form className="student-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Họ và tên</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Nhập tên sinh viên"
            value={form.name}
            onChange={handleFieldChange}
          />
        </div>

        <div className="field">
          <label htmlFor="score">Điểm</label>
          <input
            id="score"
            name="score"
            type="number"
            step="0.1"
            min="0"
            max="10"
            placeholder="0 - 10"
            value={form.score}
            onChange={handleFieldChange}
          />
        </div>

        <div className="actions">
          <button className="primary" type="submit">
            {editingId ? 'Cập nhật' : 'Thêm sinh viên'}
          </button>
          {editingId && (
            <button className="secondary" type="button" onClick={resetForm}>
              Hủy
            </button>
          )}
        </div>
      </form>

      <section className="filters" aria-label="Bộ lọc danh sách">
        <div className="field filter-name">
          <label htmlFor="search">Lọc theo tên</label>
          <input
            id="search"
            type="search"
            placeholder="Nhập để tìm sinh viên..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="field filter-sort">
          <label htmlFor="sort">Sắp xếp theo điểm</label>
          <select
            id="sort"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="desc">Cao đến thấp</option>
            <option value="asc">Thấp đến cao</option>
            <option value="none">Giữ nguyên</option>
          </select>
        </div>
      </section>

      {filteredStudents.length === 0 ? (
        <div className="empty-state">Không có sinh viên phù hợp.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Họ và tên</th>
              <th>Điểm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student, index) => (
              <tr key={student.id}>
                <td>{index + 1}</td>
                <td>{student.name}</td>
                <td>{student.score.toFixed(1)}</td>
                <td>
                  <button
                    type="button"
                    className="table-action secondary"
                    onClick={() => startEdit(student)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="table-action danger"
                    onClick={() => removeStudent(student.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default App
