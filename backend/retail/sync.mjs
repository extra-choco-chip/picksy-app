import { readFile, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "pg";
import { parseRetail } from "../../frontend/retail.ts";

const [input, output] = process.argv.slice(2);
if (
  !input ||
  !output ||
  resolve(input) === resolve(output) ||
  !process.env.PICKSY_DATABASE_URL
)
  throw Error(
    "Provide PICKSY_DATABASE_URL and distinct input and output JSON paths",
  );
const batch = parseRetail(JSON.parse(await readFile(input, "utf8")));
const db = new Client({ connectionString: process.env.PICKSY_DATABASE_URL });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query(`CREATE TABLE IF NOT EXISTS retail_reviews (
   store text NOT NULL, sku text NOT NULL, reviewed date NOT NULL, listing jsonb NOT NULL,
   PRIMARY KEY(store,sku,reviewed))`);
  await db.query("LOCK TABLE retail_reviews IN SHARE ROW EXCLUSIVE MODE");
  let added = 0;
  for (const item of batch) {
    const { store, sku, reviewed } = item;
    const params = [store, sku, reviewed, JSON.stringify(item)];
    const insert = await db.query(
      "INSERT INTO retail_reviews VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
      params,
    );
    if (insert.rowCount) added++;
    else if (
      !(
        await db.query(
          "SELECT 1 FROM retail_reviews WHERE store=$1 AND sku=$2 AND reviewed=$3 AND listing=$4::jsonb",
          params,
        )
      ).rowCount
    )
      throw Error("Conflicting same-day review for " + store + " " + sku);
  }
  const { rows } = await db.query(
    "SELECT DISTINCT ON (store,sku) listing FROM retail_reviews ORDER BY store,sku,reviewed DESC",
  );
  const listings = parseRetail(rows.map((r) => r.listing));
  await db.query("COMMIT");
  const temp = output + "." + process.pid + ".tmp";
  await writeFile(temp, JSON.stringify(listings, null, 2) + "\n", {
    flag: "wx",
  });
  await rename(temp, output);
  console.log(
    added + " new reviews, " + listings.length + " products exported",
  );
} catch (e) {
  await db.query("ROLLBACK");
  throw e;
} finally {
  await db.end();
}
