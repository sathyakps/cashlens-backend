import 'dotenv/config';

function bool(v: string | undefined, def=false){
  if (v === undefined) return def;
  return ['1','true','yes','y','on'].includes(String(v).toLowerCase());
}

const required = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
};

export const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  clientUrl: required('CLIENT_URL'),
  jwtSecret: required('JWT_SECRET'),
  cookieName: process.env.COOKIE_NAME || 'cl_session',
  cookieSecure: bool(process.env.COOKIE_SECURE, false),

  google: {
    clientId: required('GOOGLE_CLIENT_ID'),
    clientSecret: required('GOOGLE_CLIENT_SECRET'),
    redirectUri: required('GOOGLE_REDIRECT_URI')
  }
};
