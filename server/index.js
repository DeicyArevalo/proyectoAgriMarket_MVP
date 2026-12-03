import { createApp } from './app.js'

const port = process.env.PORT || 3001
createApp().listen(port, () => console.log(`AgriMarket API en http://localhost:${port}`))
