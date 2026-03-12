/**
 * Paymate Express 서버
 */

import express from 'express';
import path from 'path';
import apiRouter from './routes/api';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', apiRouter);

/** SPA 폴백: 모든 비-API 경로를 index.html로 */
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Paymate 서버 실행 중: http://localhost:${PORT}`);
});

export default app;
