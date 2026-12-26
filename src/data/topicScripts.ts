import { lessonPacks } from './lessons';

/**
 * Spoken scripts for the topic videos, written to sound like a person
 * explaining to a friend. Each one lines up with the animated video:
 * `hook` plays over the title, `say[i]` over step i, `wrap` over the
 * key takeaway. Read straight through, it's also the script for recording
 * your own video (see /studio).
 */
export interface TopicScript {
  hook: string;
  say: string[];
  wrap: string;
}

const coreEntries: Record<string, TopicScript> = {
  "HTTP / HTTPS": {
    hook: "Every time you open a website, your browser and a server have a quick little conversation. The rules of that conversation are HTTP. Let me walk you through it.",
    say: [
      "First, your browser reaches out to the server. If it's HTTPS, and these days it should be, they set up a lock before anything else is said.",
      "Then the browser asks for what it wants. Something like: “Can I have the home page, please? Oh, and here's my cookie, so you know it's me.”",
      "The server replies with a little number first. 200 means “sure, here it is.” 404 means “never heard of it.” Then it sends the page.",
      "And here's the bit people don't realise: that page needs pictures, fonts and scripts, so the browser goes back and asks for each of those too.",
    ],
    wrap: "So, HTTP is the conversation, HTTPS is that conversation with the door shut. If you're building anything on the web, always use HTTPS.",
  },
  "TCP": {
    hook: "When you download something, you need every single piece of it. One missing piece and the file's broken. That's the job TCP does for you.",
    say: [
      "Before sending anything, the two sides do a quick handshake. One says hello, the other says hello back, and the first one says, great, we're on.",
      "Now your data gets chopped into small pieces, and each piece gets a number, like page numbers in a book.",
      "The receiver keeps saying, “Got one, got two, got three.” If piece four never shows up, the sender notices and just sends it again.",
      "Finally, the receiver puts everything back in order using those numbers. Your app never even knows something went missing.",
    ],
    wrap: "So, TCP means reliable. It's a little slower because of all that checking, but whenever every piece matters, this is what you want.",
  },
  "UDP": {
    hook: "Think about a video call. If a tiny piece of the picture gets lost, would you rather wait for it, or just carry on? That choice is what UDP is about.",
    say: [
      "Your app has a message to send, so it gives it to UDP with an address on it. That's it.",
      "And UDP just fires it off. No hello, no handshake, nothing. That's why it's so quick.",
      "Now, if that message gets lost on the way, nobody's going to notice and nobody's going to send it again.",
      "So the app has to cope. A video call just skips that frame. You might see a tiny glitch, but the call keeps going.",
    ],
    wrap: "So, UDP is fast and simple, but it makes no promises. Use it for live things, where late data is useless anyway.",
  },
  "WebSocket": {
    hook: "You're in a chat app and a message pops up the second your friend sends it. You didn't refresh anything. So how did it get there? A WebSocket.",
    say: [
      "It starts like any normal web request. But your browser adds a little note: “Can we switch to a WebSocket?”",
      "The server says, “Sure,” and they switch over right there on the same connection.",
      "And now here's the difference. Normally the conversation ends after one answer. This one just stays open.",
      "So when your friend sends a message, the server pushes it straight down to you. No asking, no waiting.",
    ],
    wrap: "So, a WebSocket is an open line between you and the server. Great for anything live. For something that changes once an hour, it's overkill.",
  },
  "gRPC": {
    hook: "Big apps are usually lots of small programs talking to each other, thousands of times a second. When they need that to be fast, a lot of teams use gRPC.",
    say: [
      "It starts with one shared file. In it, you describe every call: what you send, and what you get back.",
      "Then tools read that file and write the boring connection code for you, in Go, Java, Python, whatever you're using.",
      "Now, in your code, calling another service looks just like calling a normal function. Behind the scenes, gRPC packs it into a tiny message and sends it.",
      "The other service does its job and sends the answer back the same way. Quick, small, and both sides agree exactly on the format.",
    ],
    wrap: "So, gRPC is for programs talking to programs, fast. If a browser or an outside developer needs your API, a normal web API is usually easier.",
  },
  "DNS": {
    hook: "Computers don't find each other by name. They use numbers. But you'd never remember those, right? That's where DNS comes in.",
    say: [
      "You type a website's name. First, your computer checks its own memory: have I looked this up recently?",
      "If not, it asks a resolver. Think of it as a helper whose whole job is finding these numbers.",
      "The resolver doesn't know everything either. So it asks around, one level at a time, until it reaches the server that's in charge of that name.",
      "It gets the number, passes it back, and everyone remembers it for a while. That's why the second visit feels quicker.",
    ],
    wrap: "So, DNS is the internet's contacts list. And because everyone remembers answers for a while, changes can take some time to reach everybody.",
  },
  "SSH": {
    hook: "Most servers live in a data centre you'll never visit. So how do you actually work on one? You SSH into it. Here's what's happening when you do.",
    say: [
      "Your computer reaches out to the server and says, “I'd like to log in.”",
      "The server shows its ID first. The very first time, you'll get a question: “Do you trust this one?” That's your chance to make sure it's the right machine.",
      "Then the two of them quietly agree on a secret key. From here on, everything you type is scrambled for anyone else.",
      "And then you log in. Use a key, not a password: it's far harder to guess or steal. And now you're working on that server like it's on your desk.",
    ],
    wrap: "So, SSH is your private line to a server. Use keys, turn password logins off, and you've got most of the security right.",
  },
  "FTP / SFTP": {
    hook: "Even today, loads of businesses still swap files every night, the old-fashioned way. And there's a safe way to do that and an unsafe way.",
    say: [
      "First, you connect to the file server. FTP and SFTP do the same job, but SFTP runs over SSH, the private line we talked about before.",
      "Then you log in. With SFTP you can use a key, which is safer than a password.",
      "Once you're in, it's just like folders on your laptop. You look around, upload, download.",
      "But here's the big one. With plain FTP, everything, even your password, travels in the open. With SFTP, all of it's locked.",
    ],
    wrap: "So, if someone asks you to set up FTP, set up SFTP instead. Same job, and nobody can read what you're sending.",
  },
  "SMTP": {
    hook: "You press send, and a few seconds later the email's sitting in someone's inbox on the other side of the world. Let's follow it.",
    say: [
      "First, your email app gives the message to your own mail server. That's step one, and it's already using SMTP.",
      "Your server looks at the address, say, gmail.com, and asks DNS: which server takes care of mail for them?",
      "Then it hands the email over to that server. Server to server, same rules.",
      "And it just sits there until the other person opens their email app and picks it up.",
    ],
    wrap: "So, SMTP is how email travels between servers. And if your app's emails keep landing in spam, it's usually missing the settings that prove they're really from you.",
  },
  "MQTT": {
    hook: "Picture thousands of tiny sensors, on batteries, with terrible signal, all sending readings every minute. They need something really light. That's MQTT.",
    say: [
      "Everything connects to one middleman, called a broker. The devices don't need to know about each other at all.",
      "A sensor sends a tiny message, tagged with a topic. Something like, “home, kitchen, temperature: twenty-one degrees.”",
      "The broker looks at who's interested in that topic, maybe a phone app and a dashboard, and passes it on to them.",
      "And because nobody talks directly, devices can drop off and come back without breaking anything. Which, with bad signal, happens a lot.",
    ],
    wrap: "So, MQTT is tiny messages through a middleman. It's the go-to choice for smart devices. Just make sure every device has its own login.",
  },
  "QUIC / HTTP/3": {
    hook: "You're watching a video, you walk out the front door, and your phone switches from Wi-Fi to mobile data. With HTTP/3, the video just keeps going. Here's why.",
    say: [
      "With the older way, saying hello and setting up the lock took a few back-and-forths. Here it's done in one go. That alone makes pages feel quicker.",
      "Under the hood, it uses the fast, no-checks method, UDP, and then adds its own checking on top, so nothing goes missing.",
      "And this is the clever bit. Pictures, scripts and styles all travel side by side. If one piece gets lost, only that one file waits. The rest keep coming.",
      "The connection isn't tied to your network either. So when you switch from Wi-Fi to mobile, it just carries on.",
    ],
    wrap: "So, HTTP/3 is a faster, smoother web, especially on phones. And the nice part? Browsers use it automatically. You mostly just switch it on.",
  },
  "TLS / SSL": {
    hook: "You're on café Wi-Fi, logging into your bank. Anyone on that network could be watching. So why can't they see your password? Because of TLS.",
    say: [
      "It starts with a hello. Your browser says, “Hi, here are the kinds of locks I know how to use.”",
      "The server picks one and shows its ID card. That's the certificate.",
      "Now your browser checks that ID carefully. Was it issued by someone trustworthy? Is it for this exact website? Has it expired?",
      "If it all checks out, they agree on a secret key. And from that point on, anyone snooping just sees scrambled nonsense.",
    ],
    wrap: "So, TLS gives you two things: privacy, and proof you're talking to the real website. Every site should have it. No exceptions.",
  },
  "Basic Auth": {
    hook: "Let's start with the simplest login there is. So simple, in fact, that you have to be careful where you use it.",
    say: [
      "Your app takes the username and password and sticks them together, with a colon in the middle.",
      "Then it disguises that text a bit and puts it on the request. And I say disguise, not lock, because anyone can undo it in a second.",
      "The server undoes it, checks the username and password, and lets you in. And it does that on every single request.",
    ],
    wrap: "So, Basic Auth is fine for quick internal stuff, but only over HTTPS. Without that lock, your password is basically out in the open.",
  },
  "API Key": {
    hook: "Say you're building a weather app. You don't make the forecasts yourself. You get them from a weather service. So how does that service know it's you asking? An API key.",
    say: [
      "First, you sign up and the service gives you a key. It's just a long, random string of letters and numbers.",
      "Your app then sends that key along with every request it makes. Usually tucked into the request, out of sight.",
      "The service sees the key, says, “Ah, that's the weather app,” and checks how many requests you've got left this month.",
      "And if that key ever ends up somewhere public, you just cancel it and make a new one. Do it straight away, because people do go looking for them.",
    ],
    wrap: "So, an API key says which app is calling. Keep it secret, keep it out of your code, and remember it doesn't say which person is using the app.",
  },
  "Bearer Token / JWT": {
    hook: "You log into an app once, and then you can tap around for ages without logging in again. Ever wondered how it remembers you? Usually, it's a token.",
    say: [
      "It starts with a normal login. Username, password, maybe a code from your phone.",
      "Then the server hands you a pass. On it: who you are, and when it runs out. And it's signed, a bit like a wax seal, so nobody can change it.",
      "From then on, your app just shows that pass every time it asks for something. No password needed.",
      "The server checks the seal and the expiry date. Both fine? You're in. It doesn't even need to look you up.",
    ],
    wrap: "So, a token is a signed pass. Keep it short-lived, because anyone holding it can use it, and never put secrets inside, because anyone can read it.",
  },
  "OAuth 2.0": {
    hook: "A photo-printing website wants your Google Photos. Would you give it your Google password? Of course not. And thanks to OAuth, you don't have to.",
    say: [
      "When you click “connect”, the printing site sends you over to Google. You log in there, on Google's own page, not theirs.",
      "Google then asks you plainly: this app wants to see your photos. Is that okay?",
      "You say yes, and Google gives the printing site a short-lived code, which it swaps for an access pass.",
      "And with that pass, the site can see your photos. Only your photos. Not your email, not your password. And you can take it back any time.",
    ],
    wrap: "So, OAuth is about permission, not your password. One small but important thing: on its own, it's not a login system. That's the next topic.",
  },
  "OpenID Connect": {
    hook: "“Sign in with Google.” You've clicked it a hundred times. Here's what actually happens when you do.",
    say: [
      "It starts exactly like OAuth. You're sent to Google, you log in, and you say yes. The only difference: the app also asked, “and who is this person?”",
      "So this time, the app gets two things back. The usual access pass, plus an ID card.",
      "That ID card says: this is user so-and-so, here's their name, here's their email. And Google signs it.",
      "The app checks Google's signature, sees it's genuine, and logs you in. No new password for you to forget.",
    ],
    wrap: "So, OpenID Connect is OAuth plus “who are you?”. It's the standard way to do logins today, and it saves your users yet another password.",
  },
  "SAML": {
    hook: "In a big company, you might use twenty different tools at work. Imagine logging into every single one separately. SAML fixes that.",
    say: [
      "You open a work app. Say, the sales tool. It doesn't have your password, and it doesn't want it.",
      "So it sends you over to your company's own login page. The one IT looks after.",
      "You log in there once. Then it sends the app a signed note saying, “Yes, this is Priya from finance.”",
      "The app checks the signature and lets you in. Open the next app, and the same thing happens, except you're already logged in, so it's instant.",
    ],
    wrap: "So, SAML gives workplaces one login for everything. It's older and a bit clunky, but you'll see it a lot in big companies.",
  },
  "Session-based (Cookies)": {
    hook: "You put shoes in your basket, close the tab, come back tomorrow, and they're still there. The website remembered you. Here's how.",
    say: [
      "It starts with a normal login. Username, password.",
      "The website makes a note on its side: “Ticket number 4821 is Alex.” Then it gives your browser that ticket. That's the cookie.",
      "From now on, your browser shows the ticket every time it talks to the site. Automatically. You don't do anything.",
      "The site looks up ticket 4821, sees it's you, and carries on. When you log out, it simply tears up the ticket.",
    ],
    wrap: "So, the cookie is just a ticket number, and the real information stays safely on the server. That's why sessions are still great for websites.",
  },
  "Mutual TLS (mTLS)": {
    hook: "In a bank, the payments system only wants to talk to other systems it knows. A stolen password isn't enough. It wants proof. That's mutual TLS.",
    say: [
      "It starts like any secure connection. The server shows its ID card, the certificate.",
      "But then it turns round and says, “Okay, now you show me yours.”",
      "Both sides check each other's ID. Was it issued by someone we trust? Is it still valid?",
      "Only if both checks pass does the connection open. No ID, no conversation.",
    ],
    wrap: "So, mTLS means both sides prove who they are. It's very secure for system-to-system traffic, but you need a way to hand out and renew all those IDs.",
  },
  "HMAC Signature": {
    hook: "Your shop gets a message: “Payment received, ship the order.” But what if it's fake? Someone could try that. A signature stops them.",
    say: [
      "First, the payment company and your shop agree on a secret. Just the two of them. It never travels with the messages.",
      "When the payment company sends a message, it mixes the message with that secret to make a seal, and sends the seal along.",
      "Your shop gets it and does the exact same thing, with its own copy of the secret.",
      "If the two seals match, great: it's real, and nobody changed it. If someone faked it or changed even one letter, they won't match.",
    ],
    wrap: "So, a signature proves who sent a message and that it wasn't changed. Always check it before you act on a message from outside.",
  },
  "Multi-Factor Authentication (MFA)": {
    hook: "Passwords get stolen all the time, in data leaks, through fake emails, everywhere. So what stops someone just logging in as you? This does.",
    say: [
      "First, the usual. Username and password. That's the bit you know.",
      "Then the app says: “Prove it's really you.” And you show something you have. A code from your phone, or a tap on a little security key.",
      "Only once you've done both are you in.",
      "So if someone buys your password from a leak, they're stuck. They don't have your phone.",
    ],
    wrap: "So, MFA is the single best thing you can turn on for any account. And if you get a login prompt you didn't ask for, never approve it.",
  },
  "GET": {
    hook: "This is the one you use the most, every time you open a page. And it has one golden rule.",
    say: [
      "Your app sends a GET and says what it wants. In this case: user number 123. Nothing else, no extra data.",
      "The server goes and looks for user 123.",
      "If it finds them, it sends the details back with a 200, meaning “here you go”. If not, a 404, “never heard of them”.",
    ],
    wrap: "And the golden rule: GET only reads. It never changes anything. Browsers and search engines repeat GETs whenever they like, so it has to be safe.",
  },
  "POST": {
    hook: "You fill in a form, you hit submit, and something new gets created. That's a POST. Let's follow one.",
    say: [
      "You press “Place order”. Your app sends a POST with everything in your basket, your address, all of it.",
      "The server checks it all makes sense and creates a brand new order.",
      "Then it replies with a 201, meaning “created”, and the new order number.",
    ],
    wrap: "So, POST creates new things. Watch out though: press it twice and you might get two orders. Good apps protect against that.",
  },
  "PUT": {
    hook: "PUT and PATCH both update things, and people mix them up all the time. Let's start with PUT.",
    say: [
      "With PUT, your app sends the whole thing. Every field of the user, even the ones that didn't change.",
      "The server throws away the old version and stores exactly what you sent. So careful: if you left a field out, it's now gone.",
      "And it replies with a simple “done”. The nice part? Send it twice and you get the same result. Nothing doubles up.",
    ],
    wrap: "So, PUT replaces the whole thing. Use it when you've got the full record in hand. For a small change, PATCH is usually better.",
  },
  "PATCH": {
    hook: "You only want to change your email address. Sending your entire profile for that seems a bit much, right? That's where PATCH comes in.",
    say: [
      "Your app sends a PATCH with just one thing in it: the new email address. That's it.",
      "The server updates that one field and leaves everything else exactly as it was.",
      "Then it says “done”, often sending back the updated user so your app can show it.",
    ],
    wrap: "So, PATCH changes just the bits you send. It's lighter than PUT, which is great on a slow phone connection.",
  },
  "DELETE": {
    hook: "Deleting sounds simple, and mostly it is. But there's one little detail worth knowing.",
    say: [
      "Your app sends DELETE, and says which one. User 123.",
      "The server removes it. In a lot of apps, it's actually just hidden for a while, in case you change your mind.",
      "And it replies “done”. Now here's the detail: if you send the same delete again, nothing bad happens. It's already gone, and it stays gone.",
    ],
    wrap: "So, DELETE removes things, and doing it twice is harmless. For anything big, ask “are you sure?” first.",
  },
  "HEAD": {
    hook: "Before you download a big file, wouldn't it be nice to know how big it is? That's exactly what HEAD is for.",
    say: [
      "Your app sends a HEAD request for the file. Same as a normal request, just a different verb.",
      "The server prepares the answer, but only sends the label, the bit that describes the file. Not the file itself.",
      "Now your app knows it's four gigabytes and when it last changed. And it hasn't downloaded a thing.",
    ],
    wrap: "So, HEAD is a quick peek at the label. Handy for checking size, checking for changes, or checking a link still works.",
  },
  "OPTIONS": {
    hook: "Sometimes your app sends a request and you see two of them in the browser's network tab. One of them is an OPTIONS request. Let's see why.",
    say: [
      "Your website lives on one address, and it wants to send something to a server on a different address.",
      "Before it does that, the browser steps in and asks the server: “Are requests from this website allowed?”",
      "The server answers with a list: these websites, these verbs, these extras are fine.",
      "If your request fits that list, the browser sends it. If not, it blocks it, and you'll see a scary red error in the console.",
    ],
    wrap: "So, OPTIONS is the browser checking permission first. You rarely send it yourself, but when that red error shows up, now you know where to look.",
  },
  "TRACE": {
    hook: "Here's one you'll probably never use. But it turns up in security reports, so it's worth knowing what it is.",
    say: [
      "Your app sends a TRACE request to the server.",
      "And the server just echoes it back. Every word, exactly as it arrived.",
      "So you compare what you sent with what came back, and you can see what got added or changed in between.",
    ],
    wrap: "So, TRACE is a debugging echo. It can leak private details, so almost every website turns it off. You should too.",
  },
  "CONNECT": {
    hook: "At a lot of offices, all your internet traffic goes through a middleman first. So how can you still use secure websites privately? With CONNECT.",
    say: [
      "Your browser says to the office proxy: “Can you connect me to my bank, please?”",
      "The proxy makes the connection and replies: “Okay, tunnel's open.”",
      "Now your browser and the bank set up their lock, right through that tunnel.",
      "And from then on, the proxy just passes the data along. It's all locked, so it can't read any of it.",
    ],
    wrap: "So, CONNECT opens a tunnel through a proxy. You won't build with it, but it's why secure sites still work on office networks.",
  },
  "X.509 Certificate": {
    hook: "Click the little padlock next to a website's address. There's a certificate in there. Let's open it up and see what's inside.",
    say: [
      "Inside, there's the website's name, a public key, which we'll come back to, who issued it, and two dates: valid from, valid until.",
      "Then the issuer signs the whole thing. Think of it as an official stamp on a passport.",
      "Now anyone can check that stamp. And if someone changes even a single letter, the stamp no longer matches, so the fake gets caught.",
    ],
    wrap: "So, a certificate is a website's ID card, with a trusted stamp on it. Everything else in this section builds on that idea.",
  },
  "Certificate Authority (CA)": {
    hook: "Anyone can make a certificate. So why do browsers trust some and not others? It comes down to who signed it. That's a Certificate Authority.",
    say: [
      "It starts with you asking. “I'd like a certificate for myshop.com, please.”",
      "The CA doesn't just take your word for it. It says, “Prove you own that. Put this exact code on your website,” or “add this record to your domain.”",
      "For some certificates, it goes further and checks your company is a real, registered business.",
      "Once it's happy, it stamps your certificate and sends it over. And because browsers trust that CA, they'll trust your site too.",
    ],
    wrap: "So, a CA is the trusted middleman. It checks you, signs your certificate, and browsers trust you because they trust the CA.",
  },
  "Certificate Chain": {
    hook: "Your browser doesn't actually know your website. So how does it decide to trust it? It follows a chain, link by link.",
    say: [
      "When someone visits, your server sends two things: its own certificate, and the one that signed it. We call that the middle, or intermediate, certificate.",
      "The browser checks the first link: was this site's certificate really signed by that middle one? Yes.",
      "Then the next link: was the middle one signed by a root? Yes.",
      "And roots come pre-installed in your phone and laptop. So if the root's on that trusted list, the whole chain is trusted.",
    ],
    wrap: "So, trust flows down a chain. And here's a common mistake: forget to send that middle certificate, and some apps will refuse to connect, even when browsers seem fine.",
  },
  "Root Certificate": {
    hook: "At the top of every chain is a root. And the way roots are protected is honestly a bit like something out of a spy film.",
    say: [
      "A root CA creates its keys and signs its own certificate. There's nobody above it to do that, so it signs itself.",
      "Then it goes through serious audits. Only after passing do Apple, Google, Microsoft and Mozilla add it to the trusted list on your devices.",
      "And its secret key? Kept offline, often in a locked room, only brought out now and then to sign the middle certificates.",
    ],
    wrap: "So, roots are the foundation of trust on the internet. That's also why you should never install a root certificate from someone you don't trust.",
  },
  "Intermediate Certificate": {
    hook: "If the root is so important, why doesn't it just sign every website itself? Because that would be far too risky. This is why intermediates exist.",
    say: [
      "The root signs an intermediate certificate, once, and then goes back into the safe.",
      "From then on, the intermediate does the daily work, signing certificates for thousands of websites.",
      "Each website sends that intermediate along with its own certificate, so browsers can connect the dots back to the root.",
      "And if an intermediate ever gets misused, it's simply cancelled and replaced. The root, which is on billions of devices, stays untouched.",
    ],
    wrap: "So, intermediates protect the root by doing the daily work. Just remember to always send yours along with your certificate.",
  },
  "CSR (Certificate Signing Request)": {
    hook: "To get a certificate, you fill in a form. It's called a CSR. And the important thing about it is what you leave out.",
    say: [
      "First, you make a pair of keys on your server. One public, one secret. The secret one never leaves that machine.",
      "Then you create the request: here's my public key, here's my domain, here's my company name.",
      "You send that to the CA. Just the request. Never, ever the secret key.",
      "The CA checks it, signs it, and sends back your certificate. And it only works together with the secret key you kept.",
    ],
    wrap: "So, a CSR is your certificate application. Your secret key stays home. These days, tools like certbot often do all this for you.",
  },
  "Self-Signed Certificate": {
    hook: "Sometimes you just need HTTPS working on your laptop, for testing. You don't need a CA for that. You can sign it yourself.",
    say: [
      "You create a pair of keys, same as always.",
      "Then you make the certificate and sign it with your own key. You're vouching for yourself.",
      "The encryption is just as strong. But the browser goes, “Hang on, nobody I trust has checked this,” and shows a big warning.",
    ],
    wrap: "So, self-signed is fine for testing on your own machine. Never on a real website, because it teaches people to click past warnings.",
  },
  "SAN (Subject Alternative Name)": {
    hook: "Your site works on www.example.com, but on example.com, without the www, there's a scary warning. Nine times out of ten, the answer is this list.",
    say: [
      "When you ask for a certificate, you write down every name it needs to cover. With www, without www, the shop, all of them.",
      "The CA checks you actually control each name on your list.",
      "Then those names get written into the certificate, in a field called SAN.",
      "And when someone visits, the browser simply checks: is this website's name on the list? Yes, you're fine. No, warning.",
    ],
    wrap: "So, the SAN list is your certificate's guest list. If a name's missing, browsers won't accept it. Simple as that.",
  },
  "Wildcard Certificate": {
    hook: "Say your app gives every customer their own web address. Hundreds of them. You don't want hundreds of certificates. A wildcard covers them all.",
    say: [
      "You ask for a certificate with a star at the front. Star, dot, example dot com.",
      "The CA checks that you control example.com. Usually through a record you add to your domain.",
      "And now that star matches anything one level down. app, api, acme, whatever your customers are called.",
      "But careful: it doesn't cover plain example.com, and it doesn't cover two levels down. Add those separately if you need them.",
    ],
    wrap: "So, a wildcard is one certificate for lots of subdomains. Handy, but if its key leaks, every one of them is exposed. Guard it well.",
  },
  "Certificate Pinning": {
    hook: "Banking apps can't afford to be fooled, even by a certificate that looks perfectly real. So some of them go one step further. It's called pinning.",
    say: [
      "When the app is built, the developers put the bank's exact key inside it.",
      "Every time it connects, it runs the normal checks, just like a browser would.",
      "And then one more: is this the exact key I was built with?",
      "If it isn't, the app just won't connect. Even if the certificate looks perfectly valid otherwise.",
    ],
    wrap: "So, pinning is extra protection for high-risk apps. The catch: if the bank changes its key before the app's updated, every user is locked out.",
  },
  "OCSP / CRL": {
    hook: "Certificates have an expiry date. But what if something goes wrong before then, like the secret key getting stolen? You need a way to cancel it.",
    say: [
      "Something goes wrong. A key leaks. So the company tells its CA, “Cancel this certificate, please.”",
      "One way to spread the word: the CA publishes a list of cancelled certificates. Apps download it every so often.",
      "The other way: the app asks the CA directly, about this one certificate. “Is it still good?” And gets a yes or no.",
      "And there's a smart shortcut: the website asks the CA itself and staples that answer to its certificate, so your browser doesn't have to ask.",
    ],
    wrap: "So, these are ways to cancel a certificate early. In practice, many apps don't check very well, which is why short-lived certificates are popular now.",
  },
  "ACME / Let’s Encrypt": {
    hook: "Certificates used to cost money, and you had to remember to renew them every year. Then Let's Encrypt came along and made them free and automatic.",
    say: [
      "You install a small tool, like certbot, on your server. It sets up an account for you.",
      "Then it asks for a certificate for your domain.",
      "Let's Encrypt says, “Prove you own it. Put this code at this exact address.” And the tool does that, instantly, by itself.",
      "Done. You've got a certificate. And every couple of months, the tool quietly renews it. You don't lift a finger.",
    ],
    wrap: "So, Let's Encrypt gives you free certificates that renew themselves. If you're starting a website today, this is the way to go.",
  },
  "Certificate Expiration & Renewal": {
    hook: "This is one of the most common reasons websites go down. Not hackers, not bugs. Just a certificate quietly running out.",
    say: [
      "Every certificate has an end date written right inside it. It's not a secret. It's just easy to forget.",
      "So good teams set up an alert, a few weeks before. “Heads up, this one runs out on the 14th.”",
      "Then a new certificate gets issued. Ideally by an automatic tool, because people move jobs and calendars get missed.",
      "And it gets installed. Skip that, and on the morning it expires, every single visitor sees an error page.",
    ],
    wrap: "So, certificates always expire. Automate renewal, keep a list of where every certificate lives, and alert well before the date.",
  },
  "Private Key": {
    hook: "A certificate on its own is public. Anyone can see it. What makes it yours is the secret key that goes with it. So let's talk about protecting that.",
    say: [
      "You create the pair of keys right where they'll be used. On the server, or in a secure key vault.",
      "The public key goes into the certificate, out in the open. The secret key stays put. It never travels anywhere.",
      "When a visitor connects, the server uses the secret key to prove, “Yes, this certificate really is mine.”",
      "And if it ever leaks, say someone accidentally puts it on GitHub, you cancel the certificate straight away and start over with new keys.",
    ],
    wrap: "So, the secret key is what makes the certificate yours. Keep it in a vault, never email it, never commit it to code.",
  },
  "Shift Left": {
    hook: "Imagine finding a crack in the foundations the day you move into your new house. That's what security at the end of a project feels like. Shift left is the fix.",
    say: [
      "First, the team agrees on what really matters. Which problems are bad enough to stop a release, and which are just a heads-up.",
      "Then the quick checks run every time someone opens a pull request. So a developer hears about a problem in minutes, while the code is still fresh in their head.",
      "The slower, deeper tests run before a release, on a test copy of the app.",
      "And you keep score. How many problems got fixed early, how many slipped through. Over time, you move more checks earlier.",
    ],
    wrap: "So, shift left just means finding problems while they're cheap to fix. A five-minute fix in a pull request beats a weekend fix in production.",
  },
  "Threat Modeling": {
    hook: "Most security holes aren't clever hacks. They're things nobody thought about. Threat modeling is taking an hour to think about them, on purpose.",
    say: [
      "You start with a simple drawing of the system. The pieces, where the data goes, and where it crosses from the outside world into yours.",
      "Then you go piece by piece and ask: could someone pretend to be someone else here? Change data? Steal it? Knock it over?",
      "You'll end up with a list. Some things are likely and nasty, some are rare and harmless. Sort them.",
      "For the big ones, decide what you'll do, and put it in the backlog like any other work. And when the design changes, have another look.",
    ],
    wrap: "So, threat modeling is thinking like an attacker before an attacker does. An hour at the whiteboard can save you a very bad week.",
  },
  "SAST (Static Code Scanning)": {
    hook: "Some bugs are just typos. Others let a stranger read your whole database. Static scanning is how you catch the second kind before they ship.",
    say: [
      "The scanner runs automatically, every time code changes. Many teams also run it right inside the editor.",
      "It reads the code and follows the data. Where does user input come in, and does it ever end up somewhere dangerous, like a database query?",
      "When it spots a risky pattern, it tells you exactly where. Which file, which line, and how bad it is.",
      "You fix it, or, if it's a false alarm, you mark it and say why. Then the pipeline goes green.",
    ],
    wrap: "So, SAST reads your code like a very careful reviewer. It won't catch everything, but it catches the classic mistakes every single time.",
  },
  "Dependency Scanning (SCA)": {
    hook: "Most of your app wasn't written by you. It's open-source libraries, and their libraries, and theirs. So what happens when one of them has a hole?",
    say: [
      "The scanner reads your lock file. That's the list of every library you use, including the ones pulled in by other libraries. Often over a thousand.",
      "It checks each one against public lists of known security holes. Is this exact version on the list?",
      "If it is, you get a report. How serious it is, and which version fixes it.",
      "And the best setups don't stop there. A bot opens the upgrade for you, the tests run, and you just click merge.",
    ],
    wrap: "So, you can't read every library you use, but you can know the moment one of them is in trouble. Turn on dependency scanning and the upgrade bot.",
  },
  "Secrets Scanning": {
    hook: "Bots scan public code sites all day long, looking for passwords and keys. A leaked cloud key can be misused within minutes. Here's how you stop that happening.",
    say: [
      "A small check runs on your laptop right before each commit. And the same check runs again in the pipeline, just in case.",
      "It's looking for anything that smells like a secret. Known formats, like cloud access keys, and long random-looking strings.",
      "If it finds one, it stops you right there. The secret never leaves your machine.",
      "And if one already got out? Assume it's stolen. Cancel it, make a new one, and keep it in a proper secrets manager, not in the code.",
    ],
    wrap: "So, secrets belong in a vault, never in Git. Turn on the scanner, and if anything leaks, rotate it first and ask questions later.",
  },
  "Container Image Scanning": {
    hook: "A container image is like a little computer in a box. And that box often holds hundreds of packages you never chose. Some of them have holes.",
    say: [
      "First, the pipeline builds the image, just like normal.",
      "Then a scanner opens it up and makes a list. Every operating system package, every library, and their versions.",
      "It checks that list against known holes. If there's something critical that already has a fix, the build fails. Often, just switching to a newer, smaller base image fixes dozens at once.",
      "And it doesn't stop at build time. New holes are found every day, so the images sitting in your registry get scanned again, regularly.",
    ],
    wrap: "So, scan images when you build them, and keep scanning them while they're in use. Smaller base images mean fewer things to go wrong.",
  },
  "SBOM (Software Bill of Materials)": {
    hook: "When a big security flaw hits the news, every company asks the same question. Do we use that? An SBOM lets you answer in minutes, not weeks.",
    say: [
      "When the app is built, a tool writes down everything inside it. Every package, every version, every licence.",
      "That list is saved right next to the image or release, in a standard format that any tool can read.",
      "You collect them all in one place. One list per app.",
      "So the next time a big flaw is announced, you don't email a hundred teams. You just search. Three apps affected, here are the owners.",
    ],
    wrap: "So, an SBOM is an ingredients label for software. Generate one on every build, and keep them somewhere you can search.",
  },
  "Image Signing & Provenance": {
    hook: "How do you know the image you're about to run is the one your team actually built? Not a copy someone swapped in along the way? You sign it.",
    say: [
      "When the pipeline builds an image, it signs it. Think of a signature that only your pipeline can make.",
      "It also writes down where the image came from. Which code, which commit, which build. That's called provenance.",
      "Both are stored right next to the image in the registry.",
      "Then, before the cluster runs anything, it checks. Signed by our pipeline? Great. No signature, or the wrong one? It's blocked.",
    ],
    wrap: "So, sign what you build, and check signatures before you run. That way, only images from your own pipeline ever reach production.",
  },
  "Policy as Code": {
    hook: "Every company has security rules. Usually in a document. And honestly, nobody reads it. Policy as code turns those rules into something a computer checks, every time.",
    say: [
      "You write each rule as a small piece of code. Something like: storage buckets must never be public. Containers must never run as the root user.",
      "Those rules live in Git, so changes get reviewed, just like application code.",
      "The pipeline checks every infrastructure change against them, before anything gets created. Break a rule, and the change stops, with a message saying why.",
      "And the live system checks too. So even if someone goes around the pipeline, the rules still hold.",
    ],
    wrap: "So, if a rule matters, write it as code. Then it's checked the same way, every time, without anyone having to remember it.",
  },
  "DAST (Dynamic Testing)": {
    hook: "Reading code only tells you so much. Sometimes you need to poke the real, running app and see what happens. That's dynamic testing.",
    say: [
      "First, you put the app on a test environment that looks like the real thing. Never point an attack scanner at a system you don't have permission to test.",
      "The scanner explores the app like a very curious visitor. Every page, every form, every API it can find.",
      "Then it starts sending tricky inputs. Bits of script, bits of database commands, very long text. And it watches how the app reacts.",
      "Anything that gets through ends up in a report. The team fixes it, and the scanner checks again.",
    ],
    wrap: "So, static scanning reads the code, dynamic scanning tests the running app. Use both, because each one finds things the other misses.",
  },
  "Least Privilege": {
    hook: "Here's a question that saves companies. If this app got hacked tomorrow, what could the attacker do with it? Least privilege is about making that answer: not much.",
    say: [
      "Every new role starts with nothing. No permissions at all.",
      "Then you add only what it really needs. Not all of storage, just reading this one bucket.",
      "Wherever you can, use credentials that expire after an hour or so, instead of keys that live forever.",
      "And every so often, check. If a permission hasn't been used in months, take it away.",
    ],
    wrap: "So, give out the smallest key that does the job. When something goes wrong, and one day it will, the damage stays small.",
  },
  "Runtime Security": {
    hook: "Every check we've talked about happens before the app goes live. But what if something gets through anyway? You need eyes on the system while it's running.",
    say: [
      "A small agent sits on each server and watches the containers. What programs do they start? Which files do they open? Where do they connect?",
      "It compares that with rules, and with what normal looks like. A web server runs the web server. That's it.",
      "So when a web container suddenly opens a command shell and downloads a file, that's a big red flag. An alert goes out with all the details.",
      "The system can react on its own, like cutting the container off from the network, while a person works out what happened.",
    ],
    wrap: "So, prevention is great, but assume something will get through. Runtime security is how you notice quickly, and stop it spreading.",
  },
  "Utilization": {
    hook: "Someone says the servers are at 40%. Is that good? Is it bad? Let's work out what that number actually means.",
    say: [
      "First, pick what to watch. Not just the processor. Memory, disk, network, and connections to the database too. Any of them can run out first.",
      "Then a monitoring tool measures each one, every minute or so, all day, every day.",
      "Each measurement becomes a percentage. Used, divided by what you have. Forty percent busy, sixty percent free.",
      "And then, the important bit: you look at the trend over weeks. One spike tells you very little. A line slowly creeping up tells you a lot.",
    ],
    wrap: "So, utilization is how full things are. And don't aim for 100%. Things slow down badly long before that, so most teams aim for around 60 to 70.",
  },
  "Baseline": {
    hook: "Your app takes 300 milliseconds to respond. Is that slow? Honestly, you can't tell. Not until you know what it normally does.",
    say: [
      "So you start by collecting. A few weeks of numbers. Traffic, speed, errors, all of it.",
      "Then you work out what's normal, hour by hour, day by day. Because 9am on a Monday is very different from 3am on a Sunday.",
      "You'll spot patterns. A rush every Monday morning. A big job every night at two. Those are normal, so you note them.",
      "And now, when a new number comes in, you can compare. Same as usual? Fine. Way off? Something's changed, and it's worth a look.",
    ],
    wrap: "So, a baseline is your normal. Record it before every big release, and you'll spot problems in minutes instead of days.",
  },
  "Peak Load": {
    hook: "Concert tickets go on sale at 9am. At 8:59 things are quiet. At 9:00, traffic jumps fifty times. Can your system handle that minute? That's the question here.",
    say: [
      "First, go back through your data and find your busiest moments. Launch days, sales, the end of each month.",
      "Then measure how big those peaks really were. Twice your normal? Ten times? Fifty?",
      "Now look ahead. Is marketing planning a big campaign? Is there a sale coming up? Add those in.",
      "And then make sure you can cope with that peak, plus a bit extra, just in case. Because that's the moment customers will remember.",
    ],
    wrap: "So, plan for your busiest moment, not your average one. And test it before the day, never on the day.",
  },
  "Headroom": {
    hook: "Why would anyone pay for servers that sit at 60%, when they could run them at 95 and save money? There's a very good reason, and it's called headroom.",
    say: [
      "You pick a comfortable top limit. For processors, often around 60 or 70 percent.",
      "The gap between that and 100 is your headroom. Your safety margin.",
      "Now the real test: say you run in three data centres and one fails. The other two suddenly get all its traffic. Have they got room for it? That's what headroom is for.",
      "And when you notice you're regularly going past your limit, that's your cue to add more. Before it becomes a problem.",
    ],
    wrap: "So, headroom is your safety margin. Not too much, because it costs money, and not too little, because then one bad day takes you down.",
  },
  "Growth Forecasting": {
    hook: "Your database disk is filling up. Not today, not this week. But when? If you know that, you can fix it on a quiet afternoon instead of at 3am.",
    say: [
      "Start by putting the last few months of usage on a chart. Disk space, traffic, whatever you're worried about.",
      "Then work out the rate. Say, it grows about four percent every month.",
      "Carry that line forward into the future. And add what you know is coming, like a new feature or a new country launch.",
      "Where the line hits your limit, that's your deadline. Put the upgrade in the calendar well before it.",
    ],
    wrap: "So, forecasting turns emergencies into planned work. You don't need fancy maths. A simple trend line gets you most of the way.",
  },
  "Bottleneck": {
    hook: "A team doubles their web servers and the app is just as slow. Money spent, nothing fixed. They missed the bottleneck.",
    say: [
      "So, step one: put the system under load and watch everything. Servers, database, cache, network, queues. All of it.",
      "Then find the first part to struggle. That's the one everything else is waiting on.",
      "Fix that one part. Make it faster, or add more of it. Don't touch anything else yet.",
      "Then test again. And here's the thing: there's always a next bottleneck. You just keep moving it further away.",
    ],
    wrap: "So, find the slowest part before you add anything. Speeding up the wrong part is the most expensive way to fix nothing.",
  },
  "Load Testing": {
    hook: "Would you rather find out your app breaks at 6,000 users two weeks before launch, or on launch day? Load testing gives you the first option.",
    say: [
      "You start with scripts that behave like real users. Browse a bit, search, add to basket, pay. Not just hammering the home page.",
      "Then you run them against a copy of your system, and slowly turn up the number of fake users. A hundred. A thousand. Ten thousand.",
      "All the while, you watch. How fast are pages? Any errors creeping in? Which part's getting busy?",
      "At some point, things start to slow down. That point is your real capacity. Now you know, and you've got time to do something about it.",
    ],
    wrap: "So, load testing shows your limits before customers do. Test with realistic users and realistic data, and always warn people first.",
  },
  "Vertical Scaling": {
    hook: "Your database is struggling. The quickest fix? Give it a bigger machine. That's vertical scaling, and it's often the right first move.",
    say: [
      "You notice one server is running short. The processor's maxed out, or it's out of memory.",
      "So you pick a bigger size. In the cloud, that's just choosing from a list.",
      "Then you stop it, resize it, and start it again. Which usually means a few minutes of downtime, so plan for that.",
      "And then you check: did it actually help? If the problem was somewhere else, a bigger machine won't fix it.",
    ],
    wrap: "So, scaling up is simple and quick. But there's a biggest size, and it's still just one machine. If it fails, you're down.",
  },
  "Horizontal Scaling": {
    hook: "Big websites don't run on one giant computer. They run on lots of ordinary ones, sharing the work. That's horizontal scaling.",
    say: [
      "First, there's one rule. Any server has to be able to handle any request. So things like logins and baskets go somewhere shared, not on one server.",
      "Then you put a load balancer in front. Its job is to share out the incoming requests.",
      "Now, when it gets busy, you just add more identical servers. Two, ten, fifty.",
      "The load balancer spreads the work across all of them. And if one breaks? The others carry on. Nobody notices.",
    ],
    wrap: "So, scaling out means more servers, sharing the work. It's how you grow without limits, and it keeps you running when one server fails.",
  },
  "Autoscaling": {
    hook: "A food-delivery app is quiet all afternoon. Then, at six o'clock, everyone gets hungry at once. Nobody wants to add servers by hand every evening. So they don't.",
    say: [
      "First, you pick what to watch. Usually how busy the servers are, or how many requests each one's handling.",
      "Then you set a target. Say, keep the servers around 60 percent busy. Plus a minimum, and a maximum, so a bug can't scale your bill to the moon.",
      "Now it runs itself. Busier than the target? Add servers. Quieter? Take some away.",
      "One catch: new servers take a few minutes to start. So keep the minimum high enough to cover a sudden rush.",
    ],
    wrap: "So, autoscaling follows your traffic up and down. Set sensible limits, and for big events you know about, scale up early anyway.",
  },
  "Right-sizing": {
    hook: "Here's an easy way to cut a cloud bill. Lots of servers are much bigger than they need to be, because someone picked the size once and never looked again.",
    say: [
      "So you look back at a few weeks of numbers, for each server. How busy was it really? Especially at its busiest?",
      "You'll find some that never go above 15 percent. And maybe a few that are always struggling.",
      "Move the big quiet ones down a size, and the struggling ones up. One step at a time.",
      "Then watch for a bit, to make sure nothing slowed down. And come back in a few months, because things change.",
    ],
    wrap: "So, right-sizing means paying for what you use. Always look at the busiest times, not the averages, before you shrink anything.",
  },
  "Reserved Capacity & Commitments": {
    hook: "If you know you'll need something for the next year, why pay full price month by month? Cloud providers will give you a discount if you commit.",
    say: [
      "Start by finding your floor. The amount you use all the time, even at 3am on a Sunday.",
      "That steady part is safe to commit to. Sign up for a year, and you'll typically save a good chunk.",
      "But the ups and downs, the busy evenings and the sale days, leave those on normal pricing. You don't want to commit to a peak.",
      "And keep an eye on it. If you move to a different type of server, your old commitment might not cover it any more.",
    ],
    wrap: "So, commit to your floor, not your peak. It's one of the simplest ways to make a cloud bill smaller.",
  },
  "Quotas & Limits": {
    hook: "Here's a nasty surprise. It's sale day, autoscaling tries to add fifty servers, and the cloud says no. Not because it's broken. Because you hit a limit.",
    say: [
      "Every cloud account has limits. How many servers, how many processors, how many databases. So first, find out what yours are.",
      "Then compare them with your busiest expected day. Will you stay under? Comfortably?",
      "If not, ask for an increase now. Not on the day, because it can take a few days to get approved.",
      "And set an alert at around 80 percent, so you hear about it long before you hit the wall.",
    ],
    wrap: "So, cloud limits are real and easy to forget. Check them before every big event, and ask for more early.",
  },
  "RPO (Recovery Point Objective)": {
    hook: "Your database dies at six in the evening. Your last backup was at midnight. That's eighteen hours of orders, gone. Is that okay? That's what RPO is about.",
    say: [
      "It starts with a business question, not a tech one. How much recent data could we lose before it really hurts?",
      "Then you turn the answer into time. “We can lose five minutes.” Or, “A day's fine for this one.”",
      "And that tells you how often to back up or copy your data. Five minutes means a nightly backup won't cut it.",
      "Then you prove it. Actually restore a backup, and check how much data you'd really have lost.",
    ],
    wrap: "So, RPO is how much data you can afford to lose. Payments need minutes. A report you can rebuild can probably wait a day.",
  },
  "RTO (Recovery Time Objective)": {
    hook: "If your app went down right now, how long before it's a real problem? An hour? A day? That number is your RTO.",
    say: [
      "First, work out the cost of being down. Lost sales, unhappy customers, maybe even fines.",
      "Then agree on a limit. “We must be back within four hours.” That's your RTO.",
      "Now pick a recovery plan that can actually do that. Faster plans cost more, so match the plan to the limit.",
      "And then time it for real, in a practice run. Because a plan that says four hours on paper often takes twelve.",
    ],
    wrap: "So, RTO is how fast you need to be back. Not every system needs to be instant, and the faster you go, the more it costs.",
  },
  "High Availability vs DR": {
    hook: "People often think, “We run in three data centres, so we're covered.” For some things, yes. For others, not at all. Let's see why.",
    say: [
      "High availability means having copies in several buildings, close together, all live at once.",
      "If one breaks, the others just take over. Automatically. Usually in seconds, and users barely notice.",
      "Disaster recovery is different. It's a copy somewhere much further away. Another region, sometimes another cloud provider.",
      "Because if the whole region goes down, or someone deletes a table and it's copied everywhere instantly, high availability can't help. You need your recovery plan.",
    ],
    wrap: "So, high availability handles everyday failures. Disaster recovery handles the really bad days, including human mistakes. Plan for both.",
  },
  "Backups & the 3-2-1 Rule": {
    hook: "Everyone says they have backups. But where are they, really? Next to the thing they're protecting? There's a simple rule that fixes that: 3-2-1.",
    say: [
      "Three. Keep three copies of your data. The real one, plus two backups.",
      "Two. Put them on two different kinds of storage. So one problem can't wipe out both.",
      "One. Keep one copy somewhere else entirely. Another region, another account. Somewhere an attacker or a fire can't also reach.",
      "And then the step people skip: actually restore one now and then. Because finding out a backup is broken during a disaster is the worst time to find out.",
    ],
    wrap: "So, 3-2-1: three copies, two kinds of storage, one far away. And test your restores, or you don't really have backups.",
  },
  "Snapshots": {
    hook: "You're about to do something risky to a database. An upgrade, a big change. Wouldn't it be nice to have an undo button? That's a snapshot.",
    say: [
      "A snapshot freezes a disk or a database at one exact moment. Click, and it's saved.",
      "The first one copies everything. After that, each new snapshot only saves what's changed, so they're quick and cheap.",
      "You can schedule them, say, every few hours. And copy some to another region, in case the whole area has problems.",
      "Then, if something goes wrong, you make a fresh disk from the snapshot, and you're back to that moment.",
    ],
    wrap: "So, snapshots are your quick undo button. Just don't treat them as your only backup, because they often live right next to the thing they protect.",
  },
  "Replication": {
    hook: "Backups are great, but restoring one takes time. What if a copy of your database was already running, ready to take over? That's replication.",
    say: [
      "Every time something changes on your main database, that change gets sent across to a copy. Constantly.",
      "Now, there are two ways to do it. The careful way: wait for the copy to say “got it” before carrying on. Nothing is ever lost, but it's a little slower.",
      "Or the quick way: carry on straight away and send the change a moment later. Faster, works across countries, but if disaster strikes, the last few seconds might not make it.",
      "Either way, if the main database dies, you promote the copy, and it takes over.",
    ],
    wrap: "So, replication keeps a live copy ready to go. But remember: if someone deletes something by mistake, that gets copied too. You still need backups.",
  },
  "Immutable Backups": {
    hook: "Modern ransomware is clever. Before it locks your files, it goes looking for your backups and deletes them. So how do you protect them? You lock them too.",
    say: [
      "You switch on a special kind of storage that, once something's written, it can't be changed.",
      "Then you set a lock period. Say, thirty days.",
      "And for those thirty days, nobody can delete or change those backups. Not you, not your admin, not an attacker who's stolen admin access.",
      "For extra safety, keep them in a completely separate account, with different logins. So even a total break-in can't reach them.",
    ],
    wrap: "So, locked backups are your last line of defence against ransomware. If you only do one thing from this section, do this.",
  },
  "Backup & Restore": {
    hook: "Not every system needs to be back in minutes. For a lot of them, a few hours is fine. And then the cheapest plan is the right one.",
    say: [
      "You do two things. Back up your data to another region. And keep your whole setup written down as code, so it can be rebuilt automatically.",
      "Then, day to day, that other region has nothing running. So it costs you almost nothing.",
      "If disaster strikes, you run the code to rebuild everything, and restore the data on top.",
      "It works, but it takes time. Hours, usually. More data means longer.",
    ],
    wrap: "So, backup and restore is cheap and slow. Perfect for systems that can wait. Just time a full rebuild at least once, so you know how long it really takes.",
  },
  "Pilot Light": {
    hook: "Backup and restore takes hours. Running everything twice costs a fortune. Is there something in between? Yes. It's called pilot light.",
    say: [
      "The key part, your data, is copied to the backup region all the time. That's the bit that takes longest to rebuild, so it's always ready.",
      "The app servers? Switched off. Ready to go, but not costing you anything.",
      "When disaster strikes, you switch them on and scale them up.",
      "Then you send your traffic over. You're back in maybe half an hour, instead of half a day.",
    ],
    wrap: "So, pilot light keeps the essentials warm and everything else off. A good middle ground between cost and speed.",
  },
  "Warm Standby": {
    hook: "Pilot light gets you back in half an hour. But what if you need to be back in five minutes? Then you need something already running.",
    say: [
      "With warm standby, the whole system runs in the backup region. Every part. Just smaller.",
      "The data's copied over all the time. And because it's actually running, you can test it any day you like.",
      "When disaster strikes, you don't start anything. You just make it bigger, to handle the full load.",
      "Then you switch your traffic over. Minutes, not hours.",
    ],
    wrap: "So, warm standby is a working copy, ready to grow. It costs more than pilot light, but you can test it for real, which is worth a lot.",
  },
  "Active/Active (Multi-Site)": {
    hook: "For some companies, even five minutes down is too much. So they don't have a backup site. They have two, or more, main sites. All running, all the time.",
    say: [
      "Every region runs the whole system, at full size. None of them is a backup. They're all live.",
      "Each user gets sent to the nearest one, or the healthiest one, automatically.",
      "And here's the tricky part: keeping the data in sync. What if someone changes the same thing in two places at once? You have to plan for that.",
      "But the reward is big. If a region goes down, traffic just flows to the others. Most users never notice a thing.",
    ],
    wrap: "So, active-active is the fastest recovery there is, and the most expensive and complex. Use it when every minute really does cost a fortune.",
  },
  "Failover & Failback": {
    hook: "Everyone plans how to switch to the backup site. Far fewer people plan how to come back. And coming back is where things often go wrong.",
    say: [
      "First, something has to notice the failure. Health checks, monitoring, alerts.",
      "Then you fail over. The backup database becomes the main one, and you point all traffic at the backup site.",
      "You run from there for a while, maybe days, while the main site's fixed.",
      "And then, failback. Here's the catch: new orders came in while you were away. Copy all of that back first. Only then move your traffic home.",
    ],
    wrap: "So, failover gets you running again, and failback brings you home. Plan and practise both, not just the first one.",
  },
  "Runbook": {
    hook: "It's three in the morning. Something's broken, and the person on call joined the team last month. What helps them most? A good runbook.",
    say: [
      "A runbook is every step, in order. Not “restore the database”, but exactly which command, typed exactly how.",
      "It also says who's allowed to declare a disaster, and who to call. Because at 3am, nobody remembers phone numbers.",
      "And keep it somewhere you can reach during an outage. A runbook stored on the system that's down doesn't help anyone.",
      "Then keep it fresh. Every time you practise, or change the system, update it.",
    ],
    wrap: "So, a runbook turns panic into a checklist. If a step could be a script, make it a script, and link to it from the runbook.",
  },
  "DR Testing": {
    hook: "Here's an uncomfortable truth. A recovery plan that's never been tested probably doesn't work. The only way to know is to try it.",
    say: [
      "Pick a scenario. “The main database is gone.” Or, “The whole region is down.”",
      "Then recover, using only the runbook. No shortcuts, no asking the one person who knows everything.",
      "Time it. Did you hit your recovery targets? Is any data missing?",
      "Something will go wrong, and that's the point. Fix it, update the runbook, and do it again next quarter.",
    ],
    wrap: "So, test your recovery plan regularly. Every problem you find in a drill is one you won't find during a real disaster.",
  },
  "Cache": {
    hook: "Why do some apps feel instant, even with millions of users? A big part of the answer is a cache. And the idea is really simple.",
    say: [
      "Someone asks for something. Say, the details of a popular product.",
      "Before going to the database, which is the slow, far-away place, the app checks the cache. Is there a copy close by?",
      "If there is, brilliant. It sends it straight back. That's fast, and the database doesn't even know.",
      "If not, it goes to the database, sends the answer back, and keeps a copy in the cache. So the next person gets it instantly.",
    ],
    wrap: "So, a cache is a quick copy, kept close. The big question with any cache is: how do you stop it showing old data? That's what the next few topics are about.",
  },
  "Cache Hit & Cache Miss": {
    hook: "How do you know if your cache is actually doing its job? You count. Hits and misses.",
    say: [
      "Every time your app looks in the cache, one of two things happens. It finds what it wants, that's a hit. Or it doesn't, that's a miss.",
      "Hits are quick and cheap. Misses mean going all the way to the database, which is slower and costs more.",
      "Now count them up. If 95 out of every 100 lookups are hits, your hit ratio is 95 percent. That's a cache doing its job.",
      "So keep an eye on that number. If it suddenly drops, something's changed. The cache might be too small, or things are expiring too fast.",
    ],
    wrap: "So, hits are good, misses are expensive. Put the hit ratio on a dashboard, and you'll know your cache is working.",
  },
  "TTL (Time to Live)": {
    hook: "How long should something stay in the cache? Too short and the cache is pointless. Too long and people see old information. That's what TTL controls.",
    say: [
      "When you put something in the cache, you give it a use-by time. Say, five minutes.",
      "For those five minutes, everyone who asks gets the cached copy. Nice and fast.",
      "Once the time's up, it's thrown away. The next person to ask triggers a fresh fetch, and the clock starts again.",
      "So you pick the time based on how fast things change. Stock prices? A few seconds. A product description? Hours.",
    ],
    wrap: "So, TTL is the use-by date for cached data. Give everything one, even a long one, as a safety net.",
  },
  "Cache Invalidation": {
    hook: "There's an old joke among programmers: there are only two hard things, and one of them is cache invalidation. Let's see why.",
    say: [
      "Something changes. A shop owner updates a price from twenty to fifteen.",
      "The database has the new price. But the cache still has the old one. So the app has to go and delete that cached copy.",
      "Now the next customer doesn't find it in the cache, fetches the new price, and the cache gets the fresh copy.",
      "Sounds easy. But data is often cached in lots of places at once: the app, the browser, servers around the world. Miss one, and someone sees the old price.",
    ],
    wrap: "So, when data changes, every cached copy must change too. Expiry times are your safety net for the ones you miss.",
  },
  "Cache-Aside (Lazy Loading)": {
    hook: "If you build an app with a cache, this is the pattern you'll most likely use. It's simple, and it's sensible.",
    say: [
      "The app needs some data, so it looks in the cache first.",
      "Found it? Great, use it, done.",
      "Not there? Then the app goes to the database and reads it.",
      "And before using it, it pops a copy in the cache, with an expiry time. So next time, it's a hit.",
    ],
    wrap: "So, cache-aside only caches what people actually ask for. The first request is a bit slower, but after that it's quick.",
  },
  "Write-Through": {
    hook: "What if the cache was never out of date? Not even for a second? There's a way to do that. It's called write-through.",
    say: [
      "Someone saves something. Say, a new high score in a game.",
      "First, it goes straight into the cache.",
      "And in the same step, into the database too. Both at once.",
      "So anyone reading the leaderboard gets the fresh score, from the cache, instantly. The price is that saving takes a little longer.",
    ],
    wrap: "So, write-through keeps the cache always fresh. It's great when people read data right after it's written.",
  },
  "Write-Behind (Write-Back)": {
    hook: "Some apps write data constantly. Every step you take, every second. Saving each one to the database would be too slow. So they write to the cache first, and catch up later.",
    say: [
      "Your app saves to the cache and gets an answer straight away. Super quick.",
      "Those changes then wait in a queue.",
      "Every few seconds, something in the background takes a batch and saves it to the database in one go.",
      "But here's the risk. Until that happens, the cache has the only copy. If it crashes, those changes are gone.",
    ],
    wrap: "So, write-behind is very fast but can lose recent data. Fine for step counts. Never for payments.",
  },
  "Eviction Policies (LRU, LFU)": {
    hook: "Caches live in memory, and memory runs out. So when a cache is full and something new arrives, something has to go. But what?",
    say: [
      "The cache is full. Every bit of memory is in use.",
      "And a new item turns up that needs a home.",
      "So the cache follows its rules. Usually: throw out whatever hasn't been used for the longest time. Or: throw out whatever's used the least.",
      "The old item goes, the new one goes in. And the things people actually use stay.",
    ],
    wrap: "So, eviction rules decide what a full cache forgets. Most of the time, removing the least recently used item works really well.",
  },
  "Browser & HTTP Caching": {
    hook: "Notice how a website loads much faster the second time you visit? That's not your imagination. Your browser kept copies of a lot of it.",
    say: [
      "Every time a website sends a file, a logo, a font, a script, it attaches a little note: “You can keep this for a week.”",
      "So the browser saves a copy.",
      "Next visit, it doesn't even ask. It just uses the copy. That's why it's so fast.",
      "When the week's up, it asks politely: “Has this changed?” If not, the site replies with a tiny “nope”, and the browser keeps using what it has.",
    ],
    wrap: "So, browsers cache whatever they're told to. Give files new names when they change, and you can safely cache them for a long time.",
  },
  "CDN Caching": {
    hook: "Your website runs in one place, say, Virginia. Someone in Sydney opens it. That's a long way for every image to travel. Unless you use a CDN.",
    say: [
      "Someone in Sydney asks for your homepage image.",
      "Their request goes to the nearest CDN server, which is right there in Australia. And it checks: do I have a copy?",
      "If yes, it sends it straight back. A short trip, so it's fast.",
      "If not, it fetches it from your main server, once, keeps a copy, and sends it on. Now everyone else in Sydney gets the quick version.",
    ],
    wrap: "So, a CDN keeps copies close to your users. It's faster for them, and much less work for your servers.",
  },
  "In-Memory Cache": {
    hook: "Memory is incredibly fast. Way faster than a database on a disk. So, why not keep the popular stuff in memory? That's exactly what tools like Redis do.",
    say: [
      "You run a cache server. Redis is the one you'll hear about most.",
      "Your app puts popular data in it, each piece with a label. Like, “user 42's basket.”",
      "Reading it back is lightning quick, because it's all in memory. About a thousandth of a second.",
      "The trade-off: memory forgets. If the cache restarts, it may come back empty. So never keep anything there you can't get back.",
    ],
    wrap: "So, an in-memory cache is the fastest kind there is. Treat it as a speed-up, not as a safe place to keep data.",
  },
  "Distributed Cache": {
    hook: "One app server can keep its own cache. But when you've got twenty of them, they each have different copies. Which one's right? A shared cache fixes that.",
    say: [
      "Instead of one cache server, you have several, and the data's spread across them.",
      "All your app servers talk to that same group. So they all see exactly the same data.",
      "Need more room, or more speed? Add another cache server to the group.",
      "And each piece of data is kept in more than one place. So if one cache server dies, nothing's lost.",
    ],
    wrap: "So, a distributed cache is one shared cache for many app servers. Just plan for what happens if it goes down, because everything will hit the database at once.",
  },
  "Cache Stampede (Thundering Herd)": {
    hook: "Here's a strange one. Your cache is working perfectly, and that's exactly what takes your database down. Let me explain.",
    say: [
      "You've got one really popular item in the cache. The homepage, say. And at nine o'clock, it expires.",
      "In that same split second, hundreds of people ask for it. And all of them miss.",
      "So all of them go to the database. At the same time. And it can't cope.",
      "The fix: let only one request rebuild it while the others wait a moment. Or refresh it just before it expires. Or make expiry times a bit random, so they don't all line up.",
    ],
    wrap: "So, a stampede is everyone rushing the database at once. Protect your most popular items, and you'll never see it.",
  },
  "Cache Warming": {
    hook: "A brand new cache is empty. So the first wave of visitors all miss, and they all hit the database. Unless you fill it up first.",
    say: [
      "First, work out what people ask for most. Your top products, the homepage, popular articles. Your logs will tell you.",
      "Then, before the crowd arrives, load all of that into the cache. Right after a deploy, after a restart, or just before a big event.",
      "Now when visitors turn up, the cache already has what they want. Fast from the very first click.",
      "And keep it topped up, refreshing those items before they expire, so it stays warm.",
    ],
    wrap: "So, warming means filling the cache in advance. Do it before every big launch, and the database stays calm.",
  },
  "Message": {
    hook: "In a big app, the parts constantly need to tell each other things. The simplest way? Leave a message. Let's see what one looks like.",
    say: [
      "A service writes a message. Something like: “Order 981 was placed.” Plus an ID, and the time it happened.",
      "Then, instead of phoning the kitchen service directly, it hands that message to a messaging system and carries on with its day.",
      "The messaging system keeps it safe, even if the kitchen service is busy or offline right now.",
      "And when the kitchen service is ready, it picks the message up and gets cooking.",
    ],
    wrap: "So, a message is a note from one part of the app to another. Keep messages small, and give each one a unique ID.",
  },
  "Message Queue": {
    hook: "A thousand people upload photos at the same moment. Your app can't resize them all at once. So what does it do? It puts them in a queue.",
    say: [
      "Each upload creates a message, “resize this photo,” and it joins the end of the queue.",
      "The queue just holds them. Patiently. However many there are.",
      "Workers take messages from the front, one at a time each. Resize, done, next.",
      "Each finished message is removed. And if the queue's getting long, you just add more workers.",
    ],
    wrap: "So, a queue lets work wait safely until someone can do it. Your app stays quick, and busy moments don't break anything.",
  },
  "Publish/Subscribe (Pub/Sub)": {
    hook: "A new user signs up. The email team wants to know. The analytics team wants to know. Sales wants to know. Do you tell each one separately? No. You publish it once.",
    say: [
      "First, each service subscribes to the topics it cares about. Email, analytics and sales all subscribe to “user signed up.”",
      "Then, when someone signs up, the sign-up service publishes one message to that topic. Just one.",
      "And every subscriber gets its own copy. Email sends the welcome, analytics counts it, sales adds a lead.",
      "Next month, another team wants to know too? They just subscribe. The sign-up service doesn't change at all.",
    ],
    wrap: "So, pub/sub means publish once, everyone who's interested gets a copy. It keeps services independent of each other.",
  },
  "Message Broker": {
    hook: "Queues and topics don't run themselves. Something has to hold the messages and deliver them. That something is a message broker.",
    say: [
      "Services connect to the broker and hand over their messages.",
      "The broker stores them safely. Usually on disk, and often on more than one server, so nothing's lost if one fails.",
      "Then it works out where each message should go, based on rules you set. This one goes to billing, that one to shipping.",
      "And it keeps track. If a service doesn't confirm it got a message, the broker sends it again.",
    ],
    wrap: "So, the broker is the post office for your messages. It means services don't have to be online at the same time to talk.",
  },
  "Event Streaming": {
    hook: "A normal queue deletes a message once it's handled. But what if you wanted to keep everything, and let lots of systems read it whenever they like? That's event streaming.",
    say: [
      "Every time something happens, an event gets added to the end of a log. In order. Like a diary that only ever grows.",
      "And unlike a queue, nothing is deleted when it's read. Events stay for days, weeks, however long you choose.",
      "Each reader keeps its own bookmark. The fraud check might be right up to date, while the monthly statement reads once a day.",
      "And because the history's still there, a new service can start from the beginning and catch up on everything.",
    ],
    wrap: "So, event streaming is a shared log of everything that happened. Kafka is the famous one. Powerful, but more to run than a simple queue.",
  },
  "Partitions & Consumer Groups": {
    hook: "One reader can only go so fast. So how do you get a team of readers working on the same stream, without making a mess of the order? With partitions.",
    say: [
      "The topic gets split into a number of parts. Say, twelve. Each part keeps its messages in order.",
      "Each message is put in a part based on its key. So everything for customer 42 always goes to the same part.",
      "Then a team of readers shares the parts out. Twelve parts, twelve readers, one each.",
      "Want to go faster? Add more readers. But only up to twelve, because each part can only have one reader in a team.",
    ],
    wrap: "So, partitions let a team share the work while keeping order where it matters. Pick the number of parts with growth in mind.",
  },
  "Fan-Out": {
    hook: "Someone uploads a video. Now it needs a thumbnail, subtitles and a safety check. One event, three jobs. That's fan-out.",
    say: [
      "The upload service publishes one event. “Video uploaded.” That's all it does.",
      "The messaging system makes copies and drops one into each job's own queue. Thumbnails, subtitles, safety check.",
      "Each job works through its own queue, at its own speed.",
      "And if the subtitles job breaks for an hour? The thumbnails still get made. Nobody's waiting on anybody.",
    ],
    wrap: "So, fan-out turns one event into several independent jobs. Give each job its own queue, so they can't trip each other up.",
  },
  "Delivery Guarantees": {
    hook: "Here's something that surprises people. Most messaging systems can, and will, deliver the same message twice. Let's see why, and what to do about it.",
    say: [
      "Option one: send it once and forget about it. Fast, but if it gets lost, it's gone. Fine for things like stats.",
      "Option two: keep sending until someone says “got it.” Nothing gets lost. But if the “got it” gets lost, the message is sent again, so you get duplicates.",
      "Option three: exactly once. Sounds perfect, but it's hard to do, needs special support, and costs speed.",
      "So most teams go with option two, and make sure handling a message twice does no harm.",
    ],
    wrap: "So, expect duplicates. Design your code so a repeated message causes no damage, and you can stop worrying about it.",
  },
  "Idempotent Consumers": {
    hook: "We know messages can arrive twice. So how do you stop a customer being charged twice? You make your code idempotent. Fancy word, simple idea.",
    say: [
      "Every message gets a unique ID. Like a receipt number.",
      "Before doing anything, your code checks: have I already handled this ID?",
      "If yes, it skips it. Done already. If not, it does the work and writes down the ID.",
      "Even better, make the action itself safe. “Set the status to paid” can run ten times and nothing changes. “Add ten pounds” can't.",
    ],
    wrap: "So, idempotent means safe to repeat. Make every message handler work this way, and duplicates stop being scary.",
  },
  "Message Ordering": {
    hook: "A bank account gets two messages: deposit £100, then withdraw £80. Handle them the wrong way round, and the withdrawal bounces. Order matters.",
    say: [
      "So you give related messages the same key. Here, the account number.",
      "All messages with that key are sent to the same place. Same partition, same group.",
      "And one reader handles that place, one message at a time, in order. Deposit first, then the withdrawal.",
      "But different accounts don't need to wait for each other. They're handled in parallel, so it's still fast.",
    ],
    wrap: "So, keep order only where it matters, using a key. Demanding one big order for everything would make the whole system slow.",
  },
  "Acknowledgements & Retries": {
    hook: "A worker picks up a job and then crashes halfway through. Is that job lost forever? Not if you use acknowledgements properly.",
    say: [
      "A worker takes a message. While it's working on it, the message is hidden, so nobody else picks it up.",
      "When the work's finished, and only then, the worker says “done.”",
      "That's the signal to remove the message for good.",
      "But if the worker crashes, “done” never arrives. So after a while, the message reappears, and another worker tries it.",
    ],
    wrap: "So, only say “done” after the work's really done. And when you retry, wait a bit longer each time, so you don't overwhelm anything.",
  },
  "Dead-Letter Queue (DLQ)": {
    hook: "Some messages will never work, however many times you try. Broken data, a bug, whatever. You don't want them blocking everything. So you set them aside.",
    say: [
      "A message fails. Then fails again. And again. Something about it's broken.",
      "After, say, five tries, it's moved out of the way, into a special queue. The dead-letter queue.",
      "Now everything behind it flows normally again.",
      "And a person looks at the set-aside messages, works out what went wrong, fixes it, and sends them back in.",
    ],
    wrap: "So, a dead-letter queue catches messages that keep failing. Set up an alert on it. One nobody watches is just a place where orders go to be forgotten.",
  },
  "Consumer Lag & Backpressure": {
    hook: "Messages are coming in faster than your workers can handle them. At first, nobody notices. Then orders are forty minutes late. Let's catch that early.",
    say: [
      "First, measure the gap. How many messages are waiting? And how old is the oldest one? That age is really telling.",
      "If that gap keeps growing, your workers simply can't keep up. It won't fix itself.",
      "So you add more workers, or make them quicker. Or, if you can't, you slow down whatever's sending all those messages. That's backpressure.",
      "And set an alert on it. You want to hear about the backlog long before customers start asking where their order is.",
    ],
    wrap: "So, watch how far behind your workers are, especially the oldest message's age. Growing lag is a problem you can see coming.",
  },
  "Transactional Outbox": {
    hook: "Your app saves an order, then sends a message to the warehouse. But what if it crashes right between those two steps? The order exists, and the warehouse never hears about it.",
    say: [
      "The trick is to do both in one step. Save the order, and in the same database step, save a little note: “Tell the warehouse about order 981.”",
      "Databases are good at this. Both get saved, or neither does. There's no in-between.",
      "Then a separate helper keeps checking for new notes, and sends the actual messages.",
      "Once a message is sent, its note is marked as done. Even if the app crashes, the note's still there, waiting to be sent.",
    ],
    wrap: "So, the outbox makes saving and sending one reliable step. Use it whenever a lost message would mean a lost order.",
  },
  "Event-Driven Architecture": {
    hook: "Most apps start with parts calling each other directly. Do this, then do that. Event-driven apps work differently: they announce what happened, and let others react.",
    say: [
      "The order service takes your order and then simply announces: “Order placed.” That's its whole job.",
      "It doesn't call billing, or shipping, or email. It doesn't even know they exist.",
      "But they're listening. Billing charges your card, shipping starts packing, email sends your confirmation. All on their own.",
      "And here's the best bit. Want loyalty points? Build a new service that listens for “order placed”. You don't touch anything else.",
    ],
    wrap: "So, event-driven means announce, and let others react. It makes big systems easier to grow, but harder to follow, so good tracing really helps.",
  },
  "ML Lifecycle": {
    hook: "A lot of people think machine learning is about the model. Train it, done. But in real life, training is a small part of the job. Let me show you the whole picture.",
    say: [
      "It starts with data. Collecting it, cleaning it up, labelling it. And keeping some aside to test with later. This is honestly most of the work.",
      "Then you train a model, and test it on that data you kept aside. And you compare it with the model you've already got. Is the new one actually better?",
      "If it is, you put it to work. Inside an app, answering questions live. Or in a job that runs every night.",
      "And then you keep watching it. Because the world changes, and the model slowly gets worse. When it does, you go round again with fresh data.",
    ],
    wrap: "So, a model is never really finished. It's a loop, not a line. Plan for the watching and retraining from day one.",
  },
  "Data Versioning": {
    hook: "A model is made from two things: code and data. Everyone keeps versions of their code. But the data? It often just gets overwritten. And that causes real trouble.",
    say: [
      "Data files are big. Too big for Git. So they live in cloud storage.",
      "But you put a small label for each version in Git. Something like, “training data, version 12.” Tiny, but it points to exactly the right files.",
      "Then every time you train, you write down which version you used. “Model 7 was trained on data version 12.”",
      "So months later, when someone asks why the model did something odd, you can rebuild it exactly. Same code, same data.",
    ],
    wrap: "So, version your data like your code. Without it, you can't explain or recreate an old model. Tools like DVC make it easy.",
  },
  "Feature Store": {
    hook: "Here's a sneaky problem. Your model works great in testing, then does badly with real users. Often, it's because the inputs were calculated differently. A feature store fixes that.",
    say: [
      "First, you define each input, each feature, once. Like, “how many orders this customer made in the last seven days.” One definition, written down.",
      "A pipeline works out those values for all your history, and stores them. That's what training uses.",
      "It also keeps the latest values somewhere really fast, so the live app can grab them in milliseconds.",
      "So training and the live app use exactly the same definition. No more surprises when the model goes live.",
    ],
    wrap: "So, a feature store means one definition for each input, used everywhere. It's worth it once you have several models sharing data.",
  },
  "Experiment Tracking": {
    hook: "When you're training models, you try lots of things. Different settings, different data. After a week, can you remember which one was best? Probably not. That's why you track them.",
    say: [
      "Each time you train, the script starts a new run and writes down the settings. How fast it learns, how long it trains, which data.",
      "While it's training, it keeps writing down the scores. How accurate is it? Is it getting better?",
      "At the end, it saves the actual model, plus any charts, right there with the run.",
      "Then you can line runs up side by side, spot the winner, and know exactly how it was made.",
    ],
    wrap: "So, track every run, automatically. Tools like MLflow do it with a couple of lines, and you'll never lose a good result again.",
  },
  "Training Pipeline": {
    hook: "Training a model by hand, in a notebook, works once. But doing it every week, the same way, without mistakes? That needs a pipeline.",
    say: [
      "You break the work into steps. Check the data looks right. Prepare it. Train. Test. Each one on its own.",
      "The pipeline runs them in order, and hands each step's result to the next one.",
      "And it starts by itself. Every Sunday night, or when new data lands, or when someone changes the code.",
      "At the end, if the new model passes the test, it's saved, ready to go. If not, it stops, and nothing bad reaches users.",
    ],
    wrap: "So, a pipeline makes training repeatable and safe. And never skip the data check at the start: bad data in means a bad model out.",
  },
  "Model Registry": {
    hook: "Which model is running in production right now? Where did it come from? If you can't answer that in ten seconds, you need a model registry.",
    say: [
      "Every time the pipeline makes a new model, it's added to the registry. With its scores, and a note of which data and code made it.",
      "Then it gets approved for testing. Either by a person, or by automatic checks.",
      "Once it passes, it's promoted to live. And the old version? Still there, kept safe.",
      "So if the new one misbehaves, you just promote the old one again. Back to normal in minutes.",
    ],
    wrap: "So, the registry is the one source of truth for your models. Only ever deploy from it, never from someone's laptop.",
  },
  "Model Serving": {
    hook: "You've trained a great model. Now what? It's sitting in a file. To be useful, it has to be served: ready to answer questions from real apps.",
    say: [
      "First, the model gets packaged up with everything it needs to run, into one neat container.",
      "If apps need answers instantly, like checking a card payment, it sits behind a web address. Apps send a question, it sends a prediction back. And it scales up when it's busy.",
      "If answers can wait, like scoring every customer for tomorrow's emails, a job runs through the whole list in one go. That's cheaper.",
      "Either way, you log every question and every answer. That's how you'll spot problems later.",
    ],
    wrap: "So, serving is how a model gets to work. Instant answers when someone's waiting, batches when they're not.",
  },
  "Continuous Training (CT)": {
    hook: "You know CI/CD: test the code, ship the code. With machine learning, there's one more letter. CT: continuous training. Because the model needs updating too, not just the code.",
    say: [
      "It starts like normal CI. Every change is tested. The code, the data checks, even a quick mini training run to make sure nothing's broken.",
      "Then the training pipeline itself gets deployed, so it's ready to run on its own.",
      "And it retrains by itself. Every week, say, or whenever monitoring notices the data has changed.",
      "But here's the safety catch: a new model only goes live if it beats the current one. Otherwise, nothing changes.",
    ],
    wrap: "So, continuous training keeps your model fresh, automatically. For important models, add a human approval before it goes live.",
  },
  "Safe Model Rollout": {
    hook: "A new model looked great in testing. But real users are unpredictable. So you don't switch everyone over at once. You roll it out carefully.",
    say: [
      "Step one: shadow mode. The new model sees real requests and makes its predictions, but nobody sees them. You just compare them with the current model's answers.",
      "Step two: a canary. A small slice of real users, say five percent, actually get the new model. You watch closely.",
      "Step three: a proper test. Split users into two groups and compare what really matters. Do people click more? Buy more?",
      "If the new model wins, everyone gets it. If things get worse at any point, you switch back instantly.",
    ],
    wrap: "So, roll out new models step by step. Test scores are a good sign, but real users are the real test.",
  },
  "Model Monitoring & Drift": {
    hook: "Here's the tricky thing about models. They don't crash when they go wrong. They just quietly get worse. So you need to watch them in a different way.",
    say: [
      "First, log everything. What went into the model, what it predicted, and later on, what actually happened.",
      "Then compare today's inputs with what it was trained on. If customers suddenly look very different, the model's in unfamiliar territory. That's called drift.",
      "And as real outcomes arrive, check: was it right? Is its accuracy slipping week by week?",
      "When either one moves too far, raise an alert and start retraining. Before the bad predictions pile up.",
    ],
    wrap: "So, a model can be fast, healthy-looking and wrong. Watch its inputs and its accuracy, not just whether it's up.",
  },
  "GPUs on Kubernetes": {
    hook: "GPUs are the chips that make machine learning fast. They're also incredibly expensive. So you want every team sharing them well, and none of them sitting idle.",
    say: [
      "First, a tool from NVIDIA sets up each server, so Kubernetes knows it has GPUs and how many.",
      "Then a job says, “I need one GPU, please.” And Kubernetes finds a server with a free one and runs it there.",
      "When lots of teams want GPUs at once, a queue lines the jobs up fairly. No team hogs everything.",
      "And the clever bit for your budget: when jobs are waiting, more GPU servers are added. When they're idle, they're switched off.",
    ],
    wrap: "So, Kubernetes lets teams share expensive GPUs fairly. The biggest saving is simple: never leave them running when nobody's using them.",
  },
  "LLMOps": {
    hook: "Building a chatbot demo takes an afternoon. Running one that thousands of real customers rely on is a whole different job. That job is LLMOps.",
    say: [
      "First, treat your prompts like code. Keep every version, and have someone review changes. A small wording change can change a lot.",
      "Then build a set of test questions. Real ones, with good answers. And run them every time anything changes, so you catch it if answers get worse.",
      "Add safety checks around the model. Block harmful questions, check the answers, and hide private details like card numbers.",
      "And once it's live, keep watching. Are answers good? Is it fast enough? And how much is each conversation costing you?",
    ],
    wrap: "So, LLMOps is about testing, safety and cost, more than training. Never change a live prompt without running your tests first.",
  },
  "What is AIOps": {
    hook: "Imagine getting three thousand alerts a day. You can't read them all. Nobody can. This is exactly the problem AIOps was made to solve.",
    say: [
      "First, it brings everything together. Numbers from your servers, logs, traces, and a record of every change. All in one place.",
      "Then it learns what normal looks like. Busy mornings, quiet nights. And it flags anything that doesn't fit.",
      "When something breaks, dozens of alerts fire at once. It groups them into one problem, and says, “It probably started here.”",
      "And then it acts. It tells the right team, with all the context, or for simple, known problems, it fixes them itself.",
    ],
    wrap: "So, AIOps helps people cope with too much information. But it can only learn from good data, so get your monitoring right first.",
  },
  "Anomaly Detection": {
    hook: "Is 500 visitors a second normal? At lunchtime on a Monday, maybe. At four in the morning? Definitely not. Anomaly detection knows the difference.",
    say: [
      "It starts by studying the past. Weeks of history for one number, say, how many people are visiting.",
      "And it picks up the rhythm. Busy at lunch, quiet at night, a big spike at the end of every month.",
      "From that, it draws a band of what's normal for every single moment. Wide when things vary, narrow when they don't.",
      "Then it watches. If the real number slips outside that band, and stays out, it tells you something's not right.",
    ],
    wrap: "So, anomaly detection learns your normal and flags the unusual. Start with the numbers your users actually feel, like errors and speed.",
  },
  "Dynamic Thresholds": {
    hook: "You set an alert: “Tell me if the processor goes over 80 percent.” Then it goes off every single lunchtime. Annoying. And at night, it misses real problems. There's a better way.",
    say: [
      "The trouble with a fixed limit is that busy and quiet times are completely different. One number can't fit both.",
      "So a dynamic limit is worked out from your history. Monday at 9 gets one limit. Sunday at 3am gets another.",
      "Now the alert isn't “too high.” It's “much higher than usual for right now.”",
      "And you can tune each one. Very sensitive for the important stuff, a bit more relaxed for the rest.",
    ],
    wrap: "So, dynamic limits follow your daily rhythm. Keep fixed limits for hard edges though, like a disk that's nearly full.",
  },
  "Alert Correlation & Noise Reduction": {
    hook: "One database has a problem. And suddenly, two hundred alerts go off. Every service that uses it is shouting. Which one do you look at first?",
    say: [
      "It starts with one real problem. The database slows down. And everything that depends on it starts failing, and alerting.",
      "First, the duplicates go. The same alert repeating every minute only needs to be said once.",
      "Then alerts that happened at the same time, on services that are connected, are grouped together. They're clearly all part of one story.",
      "So instead of two hundred pings, the person on call gets one incident. “Database slow. These fifteen services affected.”",
    ],
    wrap: "So, grouping alerts turns noise into one clear problem. Your team stops ignoring alerts, because every alert means something again.",
  },
  "Root Cause Analysis": {
    hook: "When something breaks, lots of things look broken. But usually, only one thing actually caused it. Finding that one thing, fast, is root cause analysis.",
    say: [
      "First, you need a map. Which services talk to which. Then you can follow the problem along those lines.",
      "Next, look at the timeline. What went wrong first? The first domino is usually the cause.",
      "Then ask the most useful question there is: what changed just before? An update, a setting, a sudden rush of traffic.",
      "Put it all together, and you get a short list of suspects, each with its evidence. And a person checks them.",
    ],
    wrap: "So, root cause analysis finds the first domino. Treat the tool's answer as a strong lead, and confirm it before you act.",
  },
  "Change Intelligence": {
    hook: "Here's something every experienced engineer knows. When things suddenly break, the first question is always: what changed?",
    say: [
      "So you make sure every change leaves a note. Every release, every settings change, every new feature switched on.",
      "And those notes appear right on your charts, as little markers. So you can literally see a change next to a spike.",
      "When something goes wrong, the recent changes to the affected services are highlighted. Right there, at the top.",
      "And often, the fix is simply undoing that change. One click, and you're back to normal while you work out why.",
    ],
    wrap: "So, record every change and show it next to your charts. It's one of the fastest ways to fix things there is.",
  },
  "Log Pattern Analysis": {
    hook: "Your app writes millions of log lines a day. Nobody can read that. But you don't need to read every line. You need to see the patterns.",
    say: [
      "First, the bits that change are hidden. User IDs, order numbers, times. So “order 123 failed” and “order 456 failed” look the same.",
      "Then lines that look the same are grouped. Millions of lines become a few dozen patterns.",
      "Each pattern gets counted, minute by minute.",
      "And the interesting part jumps out. A pattern that's never been seen before, or one that suddenly appears thousands of times, right after a release.",
    ],
    wrap: "So, log patterns turn a flood into a short list. Write clear, consistent log messages, and the patterns get even clearer.",
  },
  "Predictive Analytics": {
    hook: "What if you could get the alert before the problem? Not when the disk is full, but four days before it fills up. That's predictive analytics.",
    say: [
      "You start with history. Weeks or months of it. How full the disk is, how busy the servers are, what the bill looks like.",
      "Then you find the trend. Going up by this much a day, plus the usual weekly ups and downs.",
      "Carry that forward, and you get a forecast. “At this rate, the disk is full on Thursday.”",
      "So you fix it on Tuesday afternoon, calmly, with a coffee. Instead of being woken up on Thursday night.",
    ],
    wrap: "So, forecasting turns emergencies into planned jobs. Use enough history, so normal weekly ups and downs don't fool it.",
  },
  "Automated Remediation": {
    hook: "Some problems happen all the time, and the fix is always the same. Restart this, clear that. So why wake someone up at three in the morning to do it?",
    say: [
      "First, pick the right problem. Common, low-risk, and with a fix everyone already knows works.",
      "Turn that fix into a proper script. Tested, reviewed, and kept with your code.",
      "Then hook it up to the alert. When that alert fires, the script runs. But with limits: say, at most three times an hour.",
      "And it always writes down what it did. If the fix doesn't work, it stops and calls a real person.",
    ],
    wrap: "So, let the system fix the boring, known problems. But always open a ticket, so someone fixes the real cause too.",
  },
  "AI Ops Assistants": {
    hook: "It's late, something's slow, and you're not sure where to start. What if you could just ask, in plain English, and get a head start? That's what these assistants do.",
    say: [
      "You type a question, just like you'd ask a colleague. “Why is checkout slow right now?”",
      "The assistant goes off and checks things for you. The charts, the logs, the traces, and what's been changed recently.",
      "It also looks through your runbooks and old incidents. “This looks a lot like what happened in March.”",
      "Then it gives you a short summary and suggests what to do next. But you decide. It doesn't change anything without a person saying yes.",
    ],
    wrap: "So, these assistants are great for a fast start. Check the sources they show you, and keep a person in charge of every change.",
  },
};

export const topicScripts: Record<string, TopicScript> = Object.assign({}, coreEntries, ...lessonPacks.map((p) => p.scripts));
