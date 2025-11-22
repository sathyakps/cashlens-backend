import { OAuth2Client, TokenPayload } from "google-auth-library";
import { env } from "../../config/env";

export class GoogleService {
  private client: OAuth2Client;

  constructor() {
    this.client = new OAuth2Client({
      clientId: env.google.clientId,
      clientSecret: env.google.clientSecret,
      redirectUri: env.google.redirectUri,
    });
  }

  buildAuthUrl(scopes: string[]) {
    return this.client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: scopes,
    });
  }

  async exchangeCode(code: string) {
    const { tokens } = await this.client.getToken(code);

    if (!tokens || !tokens.id_token) {
      throw new Error("Missing tokens from Google OAuth");
    }

    this.client.setCredentials(tokens);

    const ticket = await this.client.verifyIdToken({
      idToken: tokens.id_token,
      audience: env.google.clientId,
    });

    const payload = ticket.getPayload() as TokenPayload;
    return { tokens, payload };
  }

  createClientFromRefreshToken(refresh_token: string) {
    const c = new OAuth2Client({
      clientId: env.google.clientId,
      clientSecret: env.google.clientSecret,
      redirectUri: env.google.redirectUri,
    });

    c.setCredentials({ refresh_token });
    return c;
  }
}

export const googleService = new GoogleService();
