import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";
import { createApp } from "./create-app.js";

const app = createApp(() => env.DB);
const port = 3000;
app.listen(port);

export default httpServerHandler({ port });
