import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";
import { userRepo } from "../users/user.repo";
import { env } from "../../config/env";

const CASHLENS_FOLDER = "CashLens";
const CONFIG_SHEET = "CashLens Config";
const CARDS_SHEET = "cards";

export async function getOAuthClientForUser(sub: string): Promise<OAuth2Client> {
  const user = userRepo.findBySub(sub);
  if (!user) throw new Error(`User not found for sub=${sub}`);
  if (!user.refresh_token) throw new Error(`User ${sub} has no refresh token`);

  const client = new OAuth2Client({
    clientId: env.google.clientId,
    clientSecret: env.google.clientSecret,
    redirectUri: env.google.redirectUri,
  });

  client.setCredentials({
    refresh_token: user.refresh_token,
  });

  // Force access token generation
  const token = await client.getAccessToken();
  console.log("Generated access_token:", token?.token);

  return client;
}

export async function ensureBootstrap(oauth: OAuth2Client, sub: string) {
  const { token } = await oauth.getAccessToken();
  if (!token) throw new Error("Failed to generate access token");

  const drive = google.drive({
    version: "v3",
    auth: oauth,
    headers: { Authorization: `Bearer ${token}` },
  });

  const sheets = google.sheets({
    version: "v4",
    auth: oauth,
    headers: { Authorization: `Bearer ${token}` },
  });

  let isNewUser = false;

  // 1. Ensure folder
  const folderSearch = await drive.files.list({
    q: `mimeType='application/vnd.google-apps.folder' and name='${CASHLENS_FOLDER}' and trashed=false`,
    fields: "files(id)",
  });

  let folderId: string;

  if (folderSearch.data.files?.length) {
    folderId = folderSearch.data.files[0].id!;
  } else {
    const created = await drive.files.create({
      requestBody: {
        name: CASHLENS_FOLDER,
        mimeType: "application/vnd.google-apps.folder",
      },
      fields: "id",
    });

    folderId = created.data.id!;
    isNewUser = true;
  }

  // 2. Ensure spreadsheet
  const sheetSearch = await drive.files.list({
    q: `'${folderId}' in parents and mimeType='application/vnd.google-apps.spreadsheet' and name='${CONFIG_SHEET}'`,
    fields: "files(id)",
  });
  console.log("Sheet search result:", sheetSearch.data.files);
  let spreadsheetId: string;

  if (sheetSearch.data.files?.length) {
    spreadsheetId = sheetSearch.data.files[0].id!;
  } else {
    const created = await sheets.spreadsheets.create({
      requestBody: {
        properties: { title: CONFIG_SHEET },
        sheets: [
          {
            properties: { title: CARDS_SHEET },
            data: [
              {
                startRow: 0,
                startColumn: 0,
                rowData: [
                  {
                    values: [
                       { userEnteredValue: { stringValue: "id" } },
                      { userEnteredValue: { stringValue: "bank_code" } },
                      { userEnteredValue: { stringValue: "password_strategy_id" } },
                      { userEnteredValue: { stringValue: "card_last4" } },
                      { userEnteredValue: { stringValue: "card_last6" } },
                      { userEnteredValue: { stringValue: "user_dob" } },
                      { userEnteredValue: { stringValue: "user_mobile_last4" } },
                      { userEnteredValue: { stringValue: "card_network" } },
                      { userEnteredValue: { stringValue: "opening_date" } },
                      { userEnteredValue: { stringValue: "statement_day" } },
                      { userEnteredValue: { stringValue: "anniv_day" } },
                      { userEnteredValue: { stringValue: "anniv_month" } },
                      { userEnteredValue: { stringValue: "credit_limit_minor" } },
                      { userEnteredValue: { stringValue: "annual_fee_minor" } },
                      { userEnteredValue: { stringValue: "fee_waiver_threshold_minor" } },
                      { userEnteredValue: { stringValue: "foreign_markup_bps" } },
                      { userEnteredValue: { stringValue: "auto_debit_enabled" } },
                      { userEnteredValue: { stringValue: "statement_source_preference" } },
                      { userEnteredValue: { stringValue: "reward_program_alias" } },
                      { userEnteredValue: { stringValue: "notes" } },
                      { userEnteredValue: { stringValue: "updated_at" } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      fields: "spreadsheetId",
    });

    spreadsheetId = created.data.spreadsheetId!;

    await drive.files.update({
      fileId: spreadsheetId,
      addParents: folderId,
      fields: "id, parents",
    });

    isNewUser = true;
  }

  return {
    isNewUser,
    folderId,
    spreadsheetId,
    cardsSheetName: CARDS_SHEET,
  };
}

/**
 * Retrieve dynamic headers from row 1 of the sheet.
 */
export async function getSheetHeaders(
  oauth: OAuth2Client,
  spreadsheetId: string
): Promise<string[]> {
  const { token } = await oauth.getAccessToken();
  const sheetsApi = google.sheets({ version: "v4", auth: oauth,  headers: { Authorization: `Bearer ${token}` } });

  const resp = await sheetsApi.spreadsheets.values.get({
    spreadsheetId,
    range: `${CARDS_SHEET}!1:1`,
  });

  return resp.data.values?.[0] ?? [];
}

/**
 * READ all cards
 */
export async function readCardsConfig(oauth: OAuth2Client, sub: string) {
  const { spreadsheetId } = await ensureBootstrap(oauth, sub);
  console.log("Reading cards from spreadsheetId:", spreadsheetId);
  const headers = await getSheetHeaders(oauth, spreadsheetId);
  console.log("Card sheet headers:", headers);
  const { token } = await oauth.getAccessToken();
  console.log("Using access token:", token);
  const sheetsApi = google.sheets({ version: "v4", auth: oauth,  headers: { Authorization: `Bearer ${token}` } });

  const resp = await sheetsApi.spreadsheets.values.get({
    spreadsheetId,
    range: `${CARDS_SHEET}!A2:ZZ`,
  });

  const rows = resp.data.values ?? [];

  return rows.map((cols) => {
    const obj: any = {};
    headers.forEach((h, i) => (obj[h] = cols[i] ?? ""));

    // Optional casting
    if (obj.statement_day) obj.statement_day = Number(obj.statement_day);
    if (obj.auto_debit_enabled) obj.auto_debit_enabled = obj.auto_debit_enabled === "true";

    return obj;
  });
}

/**
 * CREATE new card
 */
export async function createCardConfig(oauth: OAuth2Client, sub: string, payload: any) {
  const { spreadsheetId } = await ensureBootstrap(oauth, sub);
  const headers = await getSheetHeaders(oauth, spreadsheetId);
  const { token } = await oauth.getAccessToken();
  const sheetsApi = google.sheets({ version: "v4", auth: oauth,  headers: { Authorization: `Bearer ${token}` } });

  const id = payload.id || `CARD-${Date.now()}`;
  const updated_at = new Date().toISOString();

  const row = headers.map((h) => {
    if (h === "id") return id;
    if (h === "updated_at") return updated_at;
    return payload[h] ?? "";
  });

  await sheetsApi.spreadsheets.values.append({
    spreadsheetId,
    range: `${CARDS_SHEET}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [row] },
  });

  return { id, ...payload, updated_at };
}

/**
 * UPDATE existing card (rewrite row)
 */
export async function updateCardConfig(oauth: OAuth2Client, sub: string, id: string, payload: any) {
  const { spreadsheetId } = await ensureBootstrap(oauth, sub);
  const headers = await getSheetHeaders(oauth, spreadsheetId);

  const { token } = await oauth.getAccessToken();
  const sheetsApi = google.sheets({ version: "v4", auth: oauth,  headers: { Authorization: `Bearer ${token}` } });
  const resp = await sheetsApi.spreadsheets.values.get({
    spreadsheetId,
    range: `${CARDS_SHEET}!A2:ZZ`,
  });

  const rows = resp.data.values ?? [];
  const rowIndex = rows.findIndex((r) => r[0] === id);

  if (rowIndex === -1) throw new Error("Card not found");

  const updated_at = new Date().toISOString();

  const newRow = headers.map((h, i) => {
    if (h === "id") return id;
    if (h === "updated_at") return updated_at;
    return payload[h] ?? rows[rowIndex][i] ?? "";
  });

  const sheetRow = rowIndex + 2; // A2 is row index 2

  await sheetsApi.spreadsheets.values.update({
    spreadsheetId,
    range: `${CARDS_SHEET}!A${sheetRow}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [newRow] },
  });

  return { id, ...payload, updated_at };
}

/**
 * DELETE card row
 */
export async function deleteCardConfig(oauth: OAuth2Client, sub: string, id: string) {
  const { spreadsheetId } = await ensureBootstrap(oauth, sub);

  const { token } = await oauth.getAccessToken();
  const sheetsApi = google.sheets({ version: "v4", auth: oauth,  headers: { Authorization: `Bearer ${token}` } });

  const resp = await sheetsApi.spreadsheets.values.get({
    spreadsheetId,
    range: `${CARDS_SHEET}!A2:ZZ`,
  });

  const rows = resp.data.values ?? [];
  const rowIndex = rows.findIndex((r) => r[0] === id);

  if (rowIndex === -1) throw new Error("Card not found");

  await sheetsApi.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: 0,
              dimension: "ROWS",
              startIndex: rowIndex + 1,
              endIndex: rowIndex + 2,
            },
          },
        },
      ],
    },
  });

  return { success: true };
}
