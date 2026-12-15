// Minimal SMTP sender for the website forms. No dependencies, works on old Node versions.
// Supports port 465 (TLS from the start) and 587/25 (upgrades with STARTTLS), with AUTH PLAIN.
'use strict';

const net = require('net');
const tls = require('tls');
const os = require('os');
const crypto = require('crypto');

const noBreaks = (s) => String(s).replace(/[\r\n]+/g, ' ').trim();
// RFC 2047 encoding so non-English subjects and names arrive intact
// (split into short pieces, as mail servers limit header line length)
const encodeWord = (s) => {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const chars = Array.from(s);
  const parts = [];
  for (let i = 0; i < chars.length; i += 30) parts.push(`=?UTF-8?B?${Buffer.from(chars.slice(i, i + 30).join(''), 'utf8').toString('base64')}?=`);
  return parts.join('\r\n ');
};

function buildMessage({ from, fromName, to, replyTo, subject, text }) {
  const body = String(text).replace(/\r?\n/g, '\r\n'); // sent as base64, so no line can start with a dot
  const b64 = Buffer.from(body, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n');
  const host = from.split('@')[1] || 'localhost';
  return [
    `From: ${fromName ? `"${encodeWord(noBreaks(fromName).replace(/"/g, ''))}" ` : ''}<${from}>`,
    `To: <${to}>`,
    replyTo ? `Reply-To: <${replyTo}>` : null,
    `Subject: ${encodeWord(noBreaks(subject))}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${crypto.randomBytes(12).toString('hex')}@${host}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64,
  ].filter((l) => l !== null).join('\r\n');
}

function sendMail(opts, msg) {
  const port = Number(opts.port || 465);
  // On the same machine (localhost) the certificate is issued for the public name, not "localhost",
  // and the connection never leaves the server, so the name check is skipped only there.
  const local = /^(localhost|127\.0\.0\.1|::1)$/i.test(opts.host);
  const tlsExtra = local ? { rejectUnauthorized: false } : {};
  const timeoutMs = opts.timeout || 20000;
  return new Promise((resolve, reject) => {
    let socket;
    let buffer = '';
    let waiter = null;
    let done = false;

    const finish = (err) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (socket) socket.destroy();
      if (err) reject(err); else resolve();
    };
    const timer = setTimeout(() => finish(new Error('SMTP timeout')), timeoutMs);

    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      // A reply is complete when a line has "NNN " (space after the code)
      const lines = buffer.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          const reply = lines.slice(0, i + 1).join('\n');
          buffer = lines.slice(i + 1).join('\r\n');
          const w = waiter; waiter = null;
          if (w) w(reply);
          return;
        }
      }
    };
    const read = () => new Promise((res) => { waiter = res; });
    const expect = async (codes) => {
      const reply = await read();
      if (!codes.includes(reply.slice(0, 3))) throw new Error(`SMTP error: ${reply.split('\n').pop()}`);
      return reply;
    };
    const cmd = (line, codes) => { socket.write(`${line}\r\n`); return expect(codes); };
    const attach = (s) => { socket = s; s.on('data', onData); s.on('error', finish); };

    (async () => {
      const name = os.hostname() || 'localhost';
      if (port === 465) {
        attach(tls.connect(Object.assign({ host: opts.host, port, servername: local ? undefined : opts.host }, tlsExtra)));
      } else {
        attach(net.connect({ host: opts.host, port }));
      }
      await expect(['220']);
      let ehlo = await cmd(`EHLO ${name}`, ['250']);
      if (port !== 465 && /STARTTLS/i.test(ehlo)) {
        await cmd('STARTTLS', ['220']);
        const plain = socket;
        plain.removeListener('data', onData);
        attach(tls.connect(Object.assign({ socket: plain, servername: local ? undefined : opts.host }, tlsExtra)));
        ehlo = await cmd(`EHLO ${name}`, ['250']);
      }
      if (opts.user) {
        const token = Buffer.from(`\0${opts.user}\0${opts.pass}`, 'utf8').toString('base64');
        await cmd(`AUTH PLAIN ${token}`, ['235']);
      }
      await cmd(`MAIL FROM:<${msg.from}>`, ['250']);
      await cmd(`RCPT TO:<${msg.to}>`, ['250', '251']);
      await cmd('DATA', ['354']);
      await cmd(`${buildMessage(msg)}\r\n.`, ['250']);
      socket.write('QUIT\r\n');
      finish();
    })().catch(finish);
  });
}

module.exports = { sendMail };
