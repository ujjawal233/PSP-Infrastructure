const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const projectDirectory = __dirname;
const dataFile = path.resolve(
  process.env.DATA_FILE || path.join(projectDirectory, "user.json"),
);
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || "https://ujjawal233.github.io")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
fs.mkdirSync(path.dirname(dataFile), { recursive: true });
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]\n");
}
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

function allowApiOrigin(request, response) {
  const origin = request.headers.origin;
  if (!origin) {
    return true;
  }
  if (!allowedOrigins.has(origin)) {
    return false;
  }

  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Vary", "Origin");
  return true;
}

function validateEnquiry(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "Please provide valid enquiry details.";
  }

  const fields = ["name", "email", "phone", "service", "message"];
  if (fields.some((field) => typeof value[field] !== "string")) {
    return "Please provide valid enquiry details.";
  }

  const enquiry = Object.fromEntries(
    fields.map((field) => [field, value[field].trim()]),
  );

  if (
    !enquiry.name ||
    enquiry.name.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) ||
    enquiry.email.length > 254 ||
    enquiry.phone.length > 40 ||
    enquiry.service.length > 80 ||
    !enquiry.message ||
    enquiry.message.length > 5000
  ) {
    return "Check the required fields and their length, then try again.";
  }

  return enquiry;
}

async function receiveEnquiry(request, response) {
  if (!request.headers["content-type"]?.toLowerCase().includes("application/json")) {
    sendJson(response, 415, { message: "Please submit the enquiry as JSON." });
    return;
  }

  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body, "utf8") > 16 * 1024) {
      sendJson(response, 413, { message: "The enquiry is too large." });
      return;
    }
  }

  let input;
  try {
    input = JSON.parse(body);
  } catch {
    sendJson(response, 400, { message: "The enquiry data is not valid JSON." });
    return;
  }

  const enquiry = validateEnquiry(input);
  if (typeof enquiry === "string") {
    sendJson(response, 400, { message: enquiry });
    return;
  }

  const savedEnquiry = {
    ...enquiry,
    submittedAt: new Date().toISOString(),
  };

  try {
    const enquiries = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    if (!Array.isArray(enquiries)) {
      throw new Error("user.json must contain a JSON array.");
    }
    enquiries.push(savedEnquiry);
    fs.writeFileSync(dataFile, `${JSON.stringify(enquiries, null, 2)}\n`);
  } catch (error) {
    console.error("Could not save contact enquiry:", error);
    sendJson(response, 500, { message: "Unable to save your enquiry right now." });
    return;
  }

  sendJson(response, 201, { message: "Enquiry submitted successfully." });
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400);
    response.end("Bad request");
    return;
  }

  if (pathname === "/api/enquiries") {
    if (!allowApiOrigin(request, response)) {
      sendJson(response, 403, { message: "This website is not allowed to submit enquiries." });
      return;
    }
    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      return;
    }
    if (request.method !== "POST") {
      sendJson(response, 405, { message: "Use POST to submit an enquiry." });
      return;
    }
    await receiveEnquiry(request, response);
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405);
    response.end("Method not allowed");
    return;
  }

  const filePath = path.resolve(
    projectDirectory,
    `.${pathname === "/" ? "/index.html" : pathname}`,
  );
  if (
    !filePath.startsWith(`${projectDirectory}${path.sep}`) ||
    path.extname(filePath).toLowerCase() === ".json" ||
    filePath === path.join(projectDirectory, "server.js")
  ) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500);
      response.end(error.code === "ENOENT" ? "Not found" : "Unable to read file");
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  });
});

server.listen(port, () => {
  console.log(`PSP Infrastructure website running at http://localhost:${port}`);
});
