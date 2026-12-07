import { app } from './app.js'
import { initializeDatabase } from './db/database.js'

const PORT = Number(process.env.PORT ?? 3000)

// Create the tables (IF NOT EXISTS) BEFORE accepting requests,
// otherwise the first requests could fail because a table is missing.
await initializeDatabase()

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
