// List every store linked to your secret key.  Run: node list-stores.js
import { paginate } from "./client.js";

let count = 0;
console.log("id\tname\tdomain");
for await (const store of paginate("/stores", { limit: 100 })) {
    count++;
    console.log(`${store.id}\t${store.name || ""}\t${store.domain || ""}`);
}
console.log(`\n${count} store(s).`);
