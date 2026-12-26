import { lessonPacks } from './lessons';

export interface TopicItem {
  name: string;
  /** What it is, in plain language. */
  desc: string;
  /** An everyday comparison. */
  analogy: string;
  /** Where you'll actually run into it. */
  example: string;
  /** What happens, step by step. */
  steps: string[];
}

/**
 * A simple diagram drawn from data, for categories without a hand-drawn one
 * in TopicDiagram.astro. flow: boxes left to right with arrows (loop adds a
 * dashed arrow back to the start). layers: stacked rows, top to bottom.
 */
export interface CategoryDiagram {
  layout: 'flow' | 'layers';
  nodes: { title: string; sub?: string; hl?: boolean }[];
  caption?: string;
  loop?: boolean;
}

export interface TopicCategory {
  slug: string;
  label: string;
  /** A short, beginner-friendly introduction to the category. */
  intro: string;
  diagram?: CategoryDiagram;
  items: TopicItem[];
}

const coreCategories: TopicCategory[] = [
  {
    slug: "protocols",
    label: "Protocols",
    intro:
      "A protocol is just an agreed way for two computers to talk, like two people agreeing to speak the same language. Most of the time several work together: one carries the conversation, one makes sure it arrives, and one keeps it private.",
    items: [
      {
        name: "HTTP / HTTPS",
        desc: "It's how your browser asks a website for a page, and how the website answers. HTTPS is the same thing with a lock on it, so nobody in between can read it.",
        analogy: "HTTP is a postcard anyone can read on the way. HTTPS is the same note in a sealed envelope.",
        example: "Every website you open and almost every app on your phone uses it, all day long.",
        steps: [
          "Your browser connects to the website's server. With HTTPS, it locks the connection first.",
          "It asks for what it wants, like the home page, and adds a few details such as your login cookie.",
          "The server answers with a short status, like 200 for “here you go” or 404 for “not found”, plus the page itself.",
          "Your browser shows the page, then asks for the pictures, styles and scripts the same way.",
        ],
      },
      {
        name: "TCP",
        desc: "TCP makes sure your data arrives complete and in the right order. If a piece goes missing, it quietly sends it again.",
        analogy: "Like a parcel service that gets a signature for every box, and resends any box that doesn't arrive.",
        example: "Web pages, file downloads, emails and database connections all use TCP.",
        steps: [
          "The two computers shake hands first: “Can we talk?” “Yes, can you hear me?” “Yes.” Now they're connected.",
          "Your data is cut into small numbered pieces and sent off.",
          "The other side says which pieces arrived. Anything that didn't is sent again.",
          "The pieces are put back in order, so the app gets the data exactly as it was sent.",
        ],
      },
      {
        name: "UDP",
        desc: "UDP sends data as fast as it can and doesn't check it arrived. You use it when being quick matters more than being perfect.",
        analogy: "Like shouting across a room. It's instant, but if someone missed a word, you just keep going.",
        example: "Video calls, online games, live streams and looking up website addresses.",
        steps: [
          "The app hands a message to UDP with the address it should go to.",
          "UDP sends it straight away, without any handshake first.",
          "It either arrives or it doesn't. Nobody resends anything.",
          "The app deals with any gaps. On a video call, that just means skipping a frame.",
        ],
      },
      {
        name: "WebSocket",
        desc: "A connection that stays open, so a website can send you updates the moment something happens, without you asking again.",
        analogy: "A phone call that stays on, instead of sending a new letter every time you have a question.",
        example: "Chat apps, live sports scores, trading screens and multiplayer games.",
        steps: [
          "Your browser sends a normal web request, asking to switch to a WebSocket.",
          "The server agrees and switches over.",
          "That same connection now stays open, both ways.",
          "Either side can send a message whenever it likes, until one of them hangs up.",
        ],
      },
      {
        name: "gRPC",
        desc: "A fast way for programs to call each other over the network, using small, compact messages. It's mostly used inside companies, between their own services.",
        analogy: "Calling a colleague's direct line instead of writing them a formal letter.",
        example: "The different parts of a big app, like payments and maps, talking to each other.",
        steps: [
          "You write down what each call looks like in one shared file.",
          "Tools turn that file into ready-made code, in whatever language you use.",
          "Your program calls the other service as if it were a normal function, and gRPC sends it as a small, fast message.",
          "The other service does the work and sends the answer back the same way.",
        ],
      },
      {
        name: "DNS",
        desc: "DNS turns a name you can remember, like google.com, into the number computers actually use to find each other.",
        analogy: "Your phone's contacts list. You tap “Mum”, and it finds the number for you.",
        example: "It happens every time you type a web address or an app connects to anything.",
        steps: [
          "You type a website's name. Your computer first checks if it already knows the number.",
          "If not, it asks a helper called a resolver, usually run by your internet provider.",
          "The resolver asks around, step by step, until it finds the server that knows the answer.",
          "It gets the number back, and everyone along the way remembers it for a while.",
        ],
      },
      {
        name: "SSH",
        desc: "SSH lets you safely log in to a computer somewhere else and type commands on it, as if you were sitting in front of it.",
        analogy: "A private, locked phone line to a computer on the other side of the world.",
        example: "Engineers use it every day to manage servers in the cloud.",
        steps: [
          "Your computer connects to the server.",
          "The server proves it's the real one. The very first time, you're asked whether to trust it.",
          "Both sides agree on a secret key, so the whole session is private.",
          "You log in, ideally with an SSH key rather than a password, and start typing commands.",
        ],
      },
      {
        name: "FTP / SFTP",
        desc: "Ways to send files from one computer to another. SFTP is the safe one. Plain FTP sends everything in the open.",
        analogy: "FTP is posting files in a clear plastic bag. SFTP is posting them in a locked box.",
        example: "Companies sending each other files on a schedule, like a bank sending a shop its daily payments.",
        steps: [
          "Your computer connects to the file server.",
          "You log in with a username and password, or a key if it's SFTP.",
          "You look around the folders and upload or download files.",
          "With SFTP, all of it is private, your password too. With FTP, none of it is.",
        ],
      },
      {
        name: "SMTP",
        desc: "SMTP is how email gets sent from one mail server to another until it reaches the right inbox.",
        analogy: "The postal service between post offices. Your local office hands the letter to theirs.",
        example: "Order confirmations, password resets and every email you've ever sent.",
        steps: [
          "Your email app hands the message to your mail server.",
          "Your server looks up which server handles mail for the other person's address.",
          "It delivers the message to that server.",
          "The other person reads it later, using their own email app.",
        ],
      },
      {
        name: "MQTT",
        desc: "A very lightweight way for small devices, like sensors, to send short messages, even on a weak or patchy connection.",
        analogy: "A notice board. Devices pin up messages, and anyone interested in that board gets a copy.",
        example: "Smart home sensors, electricity meters and connected cars.",
        steps: [
          "Every device connects to one central hub, called a broker.",
          "A device posts a message under a topic, like home/kitchen/temperature.",
          "The broker sends it to everyone who's signed up for that topic.",
          "The devices never talk to each other directly, so they can come and go as they like.",
        ],
      },
      {
        name: "QUIC / HTTP/3",
        desc: "A newer, faster way of loading websites. It's especially good on phones, where your connection keeps changing.",
        analogy: "Like a delivery driver who can switch roads mid-journey without going back to the depot.",
        example: "Most big websites already use it, and modern browsers switch to it by themselves.",
        steps: [
          "Your phone and the server set up the connection and the lock together, in one quick round trip.",
          "Data travels using a fast method, with QUIC making sure nothing gets lost.",
          "Lots of files travel side by side, so one lost piece only slows down its own file.",
          "If you switch from Wi-Fi to mobile data, the connection simply carries on.",
        ],
      },
      {
        name: "TLS / SSL",
        desc: "TLS is the lock that keeps your data private while it travels. It's the padlock you see in your browser's address bar.",
        analogy: "A sealed envelope, plus a check that you're handing it to the right person.",
        example: "Every HTTPS website, banking app and secure connection between servers.",
        steps: [
          "Your browser says hello and lists the kinds of locks it understands.",
          "The server picks one and shows its ID, called a certificate.",
          "Your browser checks the ID is real and belongs to that website.",
          "They agree on a secret key, and from then on everything is scrambled for anyone else.",
        ],
      },
    ],
  },
  {
    slug: "auth-models",
    label: "Authentication Models",
    intro:
      "Every app needs to answer one question: who are you? There are lots of ways to answer it, from a simple password to a code on your phone. Here you'll see the main ones, how they work, and when each makes sense.",
    items: [
      {
        name: "Basic Auth",
        desc: "The simplest login there is: your username and password go along with every single request.",
        analogy: "Showing your ID card at the door every time you walk into the same room.",
        example: "Quick protection for a test website, or a simple script calling an internal tool.",
        steps: [
          "Your app puts the username and password together, like “user:password”.",
          "It disguises that text a little and adds it to the request.",
          "The server undoes the disguise and checks the details, on every request.",
        ],
      },
      {
        name: "API Key",
        desc: "A secret code your app sends to prove which app is calling. It's how services know who's using them, and who to bill.",
        analogy: "A membership card. It says which member you are, not which person is holding it.",
        example: "A weather app getting forecasts from a weather service, or a shop using a maps service.",
        steps: [
          "You create a key in the service's dashboard.",
          "Your app sends that key with every request.",
          "The service looks up the key, sees which app it belongs to, and applies its limits.",
          "If the key ever gets out, you cancel it and make a new one.",
        ],
      },
      {
        name: "Bearer Token / JWT",
        desc: "A digital pass you get after logging in. Your app shows it with every request, so you don't have to log in again each time.",
        analogy: "A wristband at a festival. Show it at any gate and you're let in, until it expires.",
        example: "Mobile apps and modern websites, especially ones made of many small services.",
        steps: [
          "You log in with your username and password.",
          "The server gives you a pass with your user ID and an expiry time, and signs it so it can't be faked.",
          "Your app shows the pass with every request.",
          "The server checks the signature and the expiry. If both are fine, it trusts the pass.",
        ],
      },
      {
        name: "OAuth 2.0",
        desc: "A way to let one app use your account on another site, without ever giving it your password. You decide exactly what it can access.",
        analogy: "Giving a valet a car key that only drives the car. It can't open the boot or the glovebox.",
        example: "“Allow this app to see your Google Photos” or “Connect your calendar”.",
        steps: [
          "The app sends you over to the other site, like Google, to log in.",
          "That site asks you: do you want to give this app this access?",
          "If you say yes, the app gets a short code and swaps it for an access pass.",
          "The app uses that pass to get your stuff, but only what you agreed to.",
        ],
      },
      {
        name: "OpenID Connect",
        desc: "The thing behind “Sign in with Google”. Another company confirms who you are, so you don't need a new password.",
        analogy: "A friend vouching for you at the door: “It's fine, she's with me.”",
        example: "“Sign in with Google”, “Sign in with Microsoft” or one login for all of a company's apps.",
        steps: [
          "It works just like OAuth, but the app also asks to know who you are.",
          "Along with the access pass, the app also gets an ID card.",
          "That ID card is signed and says who you are: your ID, name and email.",
          "The app checks the signature and logs you in.",
        ],
      },
      {
        name: "SAML",
        desc: "An older way for workplaces to let staff log in once and then use all their work apps without logging in again.",
        analogy: "A staff badge. Swipe it at reception once, and every door in the building opens for you.",
        example: "Big companies logging staff into tools like Salesforce, Workday or Slack.",
        steps: [
          "You open a work app.",
          "It sends you to your company's login page.",
          "You log in there, and it sends back a signed message saying who you are.",
          "The app checks the message and lets you in. Other apps do the same, without asking again.",
        ],
      },
      {
        name: "Session-based (Cookies)",
        desc: "The website remembers you're logged in by giving your browser a small ticket, called a cookie, which it shows on every visit.",
        analogy: "A coat-check ticket. The ticket is just a number. Your coat stays safely behind the counter.",
        example: "Most classic websites, like online shops, forums and banking sites.",
        steps: [
          "You log in with your username and password.",
          "The website remembers you on its side, and gives your browser a ticket with a random number.",
          "Your browser shows that ticket automatically, every time.",
          "The website looks up the number to see who you are. Logging out throws the ticket away.",
        ],
      },
      {
        name: "Mutual TLS (mTLS)",
        desc: "Normally only the website proves who it is. With mTLS, both sides have to prove who they are before they'll talk.",
        analogy: "Two spies meeting. Both have to show the secret sign, not just one of them.",
        example: "Company systems talking to each other, and banks connecting to partners.",
        steps: [
          "The client connects, and the server shows its ID, just like normal.",
          "Then the server asks the client to show an ID too.",
          "Each side checks the other's ID is real.",
          "Only if both pass does the private connection open.",
        ],
      },
      {
        name: "HMAC Signature",
        desc: "A secret seal on a message. It proves who sent it, and that nobody changed it on the way.",
        analogy: "A wax seal only you and your friend know how to make. If it's broken or wrong, you know something's up.",
        example: "Payment companies like Stripe telling your shop “this payment went through”.",
        steps: [
          "The sender and receiver agree on a secret beforehand.",
          "The sender uses the message and the secret to make a seal, and sends both.",
          "The receiver makes the seal again, using its own copy of the secret.",
          "If the two seals match, the message is real and nobody changed it.",
        ],
      },
      {
        name: "Multi-Factor Authentication (MFA)",
        desc: "Logging in with two things: something you know, like your password, and something you have, like your phone.",
        analogy: "A bank card and a PIN. Lose one, and the other still keeps your money safe.",
        example: "Email, banking, cloud accounts, and anything at work.",
        steps: [
          "You type your username and password. That's something you know.",
          "The app asks for a second proof, like a code from your phone or a tap on a security key.",
          "Only after that are you logged in.",
          "So even if someone steals your password, it isn't enough on its own.",
        ],
      },
    ],
  },
  {
    slug: "http-methods",
    label: "HTTP Methods",
    intro:
      "When an app talks to a server, every request starts with a verb that says what it wants to do: read something, create something, change it or delete it. Pick the right one and your API is easy to understand.",
    items: [
      {
        name: "GET",
        desc: "GET means “show me”. It reads something without changing anything.",
        analogy: "Looking at a menu. You can read it as often as you like and nothing changes.",
        example: "Opening a page, loading your profile, searching a shop.",
        steps: [
          "Your app asks for user 123.",
          "The server looks up user 123.",
          "It sends the details back, or says “not found” if there's no such user.",
        ],
      },
      {
        name: "POST",
        desc: "POST means “here's something new”. It sends data to create something, like an order or a comment.",
        analogy: "Handing a form in at the counter. Each form you hand in creates a new request.",
        example: "Signing up, placing an order, posting a comment, uploading a photo.",
        steps: [
          "Your app sends the new order's details.",
          "The server checks them and creates the order.",
          "It replies “created”, usually with the new order's number.",
        ],
      },
      {
        name: "PUT",
        desc: "PUT means “replace this with my version”. It sends the complete thing, and the server swaps the old one for it.",
        analogy: "Swapping a whole page in a folder for a fresh copy, rather than correcting one line.",
        example: "Saving a full profile, or uploading a file to a known place.",
        steps: [
          "Your app sends the complete, updated user.",
          "The server replaces what it had with exactly that. Anything you left out is cleared.",
          "It replies “done”.",
        ],
      },
      {
        name: "PATCH",
        desc: "PATCH means “just change this bit”. It sends only the fields that are different.",
        analogy: "Correcting one word with a pen, instead of reprinting the whole page.",
        example: "Changing just your email address or profile picture.",
        steps: [
          "Your app sends only what changed, like a new email address.",
          "The server updates just that field.",
          "It replies “done”, sometimes with the updated record.",
        ],
      },
      {
        name: "DELETE",
        desc: "DELETE means “remove this”.",
        analogy: "Asking the library to take a book off the shelf.",
        example: "Deleting a photo, an account or an old comment.",
        steps: [
          "Your app asks to delete user 123.",
          "The server removes user 123.",
          "It replies “done”. Ask again and it says “not found”, but the result's the same: it's gone.",
        ],
      },
      {
        name: "HEAD",
        desc: "HEAD asks about something, like its size or when it last changed, without downloading it.",
        analogy: "Checking the label on a parcel without opening it.",
        example: "Download apps checking a file's size, or tools checking a page still exists.",
        steps: [
          "Your app asks about a file with HEAD.",
          "The server gets ready to answer just like a normal request, but only sends the label.",
          "Your app reads the size and the date, without downloading anything.",
        ],
      },
      {
        name: "OPTIONS",
        desc: "OPTIONS asks a server what it allows. Browsers send it for you, behind the scenes.",
        analogy: "Calling a restaurant to ask whether they take bookings before you turn up.",
        example: "A website on one address getting data from a server on another address.",
        steps: [
          "Your website wants to send a request to a different address.",
          "The browser first asks the server: “Is this allowed?”",
          "The server replies with what it allows.",
          "If your request fits, the browser sends it. If not, the browser blocks it.",
        ],
      },
      {
        name: "TRACE",
        desc: "TRACE makes the server send your request straight back to you, exactly as it arrived. It's for debugging and almost never used.",
        analogy: "Asking someone to read your letter back to you, to see if anyone changed it on the way.",
        example: "You'll mostly see it in security reports saying “turn this off”.",
        steps: [
          "Your app sends a TRACE request.",
          "The server sends it back exactly as it received it.",
          "Comparing the two shows what anything in between added or changed.",
        ],
      },
      {
        name: "CONNECT",
        desc: "CONNECT asks a middleman computer, called a proxy, to open a private tunnel to a website.",
        analogy: "Asking the receptionist to put you through to someone, then having a private call they can't listen to.",
        example: "Browsing secure websites through an office network's proxy.",
        steps: [
          "Your browser asks the proxy to connect it to the website.",
          "The proxy connects and says “tunnel's open”.",
          "Your browser and the website set up their lock through the tunnel.",
          "The proxy passes the locked data back and forth, without being able to read it.",
        ],
      },
    ],
  },
  {
    slug: "certificates",
    label: "Certificates",
    intro:
      "Certificates are how websites prove who they are, a bit like a passport for a server. Once you understand who issues them, how browsers check them and why they expire, a whole class of confusing errors starts to make sense.",
    items: [
      {
        name: "X.509 Certificate",
        desc: "A certificate is a website's digital ID card. It says who the site is, and someone trusted has signed it to vouch for that.",
        analogy: "A passport. It has your details on it, and the government's stamp proves it's genuine.",
        example: "Click the padlock next to any website address and you can see its certificate.",
        steps: [
          "The certificate lists who it belongs to, their public key, who issued it, and the dates it's valid.",
          "The issuer signs all of that, like a stamp of approval.",
          "Anyone can check that stamp. If even one detail was changed, the check fails.",
        ],
      },
      {
        name: "Certificate Authority (CA)",
        desc: "A Certificate Authority is a trusted organisation that checks who you are and then issues your website's certificate.",
        analogy: "The passport office. It checks your documents before it hands you a passport.",
        example: "Let's Encrypt, DigiCert and the big cloud providers all issue certificates.",
        steps: [
          "You send the CA a request for a certificate for your domain.",
          "The CA checks you really control that domain, for example by asking you to add a record or host a file.",
          "For some certificates, it checks your company is real too.",
          "Then it signs and sends you your certificate.",
        ],
      },
      {
        name: "Certificate Chain",
        desc: "Trust passes down a chain: a trusted root vouches for a middle certificate, which vouches for your website's certificate.",
        analogy: "A reference letter, signed by your manager, whose own reference was signed by the company director.",
        example: "Every HTTPS website sends a short chain of certificates to your browser.",
        steps: [
          "Your server sends its own certificate plus the middle one.",
          "The browser checks your certificate was signed by the middle one.",
          "It checks the middle one was signed by a root.",
          "If it trusts that root, it trusts the whole chain.",
        ],
      },
      {
        name: "Root Certificate",
        desc: "Root certificates sit at the very top of the chain. They come pre-installed on your devices, and everything else is trusted because of them.",
        analogy: "The master key for a whole building, kept in a safe and almost never taken out.",
        example: "Your phone and laptop came with about 150 of these already installed.",
        steps: [
          "A root CA makes its keys and signs its own certificate.",
          "After strict checks, phone, computer and browser makers add it to their trusted list.",
          "Its private key is locked away offline, and only used to sign middle certificates.",
        ],
      },
      {
        name: "Intermediate Certificate",
        desc: "The middle link in the chain. It does the day-to-day signing, so the precious root can stay locked away.",
        analogy: "A branch manager who signs things every day, so the head of the company doesn't have to.",
        example: "Nearly every website certificate is signed by an intermediate, not directly by a root.",
        steps: [
          "The root signs the intermediate's certificate.",
          "The intermediate signs certificates for websites.",
          "Websites send the intermediate along with their own certificate.",
          "If an intermediate is ever misused, only it is cancelled. The root stays safe.",
        ],
      },
      {
        name: "CSR (Certificate Signing Request)",
        desc: "A CSR is the form you send to get a certificate. It has your public key and your details, but never your secret key.",
        analogy: "A passport application. You send your details and photo, but keep your house keys.",
        example: "Getting a certificate by hand from a CA for a company website.",
        steps: [
          "You create a pair of keys. The secret one stays on your server.",
          "You create a CSR with the public key and your details, like the domain name.",
          "You send the CSR to the CA, and never the secret key.",
          "The CA sends back a certificate that matches your secret key.",
        ],
      },
      {
        name: "Self-Signed Certificate",
        desc: "A certificate you sign yourself, with no trusted organisation behind it. Fine for testing, not for real visitors.",
        analogy: "A homemade ID card. It might be accurate, but nobody official has checked it.",
        example: "Developers testing a site on their own laptop with https://localhost.",
        steps: [
          "You make a pair of keys.",
          "You create a certificate and sign it yourself.",
          "Browsers can't trace it back to anyone they trust, so they show a warning, unless you tell them to trust it.",
        ],
      },
      {
        name: "SAN (Subject Alternative Name)",
        desc: "The list of website names one certificate covers. Browsers only accept the certificate for names on that list.",
        analogy: "A guest list. If your name's on it, you're in. If not, no entry.",
        example: "One certificate for example.com, www.example.com and shop.example.com.",
        steps: [
          "When you ask for a certificate, you list every name it should cover.",
          "The CA checks you control each one.",
          "The names are written into the certificate's list.",
          "Browsers accept the certificate for any name on that list.",
        ],
      },
      {
        name: "Wildcard Certificate",
        desc: "One certificate that covers every subdomain at one level, like app.example.com, api.example.com and anything else.example.com.",
        analogy: "A key that opens every flat on one floor, but not the building's front door or the floor above.",
        example: "A service that gives every customer their own address, like acme.yourapp.com.",
        steps: [
          "You ask for a certificate for *.example.com.",
          "The CA checks you control example.com.",
          "It then works for any name one level down, like app.example.com.",
          "It doesn't cover example.com itself, or names two levels down.",
        ],
      },
      {
        name: "Certificate Pinning",
        desc: "An app that only accepts one specific certificate or key from its own server, even if another certificate looks valid.",
        analogy: "Only opening the door to a friend whose face you know, even if a stranger has a valid-looking badge.",
        example: "Banking apps making sure nobody can sit between them and the bank.",
        steps: [
          "The developer builds the expected key into the app.",
          "When the app connects, it does all the normal checks.",
          "Then it also checks the server's key matches the one it was built with.",
          "If it doesn't match, the app refuses to connect.",
        ],
      },
      {
        name: "OCSP / CRL",
        desc: "Ways to check whether a certificate has been cancelled early, for example because its secret key was stolen.",
        analogy: "A shop checking a list of stolen cards before accepting your card.",
        example: "A company's key leaks, so its certificate is cancelled before its normal expiry date.",
        steps: [
          "A certificate's key leaks, so the CA cancels it.",
          "One way: the CA publishes a list of cancelled certificates that apps download now and then.",
          "The other way: the app asks the CA about this one certificate and gets “good” or “cancelled”.",
          "Even better, the website can fetch that answer itself and pass it on, which saves everyone time.",
        ],
      },
      {
        name: "ACME / Let’s Encrypt",
        desc: "A way to get free certificates and renew them automatically, so you never have to think about them.",
        analogy: "An automatic subscription. It renews itself before it runs out.",
        example: "Most small and medium websites, using free tools like certbot or Caddy.",
        steps: [
          "A tool like certbot sets up an account with Let's Encrypt.",
          "It asks for a certificate for your domain.",
          "Let's Encrypt sets a little test to prove you own the domain, and the tool passes it automatically.",
          "You get the certificate, and the tool renews it by itself, well before it runs out.",
        ],
      },
      {
        name: "Certificate Expiration & Renewal",
        desc: "Every certificate has an end date. Renew it before then, or your website suddenly stops working for everyone.",
        analogy: "A passport that expires. You can't travel on it the day after, however valid it looked the day before.",
        example: "Big apps have gone down for hours because someone forgot to renew a certificate.",
        steps: [
          "Every certificate has a “valid until” date.",
          "Good monitoring warns you a few weeks before that date.",
          "You, or better, an automatic tool, gets a new certificate.",
          "You install it. Miss this, and from that day on visitors see errors.",
        ],
      },
      {
        name: "Private Key",
        desc: "The secret half of a certificate. Whoever has it can pretend to be your website, so it must never leave your server.",
        analogy: "The only key to your front door. Copy it, and someone else can walk in as you.",
        example: "Kept on the web server or in a cloud key vault, and never emailed or put in code.",
        steps: [
          "You create the key pair on the server, or in a secure key vault.",
          "The public half goes into the certificate. The secret half never leaves.",
          "When someone connects, the server uses the secret key to prove the certificate is really its own.",
          "If the secret key ever leaks, you cancel the certificate and get a new one with a fresh key.",
        ],
      },
    ],
  },
  {
    slug: "devsecops",
    label: "DevSecOps",
    intro:
      "DevSecOps means building security into every step of delivering software, instead of bolting it on at the end. The checks run automatically in the pipeline, so developers find problems in minutes, while they're still cheap to fix, and nothing reaches production without passing them.",
    items: [
      {
        name: "Shift Left",
        desc: "Finding security problems early, while code is being written, instead of at the end just before release.",
        analogy: "Checking the foundations while the house is being built, not after the family moves in.",
        example: "A developer sees a warning about a vulnerable library in their pull request, and fixes it in five minutes instead of during a release freeze.",
        steps: [
          "Agree on the security checks that matter, and how serious a problem has to be to stop a release.",
          "Run the fast checks on every commit and pull request, so developers see problems within minutes.",
          "Run the slower, deeper checks before each release.",
          "Track what's found and fixed, and keep moving checks earlier as the team gets used to them.",
        ],
      },
      {
        name: "Threat Modeling",
        desc: "Sitting down before you build something and asking: what could go wrong, who might attack it, and what will we do about it?",
        analogy: "Walking around your own house like a burglar would, checking which windows are easy to open.",
        example: "Before launching a file-upload feature, the team realises uploads could contain malware, and adds scanning and size limits.",
        steps: [
          "Draw a simple diagram of the system: the parts, the data, and where it crosses from one trust zone to another.",
          "For each part, ask what could go wrong: someone pretending to be a user, changing data, stealing it, or knocking it over.",
          "Rank the risks by how likely and how bad they are.",
          "Decide a fix for the big ones, turn them into tickets, and revisit the model when the design changes.",
        ],
      },
      {
        name: "SAST (Static Code Scanning)",
        desc: "Tools that read your source code, without running it, and point out patterns that often lead to security bugs.",
        analogy: "A spell-checker, but for dangerous mistakes instead of typos.",
        example: "A scanner flags a SQL query built by gluing user input into a string, and suggests a parameterised query instead.",
        steps: [
          "The scanner runs in the pipeline, or in the developer's editor, every time code changes.",
          "It reads the code and follows how data moves from inputs, like a web form, to risky places, like a database query.",
          "It reports each finding with the file, the line, and how serious it is.",
          "The developer fixes it, or marks it as a false alarm with a reason, and the pipeline passes.",
        ],
      },
      {
        name: "Dependency Scanning (SCA)",
        desc: "Checking the open-source libraries your app uses against lists of known security holes, and telling you which ones to upgrade.",
        analogy: "Checking a product recall list against everything in your kitchen cupboard.",
        example: "A team learns within an hour that a logging library they use has a critical flaw, and exactly which services need the patched version.",
        steps: [
          "The tool reads your lock files to find every library you use, including the libraries those libraries use.",
          "It compares each version against public vulnerability databases.",
          "It reports the problems, how serious they are, and which version fixes them.",
          "A bot opens pull requests with the upgrades, and the pipeline blocks the most serious ones.",
        ],
      },
      {
        name: "Secrets Scanning",
        desc: "Catching passwords, API keys and tokens that have been written into code or config, before they get pushed or leaked.",
        analogy: "A friend who stops you before you post a photo with your house keys in it.",
        example: "A pre-commit hook blocks a commit containing an AWS access key, and the developer moves it to a secrets manager.",
        steps: [
          "A check runs on the developer's machine before each commit, and again in the pipeline.",
          "It looks for things that look like secrets: known key formats and long random strings.",
          "If it finds one, the commit or the build is stopped.",
          "Any secret that already got out is treated as stolen: you revoke it, issue a new one, and keep it in a secrets manager.",
        ],
      },
      {
        name: "Container Image Scanning",
        desc: "Checking a container image for known security holes in its operating system packages and libraries, before it's allowed to run.",
        analogy: "An inspection at the port, before a shipping container is allowed into the country.",
        example: "A build fails because its base image has a critical OpenSSL flaw, and switching to a newer slim base image fixes 40 issues at once.",
        steps: [
          "The pipeline builds the image.",
          "A scanner looks inside it and lists every operating system package and library.",
          "It checks those against known vulnerabilities, and fails the build on anything critical that has a fix.",
          "Images in the registry are scanned again regularly, because new holes are found in old images.",
        ],
      },
      {
        name: "SBOM (Software Bill of Materials)",
        desc: "A complete list of every component and version inside a piece of software, in a standard format that tools can read.",
        analogy: "The ingredients label on food packaging.",
        example: "When a new flaw is announced, a company searches its SBOMs and knows in minutes exactly which apps contain the affected library.",
        steps: [
          "The build generates an SBOM listing every package, version and licence in the app.",
          "It's saved alongside the image or release, usually in the SPDX or CycloneDX format.",
          "The SBOMs from every app are collected in one place.",
          "When a new vulnerability is announced, you search them instead of checking every app by hand.",
        ],
      },
      {
        name: "Image Signing & Provenance",
        desc: "Signing what your pipeline builds, and recording how it was built, so you can prove an image really came from you and wasn't tampered with.",
        analogy: "A wax seal on a letter. If the seal is broken or missing, you don't trust it.",
        example: "Kubernetes refuses to run an image that wasn't signed by the company's build pipeline, blocking a tampered copy.",
        steps: [
          "The pipeline builds the image and signs it, with a key or a short-lived identity.",
          "It also records provenance: which source code, which commit and which build made it.",
          "The signature and provenance are stored in the registry next to the image.",
          "Before running anything, the cluster checks the signature and blocks images that don't pass.",
        ],
      },
      {
        name: "Policy as Code",
        desc: "Writing your security and compliance rules as code, so they're checked automatically everywhere instead of sitting in a document nobody reads.",
        analogy: "A bouncer with a written list of rules, who checks everyone the same way, every time.",
        example: "A Terraform plan that creates a public storage bucket fails in the pipeline, with a message explaining the rule.",
        steps: [
          "Write each rule as code, like “storage buckets must never be public” or “containers must not run as root”.",
          "Keep the rules in Git, reviewed and versioned like any other code.",
          "Check them in the pipeline, against Terraform plans and Kubernetes files, before anything is created.",
          "Check them again in the live system, so nothing slips in through a side door.",
        ],
      },
      {
        name: "DAST (Dynamic Testing)",
        desc: "Testing a running app from the outside, the way an attacker would, by sending it tricky requests and watching how it responds.",
        analogy: "Hiring someone to rattle every door and window of your shop after closing time.",
        example: "A nightly scan of the staging site finds a search box that echoes script tags back into the page, a cross-site scripting bug.",
        steps: [
          "Deploy the app to a test environment that looks like production.",
          "The scanner crawls the app to find every page, form and API endpoint.",
          "It sends attack-style inputs, like script tags and SQL fragments, and watches the responses.",
          "It reports what got through, and the team fixes it and tests again.",
        ],
      },
      {
        name: "Least Privilege",
        desc: "Giving every person, app and service only the permissions it actually needs, and nothing more.",
        analogy: "A hotel key card that opens your room and the gym, not every room in the building.",
        example: "A function that only reads one storage bucket gets permission for exactly that bucket, so a bug in it can't delete the database.",
        steps: [
          "Start every new role with no permissions at all.",
          "Add only the specific actions and resources it needs to do its job.",
          "Use short-lived credentials instead of long-lived keys wherever you can.",
          "Review permissions regularly, and remove anything that hasn't been used.",
        ],
      },
      {
        name: "Runtime Security",
        desc: "Watching what your apps and containers actually do while they run, and raising the alarm when they do something they never should.",
        analogy: "A security camera in the shop, for anything that got past the lock on the door.",
        example: "An alert fires when a web container suddenly opens a shell and downloads a file, a classic sign of a break-in.",
        steps: [
          "An agent on each server watches what containers do: which programs they start, which files they touch and where they connect.",
          "It compares that with rules, and with a picture of normal behaviour.",
          "Anything strange, like a shell starting inside a web container, raises an alert with the details.",
          "The response can be automatic, like cutting the container off from the network, while a person investigates.",
        ],
      },
    ],
  },
  {
    slug: "capacity-planning",
    label: "Capacity Planning",
    intro:
      "Capacity planning is making sure you have enough computers, memory and storage for what's coming, without paying for loads you don't need. It's part maths, part common sense, and it's what stops a big sale day turning into a big outage.",
    items: [
      {
        name: "Utilization",
        desc: "How much of something you're actually using, as a percentage. 50% CPU means half the processor is busy.",
        analogy: "How full the car park is. At 95% full, finding a space gets painfully slow.",
        example: "Dashboards showing CPU, memory and disk use for every server.",
        steps: [
          "Pick what matters: processor, memory, disk, network and connections.",
          "Measure each one every minute or so with a monitoring tool.",
          "Work out what's used compared with what's available, as a percentage.",
          "Look at the trend over weeks, not at one busy moment.",
        ],
      },
      {
        name: "Baseline",
        desc: "What normal looks like for your system. Without it, you can't tell whether a number is good or bad.",
        analogy: "Knowing your usual resting heart rate, so you notice when something's off.",
        example: "An app that usually responds in 120 milliseconds suddenly takes 300 after a release.",
        steps: [
          "Collect a few weeks of measurements.",
          "Find the usual values for each hour and each day of the week.",
          "Note the regular patterns, like a Monday-morning rush or a night-time job.",
          "Compare new numbers with that, to spot growth or anything strange.",
        ],
      },
      {
        name: "Peak Load",
        desc: "The busiest your system ever gets. You plan for this moment, not for an average day.",
        analogy: "A restaurant on Valentine's night. It needs enough tables for that night, not just for a quiet Tuesday.",
        example: "Ticket sales opening at 9am, big sale days, or month-end payroll.",
        steps: [
          "Find your busiest moments so far: time of day, launches, sales, month-end.",
          "Measure how much busier they are than normal.",
          "Add events you know are coming, like a marketing campaign.",
          "Make sure you can handle that peak, with some room to spare.",
        ],
      },
      {
        name: "Headroom",
        desc: "The spare capacity you keep free, so a sudden spike or a broken server doesn't knock you over.",
        analogy: "Leaving a bit of space in your suitcase for the things you buy on holiday.",
        example: "Running servers at 60% so that if one data centre fails, the others can take over.",
        steps: [
          "Choose a top limit you're comfortable with, often 60 to 70% of the processor.",
          "The gap between that and 100% is your headroom.",
          "Check that if one server or data centre goes down, the rest still have enough room.",
          "When you're regularly going past your limit, add more.",
        ],
      },
      {
        name: "Growth Forecasting",
        desc: "Using your history to guess when you'll run out of something, so you can fix it calmly in advance.",
        analogy: "Watching your fuel gauge on a long drive and stopping before the light comes on.",
        example: "Seeing that the database disk will be full in five months, and planning the upgrade now.",
        steps: [
          "Plot your usage over the last few months.",
          "Work out how fast it's growing, say 5% a month.",
          "Carry that line forward, and add any big plans the business has.",
          "See when you'll hit your limit, and add more before then.",
        ],
      },
      {
        name: "Bottleneck",
        desc: "The one part of your system that's holding everything else back. Speed up anything else and it won't help.",
        analogy: "The single checkout open in a busy supermarket. Adding more shelves won't make the queue move faster.",
        example: "Doubling the web servers, only to find a single database was the slow part all along.",
        steps: [
          "Put the system under load and watch every part.",
          "Find the first part to max out or slow down.",
          "Fix or scale that part.",
          "Test again. The next bottleneck will pop up somewhere else.",
        ],
      },
      {
        name: "Load Testing",
        desc: "Pretending to be lots of users at once, to see how much your system can really handle before real users find out.",
        analogy: "A fire drill. Better to find the blocked exit on a calm Tuesday than during a real fire.",
        example: "Simulating 20,000 shoppers before a big launch.",
        steps: [
          "Write test scripts that act like real users.",
          "Run them against a copy of your system, adding more and more users.",
          "Watch the response times, the errors and how busy everything gets.",
          "Note where things start to slow down. That's your real limit.",
        ],
      },
      {
        name: "Vertical Scaling",
        desc: "Making one server bigger: more processor, more memory. Quick to do, but there's a limit to how big it can get.",
        analogy: "Swapping your car for a bigger one, instead of buying a second car.",
        example: "Moving a slow database onto a machine with twice the memory.",
        steps: [
          "Spot a server that's running out of processor or memory.",
          "Choose a bigger size.",
          "Stop it, resize it and restart it. That often means a short outage.",
          "Check the bigger size fixed the problem.",
        ],
      },
      {
        name: "Horizontal Scaling",
        desc: "Adding more servers that share the work, instead of making one server bigger.",
        analogy: "Opening more checkouts at the supermarket, instead of hiring one super-fast cashier.",
        example: "A news site adding 20 extra web servers during a breaking story.",
        steps: [
          "Make sure any server can handle any request, by keeping shared data somewhere central.",
          "Put a load balancer in front, to share out the work.",
          "Add more identical servers as you get busier.",
          "The load balancer spreads requests across all of them.",
        ],
      },
      {
        name: "Autoscaling",
        desc: "Adding and removing servers automatically as it gets busier or quieter, so you only pay for what you need.",
        analogy: "A shop that calls in extra staff when the queue grows and sends them home when it's quiet.",
        example: "A food-delivery app growing from 10 to 60 servers every evening at dinner time.",
        steps: [
          "Pick something to watch, like how busy the servers are.",
          "Set a target, plus a minimum and maximum number of servers.",
          "When it goes over the target, servers are added. When it drops, they're removed.",
          "Keep the minimum high enough to cover the minutes new servers take to start.",
        ],
      },
      {
        name: "Right-sizing",
        desc: "Making sure each server is the right size for its job. Not too big, wasting money, and not too small, slowing things down.",
        analogy: "Not paying for a seven-seater when you always drive alone.",
        example: "A cloud bill review finds most servers barely busy, and smaller sizes cut the bill by a third.",
        steps: [
          "Look at a few weeks of processor and memory use for each server.",
          "Find the ones that are always too big or too small.",
          "Move them to a better size.",
          "Watch performance afterwards, and check again every few months.",
        ],
      },
      {
        name: "Reserved Capacity & Commitments",
        desc: "Promising your cloud provider you'll use a certain amount for a year or more, in exchange for a big discount.",
        analogy: "A yearly gym membership instead of paying for each visit. Cheaper, if you actually go.",
        example: "Committing to the 40 servers a company always runs, and saving about a third.",
        steps: [
          "Find the usage you always have, day and night.",
          "Cover that steady part with a commitment for a discount.",
          "Leave the ups and downs on normal pay-as-you-go pricing.",
          "Check again regularly as your usage changes.",
        ],
      },
      {
        name: "Quotas & Limits",
        desc: "Cloud accounts have caps on how much you can use. Hit one, and the cloud simply refuses to give you more.",
        analogy: "A credit card limit. Everything works fine, until suddenly it doesn't.",
        example: "A sale-day surge where autoscaling fails, because the account was only allowed 100 processors.",
        steps: [
          "List the limits that apply to your services, in each region.",
          "Compare them with the busiest day you're expecting.",
          "Ask for increases well in advance. Approval can take days.",
          "Set alerts for when you reach about 80% of a limit.",
        ],
      },
    ],
  },
  {
    slug: "disaster-recovery",
    label: "Disaster Recovery",
    intro:
      "Disaster recovery is your plan for the really bad day: a data centre goes dark, someone deletes the wrong thing, or ransomware locks everything up. It comes down to two questions: how much data can you afford to lose, and how fast do you need to be back?",
    items: [
      {
        name: "RPO (Recovery Point Objective)",
        desc: "How much recent data you can afford to lose in a disaster, measured in time. An RPO of one hour means losing up to an hour of data is acceptable.",
        analogy: "How often you save your work. Save every 5 minutes, and a crash only costs you 5 minutes.",
        example: "A shop decides it can't lose more than 5 minutes of orders, so nightly backups aren't enough.",
        steps: [
          "Ask the business how much recent data it could lose without serious harm.",
          "Put that as an amount of time, like 15 minutes or a day.",
          "Back up or copy your data at least that often.",
          "Check that real restores actually meet it.",
        ],
      },
      {
        name: "RTO (Recovery Time Objective)",
        desc: "How long you can afford to be down in a disaster before it does serious damage.",
        analogy: "How long a shop can stay shut after a burst pipe before it starts losing loyal customers.",
        example: "A bank's payments must be back in 15 minutes. An internal wiki can wait a day.",
        steps: [
          "Work out what each hour of being down costs: money, customers, reputation.",
          "Agree on the longest acceptable outage, like 4 hours.",
          "Choose a recovery plan that can meet it.",
          "Time real recovery practice runs to prove it.",
        ],
      },
      {
        name: "High Availability vs DR",
        desc: "High availability keeps you running through small failures automatically. Disaster recovery gets you back after big ones. You need both.",
        analogy: "A spare tyre handles a puncture. Car insurance handles the crash.",
        example: "A database in three data centres survives one going down. Only a backup saves you from an accidental delete.",
        steps: [
          "High availability spreads copies across servers and buildings in one region.",
          "If one fails, traffic moves to the others automatically, usually in seconds.",
          "Disaster recovery keeps a copy in another region, or with another provider.",
          "If the whole region is lost, you recover there by following your plan.",
        ],
      },
      {
        name: "Backups & the 3-2-1 Rule",
        desc: "A simple rule for backups: keep 3 copies, on 2 different kinds of storage, with 1 somewhere else entirely.",
        analogy: "Keeping your important papers at home, a scan in the cloud, and a copy at your parents' house.",
        example: "A start-up loses everything because its backups lived in the same cloud account the attacker got into.",
        steps: [
          "Keep 3 copies of your data: the original plus 2 backups.",
          "Store them on 2 different kinds of storage or services.",
          "Keep 1 copy somewhere else, like another region or account.",
          "Test restoring them regularly. A backup you can't restore isn't a backup.",
        ],
      },
      {
        name: "Snapshots",
        desc: "A quick picture of a disk or database at one exact moment, which you can go back to later.",
        analogy: "A save point in a video game. Mess up, and you go back to exactly where you were.",
        example: "Taking a snapshot before a risky database upgrade, just in case.",
        steps: [
          "A snapshot captures a disk or database exactly as it is right now.",
          "After the first full copy, later ones only save what changed, so they're fast and cheap.",
          "Schedule them, and copy some to another region.",
          "To recover, you create a new disk or database from the snapshot.",
        ],
      },
      {
        name: "Replication",
        desc: "Keeping a live copy of your database somewhere else, updated as changes happen, so it can take over if the main one fails.",
        analogy: "A colleague who copies down every note you make, so they can take over the meeting if you have to leave.",
        example: "A database in London with a copy in Dublin a few seconds behind.",
        steps: [
          "Every change on the main database is sent to one or more copies.",
          "The careful way waits for the copy to confirm each change. No data lost, but a bit slower.",
          "The quick way sends changes a moment later. Faster and works far away, but the last few seconds can be lost.",
          "If the main database fails, a copy is promoted to take over.",
        ],
      },
      {
        name: "Immutable Backups",
        desc: "Backups that are locked so nobody can change or delete them for a set time, not even an administrator, and not even an attacker.",
        analogy: "A time-locked safe. Once it's shut, nobody can open it until the timer runs out.",
        example: "Ransomware hits a hospital and tries to delete the backups, but it can't, because they're locked.",
        steps: [
          "Turn on locked storage for your backups.",
          "Set how long they stay locked, like 30 days.",
          "Until then, nobody can change or delete them, not even an admin.",
          "Keep them in a separate account, with separate logins.",
        ],
      },
      {
        name: "Backup & Restore",
        desc: "The simplest and cheapest recovery plan. Keep backups somewhere else, and rebuild everything from them if disaster strikes.",
        analogy: "Keeping a copy of your house plans and valuables in storage. If the house burns down, you can rebuild, but it takes a while.",
        example: "An internal HR tool that can be down for a few hours without real harm.",
        steps: [
          "Back up your data, and keep your setup as code, both copied to another region.",
          "Run nothing in that other region day to day.",
          "In a disaster, build everything from the code and restore the data.",
          "Recovery takes hours, depending on how much data there is.",
        ],
      },
      {
        name: "Pilot Light",
        desc: "A recovery plan where only the essentials, usually your data, are kept running in a second region, ready to be switched on fully.",
        analogy: "The small pilot light on a gas boiler. It's always on, so the full heat comes on quickly.",
        example: "A retailer keeps a copy of its database live in another region, with servers ready to start.",
        steps: [
          "Copy your databases to the backup region all the time.",
          "Keep the app servers switched off, but ready to start.",
          "In a disaster, start the servers and scale them up.",
          "Point traffic at the backup region. Recovery takes tens of minutes.",
        ],
      },
      {
        name: "Warm Standby",
        desc: "A smaller, fully working copy of your whole system running in another region, ready to grow and take over in minutes.",
        analogy: "A second team already in the building, just smaller, ready to step in.",
        example: "A travel booking site that switches to its backup region within minutes.",
        steps: [
          "Run the whole system in the backup region, just smaller.",
          "Keep the data copied. Since it's live, you can test it any time.",
          "In a disaster, scale it up to full size.",
          "Switch traffic over. Recovery takes minutes.",
        ],
      },
      {
        name: "Active/Active (Multi-Site)",
        desc: "Running your full system in several regions at the same time, all serving real users. If one fails, the others just carry on.",
        analogy: "A shop chain with branches in several cities. One closes for a day, and customers go to the next one.",
        example: "Global payment and streaming services running in two or more regions at once.",
        steps: [
          "Run the full system in several regions.",
          "Send each user to the nearest or healthiest region.",
          "Keep the data in sync between regions, including when two places change the same thing.",
          "If a region fails, traffic simply goes to the others, with almost no downtime.",
        ],
      },
      {
        name: "Failover & Failback",
        desc: "Failover is switching to your backup site when the main one fails. Failback is moving back once it's fixed.",
        analogy: "Moving into a hotel while your house is repaired, and moving back home afterwards.",
        example: "A team switches to their backup region during an outage, then moves back two days later.",
        steps: [
          "Spot the failure through health checks or monitoring.",
          "Fail over: switch the backup database on and send traffic there.",
          "Run from the backup site while the main one is repaired.",
          "Fail back: copy any new data to the main site, then move traffic back at a planned time.",
        ],
      },
      {
        name: "Runbook",
        desc: "A step-by-step guide for handling a problem, written so anyone on the team can follow it under pressure.",
        analogy: "The safety card on a plane. Clear steps, written for a stressful moment.",
        example: "A new engineer fixes a full database at 3am by following the runbook step by step.",
        steps: [
          "Write down every recovery step, in order, with the exact commands.",
          "Include who can call a disaster, and who to contact.",
          "Keep it somewhere you can still reach during the outage.",
          "Update it after every practice run and every system change.",
        ],
      },
      {
        name: "DR Testing",
        desc: "Actually practising your disaster recovery, to prove it works before you really need it.",
        analogy: "A fire drill. You find the locked exit during practice, not during a real fire.",
        example: "A company's first drill takes six hours instead of one, because a password had expired.",
        steps: [
          "Pick a scenario, like a lost database or a whole region going down.",
          "Run the recovery using only the runbook.",
          "Time it, and check for missing or out-of-date data.",
          "Fix what went wrong, update the runbook, and test again next time.",
        ],
      },
    ],
  },
  {
    slug: "caching",
    label: "Caching",
    intro:
      "Caching means keeping a copy of something close by, so you don't have to fetch it from far away every time. It's one of the easiest ways to make an app faster and cheaper, and one of the easiest ways to show people out-of-date information if you're not careful.",
    items: [
      {
        name: "Cache",
        desc: "A cache keeps a quick copy of data you use a lot, so you don't have to fetch it from the slow place every time.",
        analogy: "Keeping your favourite snacks on your desk instead of walking to the kitchen every time.",
        example: "Your browser keeping website images, or an app keeping popular products in fast memory.",
        steps: [
          "Someone asks for some data.",
          "The app checks the cache first.",
          "If it's there, it's sent back straight away.",
          "If not, it's fetched from the slow place, sent back, and saved in the cache for next time.",
        ],
      },
      {
        name: "Cache Hit & Cache Miss",
        desc: "A hit is when the data is already in the cache. A miss is when it isn't and has to be fetched. The more hits, the better your cache is working.",
        analogy: "Finding the book on your own shelf is a hit. Having to order it from the library is a miss.",
        example: "A good cache answers most requests itself, so only a few reach the database.",
        steps: [
          "Every time the app checks the cache, it's either a hit or a miss.",
          "Hits are fast and cheap. Misses mean a trip to the slow place.",
          "The share of hits is called the hit ratio.",
          "Watch it. If it drops, the cache may be too small or items are expiring too fast.",
        ],
      },
      {
        name: "TTL (Time to Live)",
        desc: "How long a copy stays in the cache before it's thrown away and fetched fresh.",
        analogy: "A use-by date on food in the fridge.",
        example: "A news site keeps its homepage for 30 seconds, but old articles for a whole day.",
        steps: [
          "When something's cached, it gets an expiry time, like 5 minutes.",
          "Until then, everyone gets the cached copy.",
          "Once it expires, the next request fetches a fresh one.",
          "Use short times for things that change often, and long ones for things that rarely change.",
        ],
      },
      {
        name: "Cache Invalidation",
        desc: "Clearing or updating cached copies when the original changes, so people don't see old information.",
        analogy: "Taking down an old notice from the board when the information changes.",
        example: "A shop changes a price, and the old cached price has to go too.",
        steps: [
          "The original data changes, for example a price is updated.",
          "The app deletes or updates the matching cached copy.",
          "The next request doesn't find it, so it fetches the new value.",
          "For files spread around the world, you clear them, or give each release new file names.",
        ],
      },
      {
        name: "Cache-Aside (Lazy Loading)",
        desc: "The most common way to use a cache. The app checks the cache first, and only fills it when something's missing.",
        analogy: "Only buying a book when someone actually asks for it, then keeping it on the shelf.",
        example: "A profile page that checks the cache before asking the database.",
        steps: [
          "The app looks in the cache.",
          "If it finds it, it uses it.",
          "If not, it reads from the database.",
          "It saves that in the cache with an expiry time, then uses it.",
        ],
      },
      {
        name: "Write-Through",
        desc: "Every time data is saved, it goes into the cache and the database at the same time, so the cache is always up to date.",
        analogy: "Writing in your diary and your calendar at the same moment, so they always match.",
        example: "A game leaderboard that's always correct the moment someone scores.",
        steps: [
          "The app saves new data.",
          "It goes into the cache.",
          "And into the database, as part of the same step.",
          "Anyone reading gets fresh data from the cache, but saving takes a little longer.",
        ],
      },
      {
        name: "Write-Behind (Write-Back)",
        desc: "Saving data to the cache first and to the database a bit later, in batches. Very fast, but a little risky.",
        analogy: "Jotting notes on a sticky pad and typing them up properly at the end of the day.",
        example: "A fitness app saving step counts in batches, instead of on every step.",
        steps: [
          "The app saves to the cache and gets an instant answer.",
          "The changes wait in a queue.",
          "In the background, they're saved to the database in batches.",
          "Until then, the cache holds the only copy of those changes.",
        ],
      },
      {
        name: "Eviction Policies (LRU, LFU)",
        desc: "The rules a full cache uses to decide what to throw out to make room for something new.",
        analogy: "Clearing out your wardrobe: get rid of what you haven't worn in ages, or what you hardly ever wear.",
        example: "A cache that's run out of memory quietly removing the items nobody's used recently.",
        steps: [
          "The cache runs out of memory.",
          "Something new needs space.",
          "The rules pick what to remove: the least recently used, the least often used, or the oldest.",
          "That item goes, and the new one goes in.",
        ],
      },
      {
        name: "Browser & HTTP Caching",
        desc: "Your browser keeps copies of website files, so pages load faster next time. The website tells it how long to keep them.",
        analogy: "Keeping a takeaway menu in your drawer instead of asking for a new one every time.",
        example: "A site's logo and styles load instantly on your second visit.",
        steps: [
          "With each file, the website sends instructions on how long it can be kept.",
          "The browser stores the file.",
          "While it's still fresh, the browser uses its copy, without asking the internet at all.",
          "Once it's old, the browser asks, “Has this changed?” If not, it gets a tiny “no” and keeps using its copy.",
        ],
      },
      {
        name: "CDN Caching",
        desc: "Copies of your website's files are kept on servers all over the world, so people download them from somewhere nearby.",
        analogy: "A chain of local warehouses, so deliveries come from down the road instead of another country.",
        example: "A video platform serving the same trailer to a million viewers from nearby servers.",
        steps: [
          "Someone asks for a file.",
          "The nearest CDN server checks if it has a copy.",
          "If it does, it sends it straight away, usually very quickly.",
          "If not, it gets it from your main server, keeps a copy and sends it on.",
        ],
      },
      {
        name: "In-Memory Cache",
        desc: "A cache that keeps data in a computer's memory, which is far faster than reading from a disk or a database.",
        analogy: "Remembering a phone number in your head, instead of looking it up in a notebook each time.",
        example: "Apps using Redis to keep sessions, baskets and popular data super fast.",
        steps: [
          "Run a cache server, like Redis.",
          "The app saves popular data there, each piece under a name.",
          "Reading it back comes straight from memory, in about a thousandth of a second.",
          "But memory is temporary. Data can be pushed out, or lost on restart, unless you set it up to save.",
        ],
      },
      {
        name: "Distributed Cache",
        desc: "A cache spread across several servers, shared by all your app servers, so they all see the same data.",
        analogy: "A shared office notice board, instead of everyone keeping their own sticky notes.",
        example: "Twenty app servers sharing one cache, so your basket looks the same whichever one you hit.",
        steps: [
          "The cached data is split across several cache servers.",
          "Every app server talks to the same group of cache servers.",
          "Adding cache servers gives you more space and more speed.",
          "Copies are kept, so losing one cache server doesn't empty the cache.",
        ],
      },
      {
        name: "Cache Stampede (Thundering Herd)",
        desc: "When a very popular cached item expires and thousands of requests all rush to the database at the same moment.",
        analogy: "A shop's doors opening on sale day, and everyone rushing the same shelf at once.",
        example: "A homepage cache expires at exactly 9:00, and the database falls over.",
        steps: [
          "A very popular cached item expires.",
          "Hundreds of requests miss it at the same moment.",
          "They all ask the database at once.",
          "Stop it by letting only one request refresh it, refreshing early, or making expiry times a little random.",
        ],
      },
      {
        name: "Cache Warming",
        desc: "Filling the cache with popular data before people arrive, so even the first visitors get fast answers.",
        analogy: "Preheating the oven before the guests arrive.",
        example: "Loading the 1,000 most popular products into the cache just before a big sale starts.",
        steps: [
          "Work out which data is asked for the most.",
          "Load it into the cache before people arrive: when you deploy, after a restart, or on a schedule.",
          "Visitors get fast answers from the very first request.",
          "Keep refreshing it before it expires.",
        ],
      },
    ],
  },
  {
    slug: "messaging",
    label: "Messaging",
    intro:
      "Messaging lets the parts of an app talk without waiting on each other. One part drops off a message, and another picks it up when it's ready. It's how big systems stay fast and keep working, even when one part is slow or broken.",
    items: [
      {
        name: "Message",
        desc: "A small package of information one part of an app sends to another, like “an order was placed”.",
        analogy: "A note left in someone's pigeonhole. They'll read it when they get to it.",
        example: "When you order food, a message tells the kitchen, the payment system and the delivery app.",
        steps: [
          "A service writes a message: what happened, plus an ID and a time.",
          "It hands the message to a messaging system, instead of calling the other service directly.",
          "The messaging system keeps it safe.",
          "The other service picks it up when it's ready and acts on it.",
        ],
      },
      {
        name: "Message Queue",
        desc: "A line of messages waiting to be handled. Each message is picked up by one worker, in turn.",
        analogy: "The ticket machine at a deli counter. Take a number, and the next free person serves you.",
        example: "Photo uploads waiting to be resized, one by one, by a team of workers.",
        steps: [
          "Messages are added to the end of the queue.",
          "The queue holds them until a worker's ready.",
          "The next free worker takes the next message and handles it.",
          "When it's done, the message is removed. If work piles up, you add more workers.",
        ],
      },
      {
        name: "Publish/Subscribe (Pub/Sub)",
        desc: "One message goes out, and every service that's interested gets its own copy.",
        analogy: "A newsletter. Write it once, and every subscriber gets a copy.",
        example: "A new user signs up, and the welcome email, the analytics and the CRM all hear about it.",
        steps: [
          "Services sign up for the topics they care about.",
          "A service publishes a message to a topic.",
          "Every subscriber gets its own copy.",
          "New subscribers can join later, without changing the sender at all.",
        ],
      },
      {
        name: "Message Broker",
        desc: "The middleman that receives, stores and delivers messages between services.",
        analogy: "A post office. You drop the letter off, and it makes sure it reaches the right address.",
        example: "RabbitMQ holding messages for an email service that's down for an hour, then delivering them all.",
        steps: [
          "Services connect to the broker and send messages.",
          "The broker stores them safely, often on several servers.",
          "It sends each message to the right place, based on rules.",
          "It keeps track of what's been delivered, and resends anything that wasn't confirmed.",
        ],
      },
      {
        name: "Event Streaming",
        desc: "A never-ending log of everything that happens, which many services can read, each at its own pace, and even replay.",
        analogy: "A ship's logbook. Entries are added in order, kept, and anyone can read back through them.",
        example: "A bank streaming every card payment to fraud checks, rewards and statements.",
        steps: [
          "Services add events to the end of a log, called a topic.",
          "Events are kept for a set time, not deleted once read.",
          "Each reader keeps track of where it's up to.",
          "Readers can follow along live, catch up after downtime, or go back and replay old events.",
        ],
      },
      {
        name: "Partitions & Consumer Groups",
        desc: "How event streams share out work: a topic is split into parts, and a team of readers divides those parts between them.",
        analogy: "Splitting a big pile of exam papers by surname, so several teachers can mark at once.",
        example: "Twelve billing workers sharing a busy orders topic, with each customer's orders still kept in order.",
        steps: [
          "A topic is split into several parts, each one its own ordered list.",
          "Each message goes into one part, usually picked by its key, like a customer ID.",
          "Readers in the same team split the parts between them, one reader per part.",
          "Add readers, up to the number of parts, to go faster.",
        ],
      },
      {
        name: "Fan-Out",
        desc: "Sending one message to several different places, so several jobs can start from the same event.",
        analogy: "Copying one email to several people, so they can each do their part.",
        example: "A video upload kicks off thumbnails, subtitles and a content check, all at once.",
        steps: [
          "A service publishes one event, like “video uploaded”.",
          "The messaging system copies it to several queues.",
          "Each job works through its copy at its own pace.",
          "If one job is slow or broken, the others carry on.",
        ],
      },
      {
        name: "Delivery Guarantees",
        desc: "The promise a messaging system makes: might it lose messages, might it send them twice, or neither?",
        analogy: "Normal post, recorded delivery, or a courier who guarantees exactly one drop-off. Each costs more.",
        example: "A payment message delivered twice could charge someone twice, unless you plan for it.",
        steps: [
          "At most once: send and forget. A message might be lost, but never repeated.",
          "At least once: keep trying until confirmed. Nothing's lost, but you might get duplicates.",
          "Exactly once: no loss and no duplicates, but it needs special support and slows things down.",
          "In real life, most teams use “at least once” and make their code safe to repeat.",
        ],
      },
      {
        name: "Idempotent Consumers",
        desc: "Code that gives the same result whether a message arrives once or five times. It's how you stay safe from duplicates.",
        analogy: "A lift button. Press it once or five times, the lift still only comes once.",
        example: "A “send receipt” message arrives twice, but the customer only gets one email.",
        steps: [
          "Give every message a unique ID.",
          "Before handling it, check whether that ID has already been done.",
          "If it has, skip it. If not, handle it and record the ID.",
          "Or make the action safe to repeat, like “set status to paid” instead of “add £10”.",
        ],
      },
      {
        name: "Message Ordering",
        desc: "Making sure messages about the same thing are handled in the order they happened.",
        analogy: "Reading a story's chapters in order. Out of order, it stops making sense.",
        example: "A deposit and a withdrawal on the same account must be handled in the right order.",
        steps: [
          "Messages that must stay in order share a key, like the account number.",
          "All messages with that key go to the same place.",
          "That place is handled by one reader, one message at a time.",
          "Messages with different keys can still be handled side by side.",
        ],
      },
      {
        name: "Acknowledgements & Retries",
        desc: "A worker says “done” after handling a message. No “done”? The message is tried again.",
        analogy: "Signing for a parcel. No signature, and the courier tries again tomorrow.",
        example: "A worker crashes halfway through a job, so the message comes back and another worker finishes it.",
        steps: [
          "A worker takes a message, and it's hidden from other workers for a while.",
          "When the worker finishes successfully, it says “done”.",
          "Only then is the message removed.",
          "If “done” never comes, because of a crash or an error, the message comes back and is tried again.",
        ],
      },
      {
        name: "Dead-Letter Queue (DLQ)",
        desc: "A separate place where messages go after failing several times, so they don't block everything else.",
        analogy: "The post office's undeliverable mail pile, set aside to be looked at by a person.",
        example: "One order with a broken address fails five times and is set aside, while the rest keep flowing.",
        steps: [
          "A message keeps failing, for example because its data's broken.",
          "After a set number of tries, it's moved to the dead-letter queue.",
          "Everything else carries on without it.",
          "Someone looks at it, fixes the problem, and sends it back to be handled.",
        ],
      },
      {
        name: "Consumer Lag & Backpressure",
        desc: "Lag is how far behind your workers are. Backpressure is slowing things down upstream when they can't keep up.",
        analogy: "A growing pile of washing-up. Either get more people drying, or stop adding plates for a bit.",
        example: "On a big sale day, orders arrive faster than the warehouse system can handle them.",
        steps: [
          "Measure the gap: how many messages are waiting, and how old the oldest one is.",
          "If the gap keeps growing, your workers can't keep up.",
          "Add workers, make them faster, or slow down whatever's sending messages.",
          "Set an alert on the gap, so you know before customers notice.",
        ],
      },
      {
        name: "Transactional Outbox",
        desc: "A way to make sure that when your app saves something, the matching message always gets sent too. Never one without the other.",
        analogy: "Writing the letter and the envelope at the same desk, so neither can get lost on the way to the post box.",
        example: "An order is saved, but the app crashes before telling the warehouse. The outbox makes sure the warehouse still hears.",
        steps: [
          "In one database step, save the change and a note about the message to send.",
          "Both are saved together, or neither is.",
          "A separate helper reads the new notes and sends the messages.",
          "Once sent, the notes are marked as done.",
        ],
      },
      {
        name: "Event-Driven Architecture",
        desc: "Building an app where services announce what happened, and other services react, instead of calling each other directly.",
        analogy: "A town crier announcing news in the square, and whoever cares getting on with their part.",
        example: "A shop adds a loyalty points feature without touching its order system at all.",
        steps: [
          "A service does its job and announces it, like “order placed”.",
          "It doesn't know or care who's listening.",
          "Other services react: billing charges the card, shipping packs the order, email sends a confirmation.",
          "New features are just new listeners. Nothing else has to change.",
        ],
      },
    ],
  },
  {
    slug: "mlops",
    label: "MLOps",
    intro:
      "MLOps is everything it takes to get a machine learning model out of a notebook and working reliably for real users, then keeping it working. Think of it as DevOps for models, with one big extra: the data keeps changing, so the model has to keep up.",
    items: [
      {
        name: "ML Lifecycle",
        desc: "The full journey of a machine learning model: from raw data, to training, to serving real users, to watching it and retraining it.",
        analogy: "Growing a garden. You plant, you tend it, you harvest, and next season you start again.",
        example: "A bank's fraud model, retrained every few months as fraudsters change their tricks.",
        steps: [
          "Collect and prepare the data: clean it, label it, and split it into a training set and a test set.",
          "Train a model, then test it, and compare it with the one already running.",
          "Put the winner to work, behind an app or in a scheduled job.",
          "Watch how it does. When it gets worse, feed in new data and train again.",
        ],
      },
      {
        name: "Data Versioning",
        desc: "Keeping track of exactly which version of your data trained each model, just like you track versions of your code.",
        analogy: "Labelling every batch of ingredients, so you know exactly what went into each cake.",
        example: "A model gets worse after retraining, and the team compares the two data versions to find out why.",
        steps: [
          "Keep big data files in cloud storage, not in Git.",
          "Save a small label for each version of the data in Git.",
          "Every training run records which data version it used.",
          "To rebuild or debug a model, use the same code and the same data version again.",
        ],
      },
      {
        name: "Feature Store",
        desc: "One shared place to define and store the inputs your models use, so training and the live app always calculate them the same way.",
        analogy: "One shared recipe book, so every chef makes the dish the same way.",
        example: "A delivery app's “orders in the last hour” is worked out once, and used everywhere.",
        steps: [
          "The team defines each input once, like “orders in the last 7 days”.",
          "A pipeline works them out and saves the history, for training.",
          "The latest values are copied somewhere fast, for the live app.",
          "Training reads the history and the live model reads the latest values, using the same definitions.",
        ],
      },
      {
        name: "Experiment Tracking",
        desc: "Automatically recording every training run: the settings, the results and the model, so you can compare them and repeat the best one.",
        analogy: "A lab notebook. Every experiment, every setting, every result, written down.",
        example: "Three data scientists try 200 versions in a month, and can still find the best one in seconds.",
        steps: [
          "The training script starts a run and records its settings.",
          "While it trains, it records how well it's doing.",
          "At the end, it saves the model and its charts with the run.",
          "You compare runs side by side, and pick the best.",
        ],
      },
      {
        name: "Training Pipeline",
        desc: "An automatic, repeatable series of steps that turns fresh data into a tested model, with no manual work.",
        analogy: "A factory production line. Same steps, same order, every time.",
        example: "Every Sunday, a pipeline retrains a recommendation model on last week's data.",
        steps: [
          "Each step runs on its own: check the data, prepare it, train, test.",
          "The pipeline runs them in order, passing results from one to the next.",
          "It can start on a schedule, when new data arrives, or when the code changes.",
          "If the new model is good enough, it's saved to the model registry.",
        ],
      },
      {
        name: "Model Registry",
        desc: "A catalogue of every model version, showing which one is live, which are being tested, and how each one was made.",
        analogy: "A library catalogue for models. You always know which edition is on the shelf.",
        example: "A new model causes complaints, and the team switches back to the previous version in minutes.",
        steps: [
          "The training pipeline adds each new model version, with its scores and where it came from.",
          "People or automatic checks approve it for testing.",
          "After testing, it's promoted to live. The previous version is kept.",
          "Deployments always use “the live version”, so rolling back just means promoting the old one again.",
        ],
      },
      {
        name: "Model Serving",
        desc: "Putting a trained model to work, so apps can send it questions and get predictions back.",
        analogy: "Opening a kitchen to the public, after perfecting the recipe at home.",
        example: "A card payment checked for fraud in a split second, or overnight scores for every customer.",
        steps: [
          "The model is packaged up with everything it needs to run.",
          "For instant answers, it sits behind a web address that apps can call, and grows when busy.",
          "For big batches, a job scores a whole list at once and saves the results.",
          "Every question and answer is logged, so you can keep an eye on it.",
        ],
      },
      {
        name: "Continuous Training (CT)",
        desc: "Retraining models automatically as new data arrives, and only putting the new one live if it's actually better.",
        analogy: "A sports team that trains every week on recent matches, and only changes the line-up if the new players beat the old.",
        example: "A demand forecast that retrains weekly on new sales data.",
        steps: [
          "Automated tests check the code and the data, with a small practice training run.",
          "The training pipeline itself is deployed to the ML platform.",
          "It retrains on a schedule, or when monitoring spots the data changing.",
          "The new model only replaces the old one if it scores better.",
        ],
      },
      {
        name: "Safe Model Rollout",
        desc: "Introducing a new model gradually and carefully, so if it's worse, only a few people ever notice.",
        analogy: "Trying a new recipe on a few regulars before putting it on the menu for everyone.",
        example: "A new search model runs silently for a week, then goes to 5% of users, then everyone.",
        steps: [
          "Shadow: the new model sees real requests, but its answers aren't used. You just compare them.",
          "Canary: a small share of users, say 5%, get the new model.",
          "A/B test: split users and compare real business results, like clicks or sales.",
          "Promote it if it wins. Switch back straight away if things get worse.",
        ],
      },
      {
        name: "Model Monitoring & Drift",
        desc: "Keeping watch on a live model, to spot when the world has changed and its predictions are getting worse.",
        analogy: "A sat-nav using an old map. It still gives confident directions, just to roads that have changed.",
        example: "A loan model trained before interest rates rose starts seeing very different applicants.",
        steps: [
          "Log what goes in, what comes out, and later what really happened.",
          "Compare today's inputs with the data the model was trained on.",
          "Track how accurate it is, as the real outcomes come in.",
          "Alert when things drift too far, and kick off retraining.",
        ],
      },
      {
        name: "GPUs on Kubernetes",
        desc: "Running machine learning work on shared GPUs, the powerful chips models need, using Kubernetes to share them out fairly.",
        analogy: "A shared, very expensive workshop machine, with a booking system so every team gets a turn.",
        example: "Several teams sharing GPU servers that switch off at night to save money.",
        steps: [
          "NVIDIA's GPU Operator sets up the servers so Kubernetes can see their GPUs.",
          "A job asks for a GPU, and Kubernetes puts it on a server with one free.",
          "A queue lines up training jobs fairly between teams.",
          "Extra GPU servers are added when jobs are waiting, and removed when idle.",
        ],
      },
      {
        name: "LLMOps",
        desc: "Running AI chatbots and assistants reliably in production: managing prompts, testing answers, adding safety checks and watching costs.",
        analogy: "Managing a very capable new employee: clear instructions, regular checks, and some rules they can't break.",
        example: "A support chatbot whose prompt change starts promising refunds, caught by tests before it goes live.",
        steps: [
          "Keep prompts and settings in version control, and review changes like code.",
          "Run a set of test questions on every change to catch anything that got worse.",
          "Add safety checks: block harmful requests and answers, and hide private data.",
          "Track every live conversation to watch quality, speed and cost.",
        ],
      },
    ],
  },
  {
    slug: "aiops",
    label: "AIOps",
    intro:
      "AIOps uses machine learning to help the people who keep systems running. It cuts down the flood of alerts, spots problems early and points to what probably caused them. It doesn't replace the team. It gives them a head start.",
    items: [
      {
        name: "What is AIOps",
        desc: "Using machine learning to help operations teams find, understand and fix problems faster, especially when there's too much data for people to read.",
        analogy: "A smart assistant in a control room, who watches every screen and taps you on the shoulder when something matters.",
        example: "A team getting 3,000 alerts a day sees about 40 grouped incidents instead, each with a likely cause.",
        steps: [
          "Collect: bring metrics, logs, traces, events and deployments together in one place.",
          "Spot: learn what normal looks like, and flag what isn't.",
          "Explain: group related alerts and point to the likely cause.",
          "Act: tell the right team, with context, or run a fix automatically.",
        ],
      },
      {
        name: "Anomaly Detection",
        desc: "Learning what normal looks like for each moment of the day and week, and flagging anything unusual.",
        analogy: "A neighbour who knows your street so well they notice the one car that doesn't belong.",
        example: "Checkout errors jump on a quiet Sunday morning, well below any fixed alarm, and still get caught.",
        steps: [
          "It studies weeks of history for a number, like visitors per second.",
          "It learns the patterns: daily peaks, quiet weekends, end-of-month rushes.",
          "It draws an expected range for every moment.",
          "When the real number goes outside that range for long enough, it raises an alert.",
        ],
      },
      {
        name: "Dynamic Thresholds",
        desc: "Alert limits that move with the time of day and day of week, instead of one fixed number.",
        analogy: "A speed limit that's lower outside schools at home time, and higher on the open road.",
        example: "Traffic is ten times higher at lunchtime than at 4am, so one fixed alert limit doesn't make sense.",
        steps: [
          "A fixed limit, like “processor over 80%”, fires every busy lunchtime and misses problems at night.",
          "A dynamic limit is worked out from history, for each hour and each day.",
          "It alerts on how far something is from normal, not on the number itself.",
          "You can make each one more or less sensitive.",
        ],
      },
      {
        name: "Alert Correlation & Noise Reduction",
        desc: "Grouping the flood of alerts from one problem into a single incident, so the on-call person isn't buried.",
        analogy: "Hearing one fire alarm, instead of every smoke detector in the building shouting at you separately.",
        example: "A database fails and 80 alerts fire across 15 services, but only one incident pages one person.",
        steps: [
          "A database slows down, and 200 alerts fire from every service that uses it.",
          "Duplicates and repeats are removed.",
          "Alerts that happened together, on connected services, are grouped.",
          "The on-call engineer gets one incident, listing everything affected.",
        ],
      },
      {
        name: "Root Cause Analysis",
        desc: "Working out what actually started a problem, not just everything it affected.",
        analogy: "A detective following the clues back to where it all began.",
        example: "Checkout is slow, and the tool points to a payment service update ten minutes earlier.",
        steps: [
          "Build a live map of which services talk to which.",
          "Look at which part went wrong first.",
          "Check what changed just before: updates, settings, scaling.",
          "List the likely causes, with the evidence for each.",
        ],
      },
      {
        name: "Change Intelligence",
        desc: "Keeping a record of every change, and showing it right next to your charts, because most problems start with a change.",
        analogy: "When the car starts making a noise, the first question is: what did the mechanic just do?",
        example: "Errors jump at 14:05, a marker shows a settings change at 14:03, and undoing it fixes everything.",
        steps: [
          "Every release or settings change sends a note.",
          "Those notes show up on the same charts as your numbers and alerts.",
          "When a problem starts, recent changes to the affected services are highlighted.",
          "Teams can undo the suspect change in one click.",
        ],
      },
      {
        name: "Log Pattern Analysis",
        desc: "Grouping millions of log lines into a handful of patterns, so you can see what's new or unusual at a glance.",
        analogy: "Sorting a mountain of post into piles by type, so the one strange letter stands out.",
        example: "After a release, a brand new error pattern appears 50,000 times an hour and leads straight to the bug.",
        steps: [
          "The changing bits of each line, like IDs, numbers and times, are hidden.",
          "Lines that now look the same are grouped into one pattern.",
          "Each pattern's count is tracked over time.",
          "A brand new pattern, or a sudden jump in one, gets flagged.",
        ],
      },
      {
        name: "Predictive Analytics",
        desc: "Using trends to predict problems before they happen, like a disk filling up, so you can fix them in daylight.",
        analogy: "A weather forecast. You take an umbrella before it rains, not after.",
        example: "A forecast says the database disk fills up next Thursday, so it's expanded on Tuesday.",
        steps: [
          "Collect long-term history: disk, memory, traffic, cost.",
          "Find the trend, and the regular ups and downs.",
          "Carry it forward, for example: “disk full in 4 days”.",
          "Alert or add capacity in advance, during the day, not at 3am.",
        ],
      },
      {
        name: "Automated Remediation",
        desc: "Letting the system fix common, well-understood problems by itself, with safety limits and a person to call if it doesn't work.",
        analogy: "A thermostat. It fixes the temperature itself, and only calls a person if the boiler breaks.",
        example: "A worker that sometimes leaks memory is restarted automatically, and a ticket is opened.",
        steps: [
          "Pick a common, low-risk problem that has a known fix.",
          "Write the fix as a tested script, kept in version control.",
          "Run it automatically when the matching alert fires, with limits on how often.",
          "Record everything, and call a person if the fix doesn't work.",
        ],
      },
      {
        name: "AI Ops Assistants",
        desc: "AI assistants you can ask questions in plain English, which look through your monitoring and runbooks and summarise what's going on.",
        analogy: "A colleague who's read every runbook and can check every dashboard in seconds.",
        example: "An on-call engineer asks “why is checkout slow?” and gets a summary of alerts, changes and a matching runbook.",
        steps: [
          "You ask a question, like “why is checkout slow?”",
          "The assistant checks your numbers, logs, traces and recent changes.",
          "It looks through runbooks and past incidents for similar cases.",
          "It sums up what it found and suggests next steps, which a person approves.",
        ],
      },
    ],
  },
];

/** Foundations written as lesson packs (src/data/lessons) come first. */
export const topicCategories: TopicCategory[] = [...lessonPacks.map((p) => p.category), ...coreCategories];

// Topic names key the videos and scripts, so they must be unique across categories.
const seen = new Set<string>();
for (const item of topicCategories.flatMap((c) => c.items)) {
  if (seen.has(item.name)) throw new Error(`topics: duplicate topic name "${item.name}"`);
  seen.add(item.name);
}
