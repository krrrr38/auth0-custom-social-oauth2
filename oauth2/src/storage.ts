export interface SessionData {
  sessionId: string;
  email: string;
}

export interface CodeData {
  code: string;
  sessionId: string;
  clientId: string;
  redirectUri: string;
  createdAt: Date;
}

export interface TokenData {
  accessToken: string;
  sessionId: string;
  createdAt: Date;
}

class InMemoryStorage {
  private sessions: Map<string, SessionData> = new Map();
  private codes: Map<string, CodeData> = new Map();
  private tokens: Map<string, TokenData> = new Map();

  // Session storage methods
  saveSession(sessionId: string, email: string): void {
    this.sessions.set(sessionId, { sessionId, email });
  }

  getSession(sessionId: string): SessionData | undefined {
    return this.sessions.get(sessionId);
  }

  getAllSessions(): SessionData[] {
    return Array.from(this.sessions.values());
  }

  deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  // Code storage methods
  saveCode(code: string, sessionId: string, clientId: string, redirectUri: string): void {
    this.codes.set(code, {
      code,
      sessionId,
      clientId,
      redirectUri,
      createdAt: new Date()
    });
  }

  getCode(code: string): CodeData | undefined {
    return this.codes.get(code);
  }

  deleteCode(code: string): void {
    this.codes.delete(code);
  }

  // Token storage methods
  saveToken(accessToken: string, sessionId: string): void {
    this.tokens.set(accessToken, {
      accessToken,
      sessionId,
      createdAt: new Date()
    });
  }

  getToken(accessToken: string): TokenData | undefined {
    return this.tokens.get(accessToken);
  }

  deleteToken(accessToken: string): void {
    this.tokens.delete(accessToken);
  }
}

export const storage = new InMemoryStorage();