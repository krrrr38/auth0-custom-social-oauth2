import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { storage } from '../storage';

const router = Router();

// GET / - トップページ
router.get('/', (req: Request, res: Response) => {
  const html = `
<!DOCTYPE html>
<html>
<head>
    <title>OAuth2 Server</title>
    <meta charset="utf-8">
</head>
<body>
    <h1>OAuth2 Server</h1>
    <h2>Email Login</h2>
    <form action="/create-session" method="POST">
        <label for="email">Email:</label>
        <input type="email" id="email" name="email" required>
        <button type="submit">Create Session</button>
    </form>
</body>
</html>
  `;
  res.send(html);
});

// POST /create-session
router.post('/create-session', (req: Request, res: Response) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).send('Email is required');
  }

  const sessionId = uuidv4();
  storage.saveSession(sessionId, email);
  
  res.cookie('sessionId', sessionId, { 
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });
  
  res.redirect('/session');
});

// GET /session
router.get('/session', (req: Request, res: Response) => {
  const sessionId = req.cookies.sessionId;
  
  if (!sessionId) {
    return res.status(401).send(`
      <h1>No Session</h1>
      <p>Please <a href="/">login</a> first.</p>
    `);
  }

  const session = storage.getSession(sessionId);
  
  if (!session) {
    return res.status(401).send(`
      <h1>Invalid Session</h1>
      <p>Please <a href="/">login</a> again.</p>
    `);
  }

  const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Session Info</title>
    <meta charset="utf-8">
</head>
<body>
    <h1>Session Information</h1>
    <p><strong>Session ID:</strong> ${session.sessionId}</p>
    <p><strong>Email:</strong> ${session.email}</p>
    <p><a href="/">Back to Home</a></p>
    <p><a href="/sessions">View All Sessions</a></p>
</body>
</html>
  `;
  
  res.send(html);
});

// GET /sessions
router.get("/sessions", (req: Request, res: Response) => {
  const sessions = storage.getAllSessions();

  let sessionsHtml = "";
  sessions.forEach((session) => {
    sessionsHtml += `
      <tr>
        <td>${session.sessionId}</td>
        <td>${session.email}</td>
        <td>
          <form action="/delete-session" method="POST" style="display: inline;">
            <input type="hidden" name="sessionId" value="${session.sessionId}">
            <button type="submit" onclick="return confirm('Are you sure you want to delete this session?')">Delete</button>
          </form>
        </td>
      </tr>
    `;
  });

  const html = `
<!DOCTYPE html>
<html>
<head>
    <title>All Sessions</title>
    <meta charset="utf-8">
    <style>
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <h1>All Sessions</h1>
    <table>
        <thead>
            <tr>
                <th>Session ID</th>
                <th>Email</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            ${sessionsHtml}
        </tbody>
    </table>
    <p><a href="/">Back to Home</a></p>
</body>
</html>
  `;

  res.send(html);
});

// POST /delete-session
router.post("/delete-session", (req: Request, res: Response) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    return res.status(400).send("Session ID is required");
  }

  storage.deleteSession(sessionId);
  res.redirect("/sessions");
});

export { router as pagesRouter };