/**
 * Animated diagram scripts for the topic videos, keyed by topic name.
 *
 * cast:  the actors, drawn left to right (keep names short).
 * steps: one entry per step of the topic, in order: a short caption, then beats.
 *   [from, to, 'label']  a message travelling from one actor to another
 *   [at, 'label']        a note on one actor (something it does or holds)
 *   A label starting with '!' is a failure: the message is lost or rejected.
 */
export type Beat = [number, number, string] | [number, string];
export type VideoStep = [string, ...Beat[]];
export interface TopicVideo {
  cast: string[];
  steps: VideoStep[];
}

export const topicVideos: Record<string, TopicVideo> = {
  // ───────────── Protocols ─────────────
  'HTTP / HTTPS': {
    cast: ['Browser', 'Server'],
    steps: [
      ['Connect, then secure with TLS', [0, 1, 'TCP connect'], [0, 1, 'TLS hello'], [1, 0, 'certificate']],
      ['Send the request', [0, 1, 'GET /home + cookies']],
      ['Status code + content', [1, 0, '200 OK + HTML']],
      ['Fetch the rest the same way', [0, 1, 'GET /app.css'], [0, 1, 'GET /logo.png'], [1, 0, '200 OK ×2']],
    ],
  },
  'TCP': {
    cast: ['Client', 'Server'],
    steps: [
      ['Three-way handshake', [0, 1, 'SYN'], [1, 0, 'SYN-ACK'], [0, 1, 'ACK']],
      ['Data goes out in numbered segments', [0, 1, 'seg #1'], [0, 1, 'seg #2'], [0, 1, 'seg #3']],
      ['Missing pieces are sent again', [1, 0, 'ACK 1, 3 (no 2)'], [0, 1, 'seg #2 again']],
      ['Reassembled in order', [1, '1 · 2 · 3 → app']],
    ],
  },
  'UDP': {
    cast: ['App', 'UDP', 'Receiver'],
    steps: [
      ['Hand over message + address', [0, 1, 'msg → 10.0.0.5:53']],
      ['Sent at once, no handshake', [1, 2, 'datagram']],
      ['Lost? Nobody resends it', [1, 2, '!datagram lost'], [1, 2, 'next datagram']],
      ['The app copes with the gap', [2, 'skip a frame, carry on']],
    ],
  },
  'WebSocket': {
    cast: ['Browser', 'Server'],
    steps: [
      ['Ask to upgrade', [0, 1, 'GET /chat  Upgrade: websocket']],
      ['Server agrees', [1, 0, '101 Switching Protocols']],
      ['One connection, kept open', [0, 'open ⇄'], [1, 'open ⇄']],
      ['Either side sends any time', [1, 0, 'new message!'], [0, 1, 'typing…'], [1, 0, 'price update']],
    ],
  },
  'gRPC': {
    cast: ['.proto', 'Client', 'Server'],
    steps: [
      ['Describe the service once', [0, 'service Users { GetUser }']],
      ['Generate code for both sides', [0, 1, 'client stub'], [0, 2, 'server stub']],
      ['Call it like a local function', [1, 'getUser(42)'], [1, 2, 'binary over HTTP/2']],
      ['Result comes back the same way', [2, 'run GetUser'], [2, 1, 'User{42, "Ana"}']],
    ],
  },
  'DNS': {
    cast: ['Computer', 'Resolver', 'Root', '.com', 'example.com'],
    steps: [
      ['Check the local cache', [0, 'cache: example.com? no']],
      ['Ask a resolver', [0, 1, 'example.com?']],
      ['Root → .com → name server', [1, 2, '?'], [2, 1, 'ask .com'], [1, 3, '?'], [3, 1, 'ask ns1'], [1, 4, '?']],
      ['Answer, cached on the way', [4, 1, '93.184.216.34'], [1, 0, '93.184.216.34'], [0, 'cached for TTL']],
    ],
  },
  'SSH': {
    cast: ['You', 'Server'],
    steps: [
      ['Connect on port 22', [0, 1, 'connect :22']],
      ['Server proves who it is', [1, 0, 'host key'], [0, 'trust this key? yes']],
      ['Agree on session keys', [0, 1, 'key exchange'], [1, 0, 'key exchange']],
      ['Log in with your key', [0, 1, 'signed with SSH key'], [1, 0, 'encrypted shell $']],
    ],
  },
  'FTP / SFTP': {
    cast: ['Client', 'Server'],
    steps: [
      ['Connect: 21 (FTP) or 22 (SFTP)', [0, 1, 'connect :22 (SFTP)']],
      ['Log in', [0, 1, 'user + password / key'], [1, 0, 'welcome']],
      ['Browse, upload, download', [0, 1, 'ls /reports'], [0, 1, 'put sales.csv'], [1, 0, 'get q3.pdf']],
      ['SFTP encrypts it all; FTP doesn\'t', [0, 1, '🔒 SFTP: encrypted'], [0, 1, '!FTP: readable password']],
    ],
  },
  'SMTP': {
    cast: ['Mail app', 'Your server', 'DNS', 'Their server', 'Recipient'],
    steps: [
      ['Hand the message over', [0, 1, 'SMTP: send mail']],
      ['Look up their mail server', [1, 2, 'MX for gmail.com?'], [2, 1, 'mx.google.com']],
      ['Deliver it', [1, 3, 'SMTP: deliver']],
      ['Read later with IMAP', [4, 3, 'IMAP: any mail?'], [3, 4, '1 new message']],
    ],
  },
  'MQTT': {
    cast: ['Sensor', 'Broker', 'App', 'Display'],
    steps: [
      ['Everyone connects to the broker', [0, 1, 'connect'], [2, 1, 'connect'], [3, 1, 'connect']],
      ['Publish to a topic', [0, 1, 'kitchen/temp = 21°']],
      ['Broker forwards to subscribers', [1, 2, 'kitchen/temp = 21°'], [1, 3, 'kitchen/temp = 21°']],
      ['Senders and receivers stay apart', [0, 'offline'], [1, 'keeps working'], [2, 'still subscribed']],
    ],
  },
  'QUIC / HTTP/3': {
    cast: ['Phone', 'Server'],
    steps: [
      ['Connect + encrypt in one trip', [0, 1, 'hello + keys'], [1, 0, 'hello + keys + data']],
      ['Over UDP, made reliable by QUIC', [0, 1, 'UDP packets (QUIC)']],
      ['A loss delays only its stream', [1, 0, 'stream 1 ✓'], [1, 0, '!stream 2 packet lost'], [1, 0, 'stream 3 ✓']],
      ['Survives a network change', [0, 'Wi-Fi → mobile data'], [0, 1, 'same connection ID']],
    ],
  },
  'TLS / SSL': {
    cast: ['Client', 'Server'],
    steps: [
      ['Client hello', [0, 1, 'hello: AES, ChaCha20…']],
      ['Server picks + sends certificate', [1, 0, 'use AES + certificate']],
      ['Check the certificate', [0, 'valid? right site? ✓']],
      ['Shared key, then all encrypted', [0, 1, 'key share'], [1, 0, 'key share'], [0, 1, '🔒 encrypted data']],
    ],
  },

  // ───────────── Authentication ─────────────
  'Basic Auth': {
    cast: ['Client', 'Server'],
    steps: [
      ['Join username and password', [0, 'ana:s3cret']],
      ['Base64 into a header', [0, 'YW5hOnMzY3JldA=='], [0, 1, 'Authorization: Basic YW5h…']],
      ['Checked on every request', [1, 'decode → check'], [1, 0, '200 OK'], [0, 1, 'Basic YW5h… (again)']],
    ],
  },
  'API Key': {
    cast: ['Dashboard', 'Your app', 'API'],
    steps: [
      ['Create a key', [0, 1, 'key: sk_live_9f2…']],
      ['Send it with every request', [1, 2, 'X-API-Key: sk_live_9f2…']],
      ['Identify the app, apply limits', [2, 'app = Acme · 100 req/min'], [2, 1, '200 OK']],
      ['Leaked? Revoke and replace', [0, '!revoke sk_live_9f2…'], [0, 1, 'new key']],
    ],
  },
  'Bearer Token / JWT': {
    cast: ['App', 'Auth server', 'API'],
    steps: [
      ['Log in', [0, 1, 'username + password']],
      ['Get a signed token', [1, 'sign {user: 42, exp: 1h}'], [1, 0, 'JWT eyJhbGci…']],
      ['Send it with each request', [0, 2, 'Bearer eyJhbGci…']],
      ['Check signature + expiry', [2, 'signature ✓  not expired ✓'], [2, 0, '200 OK']],
    ],
  },
  'OAuth 2.0': {
    cast: ['You', 'App', 'Google', 'Google API'],
    steps: [
      ['App sends you to log in', [1, 0, 'redirect'], [0, 2, 'log in']],
      ['Approve the access', [2, 0, 'allow "read contacts"?'], [0, 2, 'Allow']],
      ['Code → access token', [2, 1, 'code'], [1, 2, 'code + secret'], [2, 1, 'access token']],
      ['Call the API within limits', [1, 3, 'Bearer token'], [3, 1, 'contacts']],
    ],
  },
  'OpenID Connect': {
    cast: ['You', 'App', 'Identity provider'],
    steps: [
      ['OAuth, plus "openid"', [1, 2, 'scope: openid email'], [0, 2, 'log in + allow']],
      ['Two tokens come back', [2, 1, 'access token'], [2, 1, 'ID token']],
      ['ID token says who you are', [1, '{sub: 42, name: Ana, email}']],
      ['Verify and log in', [1, 'signature ✓'], [1, 0, 'Welcome, Ana']],
    ],
  },
  'SAML': {
    cast: ['You', 'Work app', 'Okta / Entra'],
    steps: [
      ['Open the work app', [0, 1, 'open Salesforce']],
      ['Redirected to company login', [1, 0, 'redirect'], [0, 2, 'go to company login']],
      ['Signed XML assertion', [0, 2, 'log in'], [2, 1, 'signed assertion: Ana']],
      ['Checked — you\'re in', [1, 'signature ✓'], [1, 0, 'logged in, no password asked']],
    ],
  },
  'Session-based (Cookies)': {
    cast: ['Browser', 'Server', 'Session store'],
    steps: [
      ['Log in', [0, 1, 'username + password']],
      ['Session saved, ID in a cookie', [1, 2, 'save session a8f3'], [1, 0, 'Set-Cookie: sid=a8f3']],
      ['Cookie goes with every request', [0, 1, 'Cookie: sid=a8f3']],
      ['Look it up; logout deletes it', [1, 2, 'a8f3?'], [2, 1, 'user Ana'], [1, 2, 'logout → delete a8f3']],
    ],
  },
  'Mutual TLS (mTLS)': {
    cast: ['Client', 'Server', 'Trusted CA'],
    steps: [
      ['Server shows its certificate', [0, 1, 'hello'], [1, 0, 'server certificate']],
      ['Server asks for one back', [1, 0, 'your certificate?'], [0, 1, 'client certificate']],
      ['Both check against the CA', [0, 2, 'verify server ✓'], [1, 2, 'verify client ✓']],
      ['Both pass → encrypted link', [0, 1, '🔒 connected']],
    ],
  },
  'HMAC Signature': {
    cast: ['Sender', 'Receiver'],
    steps: [
      ['Share a secret in advance', [0, 'secret: k9…'], [1, 'secret: k9…']],
      ['Sign the content', [0, 'HMAC(body, secret) = 7c1e'], [0, 1, 'body + sig 7c1e']],
      ['Recompute on arrival', [1, 'HMAC(body, secret) = 7c1e']],
      ['Match = genuine and unchanged', [1, '7c1e = 7c1e ✓'], [0, 1, '!tampered body → mismatch']],
    ],
  },
  'Multi-Factor Authentication (MFA)': {
    cast: ['You', 'Login', 'Phone / key'],
    steps: [
      ['Something you know', [0, 1, 'username + password']],
      ['A second proof', [1, 0, 'enter your code'], [2, 0, '482 913']],
      ['Then you\'re in', [0, 1, '482 913'], [1, 0, 'logged in']],
      ['A stolen password isn\'t enough', [1, '!password only → denied']],
    ],
  },

  // ───────────── HTTP methods ─────────────
  'GET': {
    cast: ['Client', 'Server', 'Database'],
    steps: [
      ['Ask for a resource', [0, 1, 'GET /users/123']],
      ['Look it up', [1, 2, 'find user 123'], [2, 1, '{id: 123, name: Ana}']],
      ['200 with data, or 404', [1, 0, '200 OK {name: Ana}'], [1, 0, '!404 if missing']],
    ],
  },
  'POST': {
    cast: ['Client', 'Server', 'Database'],
    steps: [
      ['Send new data in the body', [0, 1, 'POST /orders {item, qty}']],
      ['Validate and create', [1, 'valid ✓'], [1, 2, 'insert order']],
      ['201 Created', [2, 1, 'id 981'], [1, 0, '201 Created  /orders/981']],
    ],
  },
  'PUT': {
    cast: ['Client', 'Server', 'Database'],
    steps: [
      ['Send the complete resource', [0, 1, 'PUT /users/123 {all fields}']],
      ['Replace it exactly', [1, 2, 'replace user 123'], [2, 'missing fields → cleared']],
      ['Done', [1, 0, '200 OK / 204']],
    ],
  },
  'PATCH': {
    cast: ['Client', 'Server', 'Database'],
    steps: [
      ['Send only what changes', [0, 1, 'PATCH /users/123 {email}']],
      ['Update just those fields', [1, 2, 'set email = …'], [2, 'other fields untouched']],
      ['Done', [1, 0, '200 OK {updated user}']],
    ],
  },
  'DELETE': {
    cast: ['Client', 'Server', 'Database'],
    steps: [
      ['Ask to delete', [0, 1, 'DELETE /users/123']],
      ['Remove it', [1, 2, 'delete user 123']],
      ['Gone (again = 404, same end)', [1, 0, '204 No Content'], [0, 1, 'DELETE /users/123'], [1, 0, '404 — still gone']],
    ],
  },
  'HEAD': {
    cast: ['Client', 'Server'],
    steps: [
      ['Ask for headers only', [0, 1, 'HEAD /files/report.pdf']],
      ['Same as GET, minus the body', [1, 0, 'Content-Length: 4.2 MB · Last-Modified: Mon']],
      ['Decide without downloading', [0, 'changed? size ok? → skip download']],
    ],
  },
  'OPTIONS': {
    cast: ['app.example.com', 'Browser', 'api.example.com'],
    steps: [
      ['Frontend wants to PUT', [0, 1, 'PUT to api…?']],
      ['Browser asks first', [1, 2, 'OPTIONS  may app… PUT?']],
      ['API lists what it allows', [2, 1, 'Allow-Origin: app…  Methods: PUT']],
      ['Allowed → real request', [1, 2, 'PUT /items/7'], [2, 0, '200 OK']],
    ],
  },
  'TRACE': {
    cast: ['Client', 'Proxy', 'Server'],
    steps: [
      ['Send a TRACE', [0, 1, 'TRACE /'], [1, 2, 'TRACE / + Via: proxy']],
      ['Echoed back as received', [2, 0, 'TRACE / + Via: proxy']],
      ['Spot what proxies changed', [0, 'diff: "Via: proxy" added']],
    ],
  },
  'CONNECT': {
    cast: ['Browser', 'Proxy', 'example.com'],
    steps: [
      ['Ask for a tunnel', [0, 1, 'CONNECT example.com:443']],
      ['Proxy opens it', [1, 2, 'TCP connect'], [1, 0, '200 Connection Established']],
      ['TLS through the tunnel', [0, 2, 'TLS handshake']],
      ['Proxy can\'t read the data', [0, 2, '🔒 encrypted'], [1, 'sees only bytes']],
    ],
  },

  // ───────────── Certificates ─────────────
  'X.509 Certificate': {
    cast: ['Certificate', 'Issuer', 'Anyone'],
    steps: [
      ['What it contains', [0, 'owner · public key · issuer · valid dates']],
      ['Issuer signs it', [1, 0, 'signature (private key)']],
      ['Anyone can verify', [2, 1, 'issuer public key'], [2, 'signature ✓'], [2, '!altered → fails']],
    ],
  },
  'Certificate Authority (CA)': {
    cast: ['You', 'CA'],
    steps: [
      ['Send a CSR', [0, 1, 'CSR for shop.com']],
      ['Prove you control the domain', [1, 0, 'add TXT record xyz'], [0, 'DNS: TXT xyz'], [1, 'checked ✓']],
      ['Sometimes: verify the company', [1, 'OV/EV: company checks']],
      ['Signed and issued', [1, 0, 'certificate for shop.com']],
    ],
  },
  'Certificate Chain': {
    cast: ['Server', 'Browser', 'Trust store'],
    steps: [
      ['Send cert + intermediate', [0, 1, 'leaf cert + intermediate']],
      ['Leaf signed by intermediate?', [1, 'leaf ← intermediate ✓']],
      ['Intermediate signed by a root?', [1, 'intermediate ← root ✓']],
      ['Root trusted → chain trusted', [1, 2, 'root in list?'], [2, 1, 'yes ✓']],
    ],
  },
  'Root Certificate': {
    cast: ['Root CA', 'OS / browsers', 'Intermediate'],
    steps: [
      ['Signs its own certificate', [0, 'self-signed root']],
      ['Audited, then trusted', [0, 1, 'audit + inclusion'], [1, 'added to trust store']],
      ['Key kept offline', [0, 'private key offline 🔒'], [0, 2, 'signs intermediates only']],
    ],
  },
  'Intermediate Certificate': {
    cast: ['Root CA', 'Intermediate', 'Website'],
    steps: [
      ['Root signs the intermediate', [0, 1, 'signed']],
      ['Intermediate signs websites', [1, 2, 'site certificate']],
      ['Sites send it along', [2, 'serve leaf + intermediate']],
      ['Compromised? Revoke only it', [1, '!revoked'], [0, 'root still safe']],
    ],
  },
  'CSR (Certificate Signing Request)': {
    cast: ['Your server', 'CA'],
    steps: [
      ['Generate a key pair', [0, 'private key 🔒 stays here']],
      ['Create the CSR', [0, 'CSR: public key + shop.com']],
      ['Send only the CSR', [0, 1, 'CSR (no private key)']],
      ['Get the matching certificate', [1, 0, 'signed certificate'], [0, 'matches private key ✓']],
    ],
  },
  'Self-Signed Certificate': {
    cast: ['You', 'Browser'],
    steps: [
      ['Generate a key pair', [0, 'key pair']],
      ['Sign your own certificate', [0, 'signed by me']],
      ['Browser can\'t trust it', [0, 1, 'self-signed cert'], [1, '!warning: not trusted'], [1, 'unless added by hand']],
    ],
  },
  'SAN (Subject Alternative Name)': {
    cast: ['You', 'CA', 'Browser'],
    steps: [
      ['List every name', [0, 1, 'shop.com, www., api.']],
      ['Prove each one', [1, 'shop.com ✓ www ✓ api ✓']],
      ['Names go in the SAN field', [1, 0, 'cert  SAN: 3 names']],
      ['Valid on any listed name', [2, 'api.shop.com ✓'], [2, '!blog.shop.com ✗']],
    ],
  },
  'Wildcard Certificate': {
    cast: ['You', 'CA', 'Browser'],
    steps: [
      ['Request *.example.com', [0, 1, 'CSR *.example.com']],
      ['Prove it via DNS', [1, 0, 'add TXT record'], [1, 'checked ✓']],
      ['Any one-level subdomain', [2, 'app.example.com ✓'], [2, 'api.example.com ✓']],
      ['Not the apex, not deeper', [2, '!example.com ✗'], [2, '!a.b.example.com ✗']],
    ],
  },
  'Certificate Pinning': {
    cast: ['App', 'Server'],
    steps: [
      ['Build the key into the app', [0, 'pinned key: 3fA9…']],
      ['Normal checks', [1, 0, 'certificate'], [0, 'chain ✓ dates ✓']],
      ['Compare with the pin', [0, 'server key = 3fA9… ✓']],
      ['Mismatch → refuse', [1, 0, 'other valid cert'], [0, '!key ≠ pin → refuse']],
    ],
  },
  'OCSP / CRL': {
    cast: ['CA', 'Server', 'Client'],
    steps: [
      ['Key leaked → revoke', [0, '!revoke cert #8812']],
      ['CRL: download the list', [2, 0, 'get CRL'], [0, 2, 'revoked: #8812, #77…']],
      ['OCSP: ask about one cert', [2, 0, 'status of #5531?'], [0, 2, 'good']],
      ['Stapling: server brings the answer', [1, 0, 'status?'], [0, 1, 'good (signed)'], [1, 2, 'cert + stapled status']],
    ],
  },
  'ACME / Let’s Encrypt': {
    cast: ['Certbot', 'Let’s Encrypt', 'Your domain'],
    steps: [
      ['Create an account', [0, 1, 'new account']],
      ['Request a certificate', [0, 1, 'order: shop.com']],
      ['Pass a challenge automatically', [1, 0, 'serve token abc'], [0, 2, 'place /.well-known/…abc'], [1, 2, 'check ✓']],
      ['Issued, then auto-renewed', [1, 0, '90-day certificate'], [0, 'renew at 60 days']],
    ],
  },
  'Certificate Expiration & Renewal': {
    cast: ['Certificate', 'Monitoring', 'You / ACME', 'Server'],
    steps: [
      ['Every cert has an end date', [0, 'valid until 12 Mar']],
      ['Alert weeks before', [1, 2, 'expires in 21 days']],
      ['Get a new one', [2, 'new cert to 12 Jun']],
      ['Install + reload', [2, 3, 'install, reload'], [3, '!missed → errors from 12 Mar']],
    ],
  },
  'Private Key': {
    cast: ['Server / vault', 'Certificate', 'Client'],
    steps: [
      ['Generate the key pair', [0, 'key pair 🔒']],
      ['Public key in the cert; private stays', [0, 1, 'public key'], [0, 'private key never leaves']],
      ['Prove ownership in TLS', [2, 0, 'prove it'], [0, 2, 'signed with private key ✓']],
      ['Exposed? Revoke + replace', [0, '!key leaked'], [0, 'revoke, new key, new cert']],
    ],
  },

  // ───────────── Capacity planning ─────────────
  'Utilization': {
    cast: ['Servers', 'Monitoring', 'You'],
    steps: [
      ['Choose what to measure', [0, 'CPU · memory · disk · network']],
      ['Collect every minute', [0, 1, 'metrics every 60 s']],
      ['Used ÷ available', [1, '6.2 of 10 cores = 62%']],
      ['Watch the trend', [1, 2, 'weekly trend ↗ 48% → 62%']],
    ],
  },
  'Baseline': {
    cast: ['Metrics', 'Baseline', 'New data'],
    steps: [
      ['Weeks of history', [0, '4 weeks of metrics']],
      ['Typical value per hour/day', [0, 1, 'Tue 10:00 ≈ 300 rps']],
      ['Note the patterns', [1, 'Mon 9am rush · 2am batch']],
      ['Compare to spot change', [2, 1, 'today 10:00 = 450 rps'], [1, '!+50% vs normal']],
    ],
  },
  'Peak Load': {
    cast: ['History', 'Planner', 'Capacity'],
    steps: [
      ['Find the busiest moments', [0, 1, 'Black Friday · month-end']],
      ['How far above baseline', [1, 'peak = 4× baseline']],
      ['Add what\'s coming', [1, '+ campaign in May']],
      ['Cover peak + headroom', [1, 2, 'plan for 5×']],
    ],
  },
  'Headroom': {
    cast: ['Server A', 'Server B', 'Server C'],
    steps: [
      ['Pick a target max', [0, 'target ≤ 65% CPU']],
      ['The rest is headroom', [0, '65% used · 35% spare']],
      ['Lose one, still OK? (N+1)', [2, '!down'], [0, 'now 95%'], [1, 'now 95%']],
      ['Past target → add capacity', [0, 'regularly > 65%'], [1, '+1 server']],
    ],
  },
  'Growth Forecasting': {
    cast: ['Usage history', 'Forecast', 'Capacity'],
    steps: [
      ['Plot past months', [0, 'Jan → Jun usage']],
      ['Find the growth rate', [0, 1, '+5% per month']],
      ['Project + add events', [1, 'Dec ≈ 1.8× today']],
      ['Act before the limit', [1, 2, 'limit hit in Oct → add in Sep']],
    ],
  },
  'Bottleneck': {
    cast: ['Load', 'App', 'Database', 'Cache'],
    steps: [
      ['Load the system, watch all parts', [0, 1, '↑ traffic'], [1, 2, 'queries'], [1, 3, 'reads']],
      ['First to max out', [2, '!CPU 100% · slow']],
      ['Fix or scale it', [2, 'add read replica']],
      ['Test again, find the next', [0, 1, '↑↑ traffic'], [3, '!now the cache maxes out']],
    ],
  },
  'Load Testing': {
    cast: ['Test tool', 'Staging app', 'Metrics'],
    steps: [
      ['Script real user journeys', [0, 'browse → cart → pay']],
      ['Ramp up the load', [0, 1, '100 → 500 → 1,000 users']],
      ['Watch latency + errors', [1, 2, 'p95, errors, CPU']],
      ['Where it bends = capacity', [2, '!p95 jumps at 800 users']],
    ],
  },
  'Vertical Scaling': {
    cast: ['Server', 'You'],
    steps: [
      ['Running short', [0, '!CPU 95% · RAM full']],
      ['Pick a bigger size', [1, 'm7.large → m7.2xlarge']],
      ['Stop, resize, restart', [1, 0, 'stop · resize · start'], [0, 'brief downtime']],
      ['Check it helped', [0, 'CPU 40% ✓']],
    ],
  },
  'Horizontal Scaling': {
    cast: ['Users', 'Load balancer', 'Server 1', 'Server 2', 'Server 3'],
    steps: [
      ['Make the app stateless', [2, 'sessions → shared store']],
      ['Put a load balancer in front', [0, 1, 'all traffic']],
      ['Add identical servers', [3, '+ added'], [4, '+ added']],
      ['Spread the requests', [1, 2, 'req'], [1, 3, 'req'], [1, 4, 'req']],
    ],
  },
  'Autoscaling': {
    cast: ['Metric', 'Autoscaler', 'Servers'],
    steps: [
      ['Watch a metric', [0, 'avg CPU']],
      ['Target, min, max', [1, 'target 60% · min 2 · max 10']],
      ['Above target → add; below → remove', [0, 1, 'CPU 85%'], [1, 2, '+2 servers'], [0, 1, 'CPU 30%'], [1, 2, '−1 server']],
      ['Keep min high enough', [2, 'new ones take ~3 min to start']],
    ],
  },
  'Right-sizing': {
    cast: ['Usage data', 'You', 'Servers'],
    steps: [
      ['Review weeks of usage', [0, 1, 'CPU / memory per server']],
      ['Find misfits', [1, 'web-1: 8% CPU (too big)'], [1, 'db-2: 92% (too small)']],
      ['Move to a better size', [1, 2, 'web-1 ↓  db-2 ↑']],
      ['Watch, repeat quarterly', [2, 'performance ✓  cost −30%']],
    ],
  },
  'Reserved Capacity & Commitments': {
    cast: ['Usage', 'Commitment', 'On-demand / Spot'],
    steps: [
      ['Find the steady baseline', [0, 'always ≥ 20 servers']],
      ['Commit for the baseline', [0, 1, '20 servers · 1–3 yrs · ~40–70% off']],
      ['Spikes stay flexible', [0, 2, 'peaks + uncertain growth']],
      ['Review as usage changes', [1, 'quarterly review']],
    ],
  },
  'Quotas & Limits': {
    cast: ['Quotas', 'Forecast', 'Cloud provider'],
    steps: [
      ['List quotas per region', [0, 'vCPUs: 64 · IPs: 5']],
      ['Compare with peak forecast', [1, 0, 'peak needs 96 vCPUs'], [0, '!64 < 96']],
      ['Ask early', [1, 2, 'raise to 128 please'], [2, 1, 'approved (3 days later)']],
      ['Alert at ~80%', [0, 'alarm at 80% used']],
    ],
  },

  // ───────────── Disaster recovery ─────────────
  'RPO (Recovery Point Objective)': {
    cast: ['Business', 'You', 'Backups'],
    steps: [
      ['How much data can we lose?', [1, 0, 'how much loss is OK?'], [0, 1, 'at most 15 min']],
      ['Write it as time', [1, 'RPO = 15 min']],
      ['Back up at least that often', [1, 2, 'replicate every ≤ 15 min']],
      ['Prove it with real restores', [2, 'restore test: 9 min lost ✓']],
    ],
  },
  'RTO (Recovery Time Objective)': {
    cast: ['Business', 'You', 'DR plan'],
    steps: [
      ['Cost of downtime', [0, '$20k per hour down']],
      ['Agree a max outage', [0, 1, 'back within 4 h']],
      ['Choose a strategy to match', [1, 2, 'warm standby']],
      ['Time real drills', [2, 'drill: 52 min ✓']],
    ],
  },
  'High Availability vs DR': {
    cast: ['Zone A', 'Zone B', 'Other region'],
    steps: [
      ['HA: copies across zones', [0, 'app + db'], [1, 'app + db']],
      ['Zone fails → seconds to switch', [0, '!zone down'], [0, 1, 'traffic moves']],
      ['DR: a copy in another region', [1, 2, 'replicate']],
      ['Region lost → follow the DR plan', [1, '!region down'], [2, 'recover here']],
    ],
  },
  'Backups & the 3-2-1 Rule': {
    cast: ['Original', 'Backup 1', 'Backup 2 (offsite)'],
    steps: [
      ['3 copies', [0, 1, 'copy'], [0, 2, 'copy']],
      ['2 kinds of storage', [1, 'disk snapshots'], [2, 'object storage']],
      ['1 offsite', [2, 'other region / account']],
      ['Test restores', [2, 0, 'restore test ✓']],
    ],
  },
  'Snapshots': {
    cast: ['Disk', 'Snapshots', 'Other region', 'New disk'],
    steps: [
      ['Capture a moment', [0, 1, 'snapshot 09:00 (full)']],
      ['Then only changes', [0, 1, '10:00 (+2 GB)'], [0, 1, '11:00 (+1 GB)']],
      ['Schedule + copy away', [1, 2, 'copy for DR']],
      ['Recover from it', [2, 3, 'create from 11:00']],
    ],
  },
  'Replication': {
    cast: ['Primary', 'Replica (near)', 'Replica (far)'],
    steps: [
      ['Every change is copied', [0, 'UPDATE price']],
      ['Sync: wait for the replica', [0, 1, 'change'], [1, 0, 'confirmed ✓'], [0, 'then commit']],
      ['Async: send moments later', [0, 2, 'change (later)'], [2, 'may miss the last few']],
      ['Primary fails → promote', [0, '!failed'], [1, 'promoted to primary']],
    ],
  },
  'Immutable Backups': {
    cast: ['Backup vault', 'Admin', 'Attacker'],
    steps: [
      ['Turn on write-once storage', [0, 'Object Lock ON']],
      ['Set retention', [0, 'locked for 30 days']],
      ['Nobody can delete early', [1, 0, '!delete → denied'], [2, 0, '!encrypt → denied']],
      ['Separate account + creds', [0, 'isolated account']],
    ],
  },
  'Backup & Restore': {
    cast: ['Main region', 'DR region'],
    steps: [
      ['Back up data + IaC elsewhere', [0, 1, 'backups + Terraform']],
      ['Nothing runs in DR', [1, 'idle · cheap']],
      ['Disaster: build + restore', [0, '!region down'], [1, 'create infra, restore data']],
      ['Takes hours', [1, 'RTO: hours']],
    ],
  },
  'Pilot Light': {
    cast: ['Main region', 'DR region', 'Users'],
    steps: [
      ['Keep the database replicated', [0, 1, 'continuous replication']],
      ['App servers off', [1, 'db on · app off']],
      ['Disaster: start the app', [0, '!down'], [1, 'start + scale app']],
      ['Move traffic (tens of minutes)', [2, 1, 'traffic → DR']],
    ],
  },
  'Warm Standby': {
    cast: ['Main region', 'DR region', 'Users'],
    steps: [
      ['Full stack, small size', [1, 'everything running at 20%']],
      ['Live data → testable anytime', [0, 1, 'replication'], [1, 'test any day ✓']],
      ['Disaster: scale up', [0, '!down'], [1, 'scale to 100%']],
      ['Switch traffic (minutes)', [2, 1, 'traffic → DR']],
    ],
  },
  'Active/Active (Multi-Site)': {
    cast: ['Region EU', 'Users', 'Region US'],
    steps: [
      ['Full stack in each region', [0, 'full stack'], [2, 'full stack']],
      ['Nearest or healthiest region', [1, 0, 'EU users'], [1, 2, 'US users']],
      ['Keep data in sync', [0, 2, 'sync'], [2, 0, 'sync + resolve conflicts']],
      ['Region fails → others carry on', [0, '!down'], [1, 2, 'all users']],
    ],
  },
  'Failover & Failback': {
    cast: ['Main site', 'Health checks', 'DNS', 'DR site'],
    steps: [
      ['Detect the failure', [1, 0, 'ping'], [0, '!no reply']],
      ['Fail over', [1, 3, 'promote DR db'], [1, 2, 'point to DR']],
      ['Run from DR while you repair', [3, 'serving users'], [0, 'repairing']],
      ['Fail back, planned', [3, 0, 'sync new data'], [2, 0, 'traffic back']],
    ],
  },
  'Runbook': {
    cast: ['Runbook', 'On-call', 'Systems'],
    steps: [
      ['Every step, exact commands', [0, '1. promote db  2. switch DNS …']],
      ['Who declares, who to call', [0, 'owner · contacts']],
      ['Reachable during the outage', [0, 'stored outside the failed system']],
      ['Update after drills + changes', [1, 0, 'fix step 4'], [1, 2, 'follow it']],
    ],
  },
  'DR Testing': {
    cast: ['Scenario', 'Team', 'Runbook', 'Results'],
    steps: [
      ['Pick a scenario', [0, 'region down']],
      ['Recover using only the runbook', [1, 2, 'follow steps']],
      ['Time it, check data', [1, 3, 'RTO 47 min · RPO 6 min']],
      ['Fix, update, repeat', [3, 2, '!step 3 was outdated → fixed']],
    ],
  },

  // ───────────── Caching ─────────────
  'Cache': {
    cast: ['Request', 'Cache', 'Database'],
    steps: [
      ['Ask for data', [0, 1, 'user 42?']],
      ['Check the cache first', [1, 'look up user 42']],
      ['There → instant reply', [1, 0, 'user 42 (1 ms)']],
      ['Not there → fetch + save', [1, 2, 'user 42?'], [2, 1, 'user 42 (40 ms)'], [1, 'saved for next time']],
    ],
  },
  'Cache Hit & Cache Miss': {
    cast: ['App', 'Cache', 'Source'],
    steps: [
      ['Each lookup: hit or miss', [0, 1, 'key A → hit'], [0, 1, 'key B → miss']],
      ['Misses cost a trip', [1, 2, 'fetch B']],
      ['Hit ratio = hits ÷ lookups', [1, '90 hits / 100 = 90%']],
      ['Falling ratio = investigate', [1, '!ratio 90% → 60%']],
    ],
  },
  'TTL (Time to Live)': {
    cast: ['App', 'Cache', 'Database'],
    steps: [
      ['Cached with an expiry', [2, 1, 'price, TTL 5 min']],
      ['Served from cache until then', [0, 1, 'price?'], [1, 0, 'price (cached)']],
      ['Expired → next request fetches', [1, 'expired'], [1, 2, 'price?'], [2, 1, 'fresh price']],
      ['Short TTL for fast-changing data', [1, 'stock: 10 s · logo: 1 day']],
    ],
  },
  'Cache Invalidation': {
    cast: ['Admin', 'App', 'Cache', 'Database'],
    steps: [
      ['The data changes', [0, 1, 'price → $9'], [1, 3, 'update price']],
      ['Delete the cached copy', [1, 2, 'delete price']],
      ['Next read loads the new value', [1, 2, 'price? (miss)'], [3, 2, '$9']],
      ['CDNs: purge or rename files', [2, 'purge /app.js  or  app.v2.js']],
    ],
  },
  'Cache-Aside (Lazy Loading)': {
    cast: ['App', 'Cache', 'Database'],
    steps: [
      ['Look in the cache', [0, 1, 'get user:42']],
      ['Hit → return it', [1, 0, 'user 42']],
      ['Miss → read the database', [1, 0, 'miss'], [0, 2, 'SELECT user 42'], [2, 0, 'user 42']],
      ['Save with a TTL', [0, 1, 'set user:42 TTL 10 min']],
    ],
  },
  'Write-Through': {
    cast: ['App', 'Cache', 'Database'],
    steps: [
      ['Write new data', [0, 'save price $9']],
      ['Into the cache', [0, 1, 'set price $9']],
      ['And the database, together', [1, 2, 'write $9'], [2, 1, 'ok'], [1, 0, 'done']],
      ['Reads are always fresh', [0, 1, 'price?'], [1, 0, '$9 ✓']],
    ],
  },
  'Write-Behind (Write-Back)': {
    cast: ['App', 'Cache', 'Queue', 'Database'],
    steps: [
      ['Write to cache, instant reply', [0, 1, 'set views 101'], [1, 0, 'ok (instant)']],
      ['Changes are queued', [1, 2, 'views 101, 102, 103']],
      ['Saved later in batches', [2, 3, 'batch write']],
      ['Until then, cache is the only copy', [1, '!crash now = lost changes']],
    ],
  },
  'Eviction Policies (LRU, LFU)': {
    cast: ['New item', 'Cache', 'Evicted'],
    steps: [
      ['Memory is full', [1, 'A B C D — full']],
      ['New item needs space', [0, 1, 'E']],
      ['Policy picks a victim', [1, 'LRU: B unused longest']],
      ['Out with the old', [1, 2, 'B'], [1, 'A C D E']],
    ],
  },
  'Browser & HTTP Caching': {
    cast: ['Browser', 'Browser cache', 'Server'],
    steps: [
      ['Server sends caching headers', [2, 0, 'Cache-Control: max-age=3600, ETag "v7"']],
      ['Browser stores it', [0, 1, 'save style.css']],
      ['Fresh → no request at all', [0, 1, 'style.css?'], [1, 0, 'from cache (0 network)']],
      ['Stale → "changed?" → 304', [0, 2, 'If-None-Match "v7"'], [2, 0, '304 Not Modified']],
    ],
  },
  'CDN Caching': {
    cast: ['User', 'Edge (nearby)', 'Origin'],
    steps: [
      ['Request a file', [0, 1, 'GET /video.mp4']],
      ['Nearest edge checks', [1, 'in cache?']],
      ['Hit → served in ms', [1, 0, 'video.mp4 (8 ms)']],
      ['Miss → fetch, cache, serve', [1, 2, 'GET /video.mp4'], [2, 1, 'file'], [1, 0, 'file (cached now)']],
    ],
  },
  'In-Memory Cache': {
    cast: ['App', 'Redis', 'Database'],
    steps: [
      ['Run a cache server', [1, 'Redis running']],
      ['Store hot data as key-values', [0, 1, 'SET product:9 {…}']],
      ['Reads from memory (≤ 1 ms)', [0, 1, 'GET product:9'], [1, 0, '{…} in 0.3 ms']],
      ['Temporary by nature', [1, '!restart → empty (unless persisted)']],
    ],
  },
  'Distributed Cache': {
    cast: ['App servers', 'Node 1', 'Node 2', 'Node 3'],
    steps: [
      ['Keys split by hash', [0, 1, 'user:1'], [0, 2, 'cart:7'], [0, 3, 'sess:9']],
      ['Everyone shares one cluster', [0, 'all app servers → same cluster']],
      ['More nodes = more memory', [3, '+ node 4 joins']],
      ['Replicas survive a loss', [2, '!down'], [3, 'replica of node 2 serves']],
    ],
  },
  'Cache Stampede (Thundering Herd)': {
    cast: ['Requests', 'Cache', 'Database'],
    steps: [
      ['A hot key expires', [1, '!homepage expired']],
      ['Hundreds miss at once', [0, 1, '500 × homepage?'], [1, 0, 'miss ×500']],
      ['All hit the database', [0, 2, '!500 queries at once']],
      ['Fix: lock, early refresh, jitter', [1, 'one refreshes, others wait'], [2, 1, '1 query']],
    ],
  },
  'Cache Warming': {
    cast: ['Warm-up job', 'Cache', 'Users'],
    steps: [
      ['Find the most requested data', [0, 'top 1,000 products']],
      ['Load it before traffic', [0, 1, 'preload at deploy']],
      ['Hits from request one', [2, 1, 'product 7?'], [1, 2, 'hit ✓']],
      ['Refresh before expiry', [0, 1, 'refresh every 50 min']],
    ],
  },

  // ───────────── Messaging ─────────────
  'Message': {
    cast: ['Order service', 'Messaging', 'Email service'],
    steps: [
      ['Create a message', [0, '{id, time, body: {order: 981}}']],
      ['Hand it off — no direct call', [0, 1, 'message']],
      ['Stored safely', [1, 'stored (disk, copies)']],
      ['Picked up when ready', [2, 1, 'next?'], [1, 2, 'message'], [2, 'send email']],
    ],
  },
  'Message Queue': {
    cast: ['Producers', 'Queue', 'Worker 1', 'Worker 2'],
    steps: [
      ['Add to the end', [0, 1, 'job A'], [0, 1, 'job B'], [0, 1, 'job C']],
      ['Held until a consumer is ready', [1, 'A B C waiting']],
      ['Each message to one worker', [1, 2, 'job A'], [1, 3, 'job B']],
      ['Done → removed; busy → add workers', [2, 1, 'A done ✓'], [3, '+ more workers if piling up']],
    ],
  },
  'Publish/Subscribe (Pub/Sub)': {
    cast: ['Publisher', 'Topic', 'Billing', 'Shipping', 'Analytics'],
    steps: [
      ['Subscribe to topics', [2, 1, 'subscribe'], [3, 1, 'subscribe']],
      ['Publish to the topic', [0, 1, 'OrderPlaced']],
      ['Everyone gets a copy', [1, 2, 'OrderPlaced'], [1, 3, 'OrderPlaced']],
      ['Add subscribers freely', [4, 1, 'subscribe (new)'], [1, 4, 'OrderPlaced']],
    ],
  },
  'Message Broker': {
    cast: ['Producer', 'Broker', 'Queue A', 'Queue B'],
    steps: [
      ['Producers send', [0, 1, 'order.created']],
      ['Stored durably', [1, 'disk · 3 copies']],
      ['Routed by rules', [1, 2, 'order.* → A'], [1, 3, '*.created → B']],
      ['Redelivered if not confirmed', [2, 1, 'ack'], [3, '!no ack'], [1, 3, 'redeliver']],
    ],
  },
  'Event Streaming': {
    cast: ['Producer', 'Log (topic)', 'Consumer A', 'Consumer B'],
    steps: [
      ['Append to the log', [0, 1, 'event #1041']],
      ['Kept for retention, not deleted', [1, '#1 … #1041 kept 7 days']],
      ['Each consumer has its own offset', [2, 'offset 1041'], [3, 'offset 870']],
      ['Live, catch up, or replay', [1, 2, '#1041 live'], [1, 3, '#871… catching up']],
    ],
  },
  'Partitions & Consumer Groups': {
    cast: ['Producer', 'Partition 0', 'Partition 1', 'Consumer 1', 'Consumer 2'],
    steps: [
      ['A topic, split into partitions', [1, 'ordered log'], [2, 'ordered log']],
      ['Key hash picks the partition', [0, 1, 'key user-7'], [0, 2, 'key user-3']],
      ['One reader per partition', [1, 3, 'read'], [2, 4, 'read']],
      ['More consumers ≤ partitions', [4, 'max useful = 2 here']],
    ],
  },
  'Fan-Out': {
    cast: ['Orders', 'Topic', 'Email', 'Stock', 'Analytics'],
    steps: [
      ['Publish once', [0, 1, 'OrderPlaced']],
      ['Copied to each queue', [1, 2, 'copy'], [1, 3, 'copy'], [1, 4, 'copy']],
      ['Each at its own pace', [2, 'sent ✓'], [3, 'reserved ✓'], [4, 'processing…']],
      ['One down, others unaffected', [4, '!down'], [2, 'still fine'], [3, 'still fine']],
    ],
  },
  'Delivery Guarantees': {
    cast: ['Producer', 'Broker', 'Consumer'],
    steps: [
      ['At-most-once: may be lost', [1, 2, '!msg lost — never resent']],
      ['At-least-once: may repeat', [1, 2, 'msg'], [2, '!ack lost'], [1, 2, 'msg (duplicate)']],
      ['Exactly-once: costly', [1, 2, 'msg once (transactions)']],
      ['Use at-least-once + safe repeats', [2, 'dedupe by ID']],
    ],
  },
  'Idempotent Consumers': {
    cast: ['Broker', 'Consumer', 'Processed IDs'],
    steps: [
      ['Every message has an ID', [0, 1, 'msg id=81 "charge $10"']],
      ['Already handled?', [1, 2, 'seen 81?'], [2, 1, 'no']],
      ['Process + record; skip repeats', [1, 'charge $10'], [1, 2, 'record 81'], [0, 1, 'id=81 again'], [1, 'skip ✓']],
      ['Or make the action repeat-safe', [1, '"set paid" not "add $10"']],
    ],
  },
  'Message Ordering': {
    cast: ['Producer', 'Partition A', 'Partition B', 'Consumer'],
    steps: [
      ['Same key for related messages', [0, 'key = order 981']],
      ['Same key → same partition', [0, 1, '981: created'], [0, 1, '981: paid'], [0, 1, '981: shipped']],
      ['Read in sequence', [1, 3, 'created → paid → shipped']],
      ['Other keys run in parallel', [0, 2, '982: created'], [2, 3, 'in parallel']],
    ],
  },
  'Acknowledgements & Retries': {
    cast: ['Broker', 'Consumer 1', 'Consumer 2'],
    steps: [
      ['Received + hidden from others', [0, 1, 'msg (hidden 30 s)']],
      ['Success → ack', [1, 0, 'ack ✓']],
      ['Broker deletes it', [0, 'deleted / offset +1']],
      ['No ack in time → retry', [0, 1, 'next msg'], [1, '!crashed'], [0, 2, 'msg again']],
    ],
  },
  'Dead-Letter Queue (DLQ)': {
    cast: ['Queue', 'Consumer', 'DLQ', 'Engineer'],
    steps: [
      ['A message keeps failing', [0, 1, 'bad msg'], [1, '!error'], [0, 1, 'retry'], [1, '!error']],
      ['After N tries → DLQ', [0, 2, 'bad msg (5 tries)']],
      ['Everything else continues', [0, 1, 'next msgs ✓']],
      ['Inspect, fix, redrive', [3, 2, 'inspect'], [2, 0, 'redrive after fix']],
    ],
  },
  'Consumer Lag & Backpressure': {
    cast: ['Producers', 'Queue', 'Consumers', 'Alerts'],
    steps: [
      ['Measure the gap', [1, 'backlog 1,200 · oldest 4 min']],
      ['Growing = falling behind', [0, 1, '500/s in'], [1, 2, '300/s out']],
      ['Add consumers or slow producers', [2, '+3 consumers'], [1, 0, 'slow down']],
      ['Alert on lag', [1, 3, '!lag > 5 min']],
    ],
  },
  'Transactional Outbox': {
    cast: ['Service', 'Database', 'Relay', 'Broker'],
    steps: [
      ['One transaction, two writes', [0, 1, 'order row + outbox row']],
      ['Both commit or neither', [1, 'COMMIT ✓ (atomic)']],
      ['Relay publishes new rows', [2, 1, 'new outbox rows?'], [2, 3, 'OrderPlaced']],
      ['Mark as sent', [2, 1, 'sent = true']],
    ],
  },
  'Event-Driven Architecture': {
    cast: ['Orders', 'Event bus', 'Billing', 'Shipping', 'Email'],
    steps: [
      ['Do the job, publish an event', [0, 1, 'OrderPlaced']],
      ['No idea who listens', [0, 'just publishes']],
      ['Others react', [1, 2, 'charge card'], [1, 3, 'pack order'], [1, 4, 'send receipt']],
      ['New feature = new subscriber', [4, 'loyalty points (new)'], [1, 4, 'OrderPlaced']],
    ],
  },
};
