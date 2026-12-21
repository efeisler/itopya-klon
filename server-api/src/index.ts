// Express katalog API'si. Çalıştırma: npm run api  (varsayılan port 3001)
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import { catalogRouter } from './routes/catalog'
import { productsRouter } from './routes/products'
import { db } from './lib/db'
import { fail, HttpError, ok } from './lib/http'

const app = express()
const port = Number(process.env.API_PORT ?? 3001)

app.use(cors())
app.use(express.json())

// Basit istek günlüğü
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`)
  next()
})

// GET /api/health
app.get('/api/health', (_req, res) => {
  ok(res, { status: 'ok', products: db.products.length })
})

app.use('/api', productsRouter)
app.use('/api', catalogRouter)

// Tanımsız uç → 404
app.use((req, res) => {
  fail(res, 404, `Uç bulunamadı: ${req.method} ${req.path}`)
})

// Merkezi hata yakalayıcı (Express 5 async hataları da buraya iletir)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return fail(res, err.status, err.message)
  console.error(err)
  fail(res, 500, 'Sunucu hatası')
})

app.listen(port, () => {
  console.log(`Katalog API http://localhost:${port}/api adresinde çalışıyor`)
})
