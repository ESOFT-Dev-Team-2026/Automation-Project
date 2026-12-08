const test = require("node:test");
const assert = require("node:assert");
const { once } = require("node:events");
const app = require("../src/app");

test("GET /health returns ok", async () => {
  const server = app.listen(0);
  await once(server, "listening");

  try {
    const res = await fetch(`http://localhost:${server.address().port}/health`);
    const body = await res.json();

    assert.strictEqual(res.status, 200);
    assert.strictEqual(body.status, "ok");
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
