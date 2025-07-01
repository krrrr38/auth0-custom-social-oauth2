import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { storage } from '../storage';

const router = Router();

// OAuth2設定
const CLIENT_SECRET = 'your-client-secret';

// GET /oauth2/authorize
router.get("/authorize", (req: Request, res: Response) => {
  const { client_id, redirect_uri, response_type, state } = req.query;
  console.log({
    request: "authorize",
    client_id,
    redirect_uri,
    response_type,
    state,
  });

  // パラメータ検証
  if (!client_id || !redirect_uri || response_type !== "code") {
    return res.status(400).send(`
      <html>
        <body>
          <h1>Invalid Request</h1>
          <p>Missing or invalid parameters</p>
        </body>
      </html>
    `);
  }

  // セッション確認
  const sessionId = req.cookies.sessionId;
  if (!sessionId) {
    return res.status(401).send(`
      <html>
        <body>
          <h1>Unauthorized</h1>
          <p>User not logged in</p>
        </body>
      </html>
    `);
  }

  const session = storage.getSession(sessionId);
  if (!session) {
    return res.status(401).send(`
      <html>
        <body>
          <h1>Unauthorized</h1>
          <p>Invalid session</p>
        </body>
      </html>
    `);
  }

  // 認証コード生成
  const code = uuidv4();
  storage.saveCode(
    code,
    sessionId,
    client_id as string,
    redirect_uri as string
  );

  // リダイレクト
  const redirectUrl = new URL(redirect_uri as string);
  redirectUrl.searchParams.append("code", code);
  if (state) {
    redirectUrl.searchParams.append("state", state as string);
  }

  res.redirect(redirectUrl.toString());
});

// POST /oauth2/token
router.post("/token", (req: Request, res: Response) => {
  const { grant_type, code, client_id, client_secret, redirect_uri } = req.body;
  console.log({
    request: "token",
    grant_type,
    code,
    client_id,
    client_secret,
    redirect_uri,
  });

  // パラメータ検証
  if (
    grant_type !== "authorization_code" ||
    !code ||
    !client_id ||
    !client_secret ||
    !redirect_uri
  ) {
    return res.status(400).json({
      error: "invalid_request",
      error_description: "Missing or invalid parameters",
    });
  }

  // client_secret検証
  if (client_secret !== CLIENT_SECRET) {
    return res.status(401).json({
      error: "invalid_client",
      error_description: "Invalid client secret",
    });
  }

  // コード検証
  const codeData = storage.getCode(code);
  if (!codeData) {
    return res.status(400).json({
      error: "invalid_grant",
      error_description: "Invalid or expired authorization code",
    });
  }

  // クライアントIDとリダイレクトURI検証
  if (
    codeData.clientId !== client_id ||
    codeData.redirectUri !== redirect_uri
  ) {
    return res.status(400).json({
      error: "invalid_grant",
      error_description: "Code was issued to a different client",
    });
  }

  // コード使用済みにする
  storage.deleteCode(code);

  // アクセストークン生成
  const accessToken = uuidv4();
  storage.saveToken(accessToken, codeData.sessionId);

  res.json({
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: 3600,
  });
});

// GET /oauth2/profile
router.get("/profile", (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  console.log({
    request: "profile",
    authHeader,
  });

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "invalid_token",
      error_description: "Missing or invalid access token",
    });
  }

  const accessToken = authHeader.substring(7);
  const tokenData = storage.getToken(accessToken);

  if (!tokenData) {
    return res.status(401).json({
      error: "invalid_token",
      error_description: "Invalid access token",
    });
  }

  const session = storage.getSession(tokenData.sessionId);
  if (!session) {
    return res.status(401).json({
      error: "invalid_token",
      error_description: "Session not found",
    });
  }

  const responseBody = {
    // 返されたプロファイルにuser_idプロパティは必須です。emailプロパティは任意ですが、強く推奨されます。返される可能性のある属性については、「ユーザープロファイルのルート属性」を参照してください。
    user_id: `tmp-kkaizu-social|${session.email}`,
    email: session.email,
  };
  console.log({
    response: "profile",
    responseBody,
  });
  res.json(responseBody);
});

export { router as oauth2Router };