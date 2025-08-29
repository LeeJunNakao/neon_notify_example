
import { Elysia } from "elysia";
import { usersTable } from './db/schema';
import { db } from "./db/db";
import { eq } from 'drizzle-orm';
import { Client} from "pg";

const connectionString = Bun.env.DATABASE_URL;
const client = new Client({ connectionString });

const app = new Elysia().onStart(async () => {    
  await client.connect();
  await client.query('LISTEN user_email_changed');

  console.log('Listening for notifications on user_email_changed...');

  client.on('notification', (msg) => {
    console.log('Received notification:', msg.payload);
  });

}).get("/", async () =>{
    const users = await db.select().from(usersTable);

    return users;
}).post("/", async (context) => {
    const user = context.body as typeof usersTable.$inferInsert;

    await db.insert(usersTable).values(user);

    return { message: "User created successfully!", user };
}).put("/", async (context) => {
    const user = context.body as typeof usersTable.$inferSelect;
    const userId = user.id;

    await db.update(usersTable).set({ email: user.email }).where(eq(usersTable.id, userId));

    return { message: "User updated successfully!", user };
}).listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
