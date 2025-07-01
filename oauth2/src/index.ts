import express from 'express';
import cookieParser from 'cookie-parser';
import { pagesRouter } from './routes/pages';
import { oauth2Router } from './routes/oauth2';

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// リクエストログ
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ルート
app.use('/', pagesRouter);
app.use('/oauth2', oauth2Router);

// サーバー起動
app.listen(PORT, () => {
  console.log(`OAuth2 server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to get started`);
});