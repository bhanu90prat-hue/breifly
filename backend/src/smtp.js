import net from "node:net";
import tls from "node:tls";

function readReply(socket, state) {
  return new Promise((resolve, reject) => {
    const onData = (chunk) => {
      state.buffer += chunk.toString();
      if (state.buffer.includes("\r\n")) {
        const parts = state.buffer.split("\r\n");
        const complete = parts.slice(0, -1);
        const last = complete[complete.length - 1];
        if (last && /^\d{3} /.test(last)) {
          socket.off("data", onData);
          state.buffer = parts[parts.length - 1];
          resolve({ code: parseInt(last.slice(0, 3), 10), text: complete.join("\n") });
        }
      }
    };
    const onError = (err) => {
      socket.off("data", onData);
      socket.off("error", onError);
      reject(err);
    };
    socket.on("data", onData);
    socket.on("error", onError);
  });
}

async function command(socket, state, line, expected) {
  socket.write(line + "\r\n");
  const reply = await readReply(socket, state);
  if (expected && !expected.includes(reply.code)) {
    throw new Error(`SMTP ${line.split(" ")[0]} failed: ${reply.code} ${reply.text}`);
  }
  return reply;
}

export async function sendMail({ host, port, secure, user, pass, from, to, subject, text }) {
  const sock = secure ? tls.connect({ host, port, rejectUnauthorized: true }) : net.connect(port, host);
  const state = { buffer: "" };

  const timeout = setTimeout(() => {
    sock.destroy(new Error("SMTP connection timed out"));
  }, 15000);

  try {
    await new Promise((resolve, reject) => {
      sock.once("connect", resolve);
      sock.once("secureConnect", resolve);
      sock.once("error", reject);
    });
  } catch (err) {
    clearTimeout(timeout);
    sock.destroy();
    throw err;
  }

  try {
    let reply = await readReply(sock, state);
    if (![220].includes(reply.code)) {
      throw new Error(`SMTP greeting failed: ${reply.code} ${reply.text}`);
    }

    if (!secure && port === 587) {
      reply = await command(sock, state, "EHLO briefly.local", [250]);
      const capabilities = reply.text.toUpperCase();
      if (capabilities.includes("STARTTLS")) {
        await command(sock, state, "STARTTLS", [220]);
        await new Promise((resolve, reject) => {
          const tlsSock = tls.connect({ socket: sock, rejectUnauthorized: false });
          tlsSock.once("secureConnect", resolve);
          tlsSock.once("error", reject);
        });
      }
    }

    await command(sock, state, "EHLO briefly.local", [250]);

    if (user && pass) {
      let auth = null;
      auth = await command(sock, state, `AUTH PLAIN ${Buffer.from(`\u0000${user}\u0000${pass}`).toString("base64")}`, [235]).catch(() => null);
      if (!auth) {
        const login1 = await command(sock, state, "AUTH LOGIN", [334]).catch(() => null);
        if (login1) {
          await command(sock, state, Buffer.from(user).toString("base64"), [334]);
          await command(sock, state, Buffer.from(pass).toString("base64"), [235]);
        }
      }
    }

    await command(sock, state, `MAIL FROM:<${from}>`, [250]);
    await command(sock, state, `RCPT TO:<${to}>`, [250, 251]);

    await command(sock, state, "DATA", [354]);
    const messageId = `<${Date.now()}.${Math.random().toString(16).slice(2)}@briefly.local>`;
    const message = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: ${messageId}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      text,
    ].join("\r\n");
    sock.write(message.replace(/^\./gm, "..") + "\r\n.\r\n");
    await readReply(sock, state);

    await command(sock, state, "QUIT", [221]);
  } finally {
    clearTimeout(timeout);
    sock.destroy();
  }
}

export function contactMailConfig() {
  const host = process.env.SMTP_HOST;
  if (!host || !process.env.CONTACT_NOTIFY_EMAIL) return null;
  return {
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true" || Number(process.env.SMTP_PORT || 587) === 465,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@briefly.app",
    to: process.env.CONTACT_NOTIFY_EMAIL,
  };
}
