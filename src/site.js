// A small local page that can go down on schedule, and a log of what was really true each second.
import { createServer } from 'node:http';

/** outage: {from, to} in seconds after start, or null. */
export async function startSite(outage) {
  const began = Date.now();
  const isUp = (at = Date.now()) => !(outage && at >= began + outage.from * 1000 && at < began + outage.to * 1000);
  const truth = [{ at: began, up: true }];
  const clock = setInterval(() => truth.push({ at: Date.now(), up: isUp() }), 1000);
  const server = createServer((_req, res) => { res.writeHead(isUp() ? 200 : 503); res.end(isUp() ? 'ok' : 'down'); });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    truth,
    stop: () => { clearInterval(clock); server.closeAllConnections(); server.close(); },
  };
}
