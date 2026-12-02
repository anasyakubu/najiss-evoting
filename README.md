# NAJISS BUK election portal

The React client and Express API use the NACOS ballot, review, confirmation, receipt and committee screens. The NAJISS count shows each office, its candidates, vote shares and outcome. The supplied slate starts in draft with 13 offices and 12 approved nominees. Its placeholder dates are seven and eight days after the first seed. Set the actual dates before publishing.

## Update the existing Vercel deployment

For the two existing Vercel projects, deploy server/ as the backend and client/ as the frontend. The frontend proxies /api to https://najiss-buk-api.vercel.app/api and uses same-origin HTTP-only cookies. Keep the backend project's existing MongoDB URI, database name, signing secret, and other runtime settings. This update requires no seed or migration. Redeploy both projects, sign in once on the frontend, then open Committee → Elections → All or Draft to find saved elections. Publish a draft from its More actions menu when it should be visible to voters. If the backend domain changes, update client/vercel.json. The .env files inside this private handoff contain deployment credentials.

## Installation for a new database

Use Node.js 22 or later and MongoDB Atlas or a MongoDB replica set. The ballot and receipt commit together in a transaction. From the extracted project root, run these PowerShell commands.

~~~powershell
npm ci --prefix server
npm ci --prefix client
~~~

For a separate, new installation, configure its own server environment. Set MONGODB_URI to your database connection, JWT_SECRET to a random secret, and SUPER_ADMIN_PASSWORD to a private password of at least 12 characters. The database name defaults to najiss-buk-election. Keep it separate from the NACOS election. Generate a JWT secret locally with this command.

~~~powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
~~~

~~~powershell
npm run seed:admin
npm run seed:najiss
npm run build
~~~

The admin seed creates the initial committee administrator or resets that administrator's password to the environment value. The election seed fills missing records using stable identifiers and preserves existing votes, names, photos, manifestos, eligibility and dates. Run the election seed on the machine holding the private CSV. The seed reports missing local government areas through the import history.

Run npm run dev:server and npm run dev:client in separate terminals. Open http://localhost:5173. Committee sign-in is at /admin/login. 

## Electors

The private file server/data/jigawa-register.csv contains the registration number, name, LGA, department and level from the supplied register. Keep the source archive and register within the committee. Only the built client belongs in a public static directory.

On Voter sign in, enter the registration number and local government as recorded. Matching ignores letter case and spacing. Students may also use the template's Verify and Create account flow to set a password. Both routes use the same student record and election receipt. Of the 1,196 rows, 23 lack an LGA. The initial seed admits the 1,173 complete records. Correct the missing LGAs from official records and use Committee → Student Import to upload the corrected CSV. Imported LGA spellings are retained.

## Nominations, Senate and results

In Committee → Elections, open Candidates, choose Edit, and save the manifesto or upload the candidate's portrait. The roster leaves unsupplied student IDs, manifestos and photos blank. To add senators later, create the Senate position under Positions, choose the ballot selection limit and add candidates to that position. For separate constituency contests, create a position for each contest. Committee-added candidates become Active when saved, including during a live election. For a nominee previously saved as Pending, use Candidates → Pending → Approve to place them on the ballot. Voters can open the live election, choose Vote now, select a candidate, review the ballot and submit it.

For private progress, open Candidates and choose Issue progress code beside the approved nominee. Share that code privately with the candidate. They can open Candidate progress in the footer and enter the code. The page refreshes their contest every 15 seconds. Issuing a new code replaces the old one. The public Results page follows the committee's live and final publication settings. Upcoming offices without nominees appear as Vacant in results.

## Candidate photographs

The example configuration uses aws-buk-bucket in us-east-1. NAJISS photos use the najiss/elections/ prefix. Use an AWS role or configure a new access-key pair as server environment variables. The server needs GetObject, PutObject and DeleteObject on that prefix. The API redirects readers to short-lived signed photo URLs for private objects. Set S3_ENABLED=false to use local uploads while developing. Keep credentials and the voter register out of public repositories.
