// Excel logic only (no Vue), so it can be unit tested. xlsx is loaded on first use.
export const COLUMNS = [
  'StudentCode', 'StudentName', 'StudentNameEnglish', 'Gender', 'DOB', 'ClassName',
  'Status', 'StudentPhoneNumber', 'StudentEmail', 'POD', 'StudentAddress'
]
const REQUIRED = ['StudentCode', 'StudentName', 'StudentNameEnglish', 'Gender', 'ClassName']
export const MAX_ROWS = 1000
const MAX_BYTES = 5 * 1024 * 1024

const loadXlsx = () => import('xlsx')
const text = value => String(value ?? '').trim()

async function save(rows, fileName) {
  const XLSX = await loadXlsx()
  // string values become text cells, never formulas
  const sheet = XLSX.utils.aoa_to_sheet([COLUMNS, ...rows.map(row => COLUMNS.map(key => row[key] ?? ''))])
  sheet['!cols'] = COLUMNS.map(() => ({ wch: 20 }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Students')
  XLSX.writeFile(book, fileName)
}

export const exportStudents = students => save(
  students.map(s => ({
    ...s,
    DOB: s.DOB?.slice(0, 10),
    Status: s.StudentStatus === 1 ? 'Active' : 'Inactive'
  })),
  `students_${new Date().toLocaleDateString('en-CA')}.xlsx`
)

export const downloadTemplate = () => save([], 'students_template.xlsx')

function toIsoDate(value) {
  if (value === '' || value == null) return null
  // Excel date cells arrive as day serials counted from 1899-12-30 (UTC avoids time zone shifts)
  if (typeof value === 'number') {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86_400_000)
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
  }
  const [, y, m, d] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value)) ?? []
  if (!y) return undefined
  const date = new Date(Date.UTC(+y, m - 1, +d))
  return date.getUTCDate() === +d ? date.toISOString().slice(0, 10) : undefined
}

/** @returns {{ students: object[], errors: { row: number, field: string, code: string }[] }} */
export async function parseStudents(file, classes) {
  const fail = code => ({ students: [], errors: [{ row: 0, field: '', code }] })
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) return fail('invalid_file_type')
  if (file.size > MAX_BYTES) return fail('file_too_large')

  const XLSX = await loadXlsx()
  // CSV is decoded as UTF-8 (Khmer text) and kept as raw strings (leading zeros)
  const book = /\.csv$/i.test(file.name)
    ? XLSX.read(await file.text(), { type: 'string', raw: true })
    : XLSX.read(await file.arrayBuffer())
  const [header = [], ...lines] = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { header: 1, defval: '' })

  const names = header.map(text)
  if (REQUIRED.some(key => !names.includes(key))) return fail('missing_columns')

  // keep the spreadsheet row number, then drop blank lines
  const filled = lines.map((line, i) => ({ line, row: i + 2 })).filter(({ line }) => line.some(text))
  if (!filled.length) return fail('file_empty')
  if (filled.length > MAX_ROWS) return fail('too_many_rows')

  const classIds = new Map(classes.map(c => [text(c.label).toLowerCase(), c.value]))
  const seen = new Set()
  const errors = []

  const students = filled.map(({ line, row }) => {
    const cell = Object.fromEntries(names.map((name, i) => [name, line[i]]))
    const error = (field, code) => errors.push({ row, field, code })
    REQUIRED.forEach(key => text(cell[key]) || error(key, 'required_field'))

    const code = text(cell.StudentCode)
    if (code && seen.has(code.toLowerCase())) error('StudentCode', 'duplicate_code')
    seen.add(code.toLowerCase())

    const gender = text(cell.Gender).toUpperCase()
    if (gender && !['MALE', 'FEMALE'].includes(gender)) error('Gender', 'invalid_value')

    const classId = classIds.get(text(cell.ClassName).toLowerCase())
    if (text(cell.ClassName) && classId === undefined) error('ClassName', 'class_not_found')

    const status = text(cell.Status).toLowerCase()
    if (status && !['active', 'inactive'].includes(status)) error('Status', 'invalid_value')

    const email = text(cell.StudentEmail)
    if (email && !/^\S+@\S+\.\S+$/.test(email)) error('StudentEmail', 'invalid_email')

    const dob = toIsoDate(cell.DOB)
    if (dob === undefined) error('DOB', 'invalid_date')

    return {
      StudentCode: code,
      StudentName: text(cell.StudentName),
      StudentNameEnglish: text(cell.StudentNameEnglish),
      Gender: gender,
      DOB: dob,
      ClassId: classId,
      StudentStatus: status === 'inactive' ? 0 : 1,
      StudentPhoneNumber: text(cell.StudentPhoneNumber),
      StudentEmail: email,
      POD: text(cell.POD),
      StudentAddress: text(cell.StudentAddress)
    }
  })

  return { students, errors }
}
