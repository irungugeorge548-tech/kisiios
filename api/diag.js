export default async function handler(req, res) {
  const p = String(process.env.TIDB_PASSWORD || '');
  res.status(200).json({
    host: process.env.TIDB_HOST || null,
    port: process.env.TIDB_PORT || null,
    user: process.env.TIDB_USER || null,
    database: process.env.TIDB_DATABASE || null,
    passwordLength: p.length,
    passwordFirst2: p.slice(0, 2),
    passwordLast2: p.slice(-2),
    leadingSpace: p !== p.trimStart(),
    trailingSpace: p !== p.trimEnd(),
    vercelEnv: process.env.VERCEL_ENV || null,
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7),
    region: process.env.VERCEL_REGION || null
  });
}
