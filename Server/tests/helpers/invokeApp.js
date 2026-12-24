import { PassThrough } from "node:stream";
import { EventEmitter } from "node:events";

/**
 * Invokes an Express app in-process without opening TCP sockets.
 */
export const invokeApp = async (app, urlPath, { method = "GET", headers = {}, body = null } = {}) => {
    const reqInit = { method, headers: { ...headers } };
    let serializedBody = body;

    if (
        body !== null &&
        body !== undefined &&
        !(body instanceof FormData) &&
        typeof body === "object" &&
        !Buffer.isBuffer(body)
    ) {
        serializedBody = JSON.stringify(body);
        if (!reqInit.headers["content-type"] && !reqInit.headers["Content-Type"]) {
            reqInit.headers["content-type"] = "application/json";
        }
    }

    if (serializedBody !== null && serializedBody !== undefined) {
        reqInit.body = serializedBody;
    }

    const webReq = new Request(`http://localhost${urlPath}`, reqInit);
    const rawBuffer = serializedBody ? Buffer.from(await webReq.arrayBuffer()) : Buffer.alloc(0);

    const socket = new EventEmitter();
    socket.remoteAddress = "127.0.0.1";
    socket.destroyed = false;
    socket.writable = true;
    socket.readable = true;
    socket.finished = false;
    socket.resume = () => {};
    socket.pause = () => {};

    const req = new PassThrough({ autoDestroy: false });
    req._read = () => {};
    req.socket = socket;
    req.connection = socket;
    req.complete = false;
    req.url = urlPath;
    req.originalUrl = urlPath;
    req.method = method;
    req.headers = Object.fromEntries(webReq.headers.entries());
    if (rawBuffer.length > 0 && !req.headers["content-length"]) {
        req.headers["content-length"] = String(rawBuffer.length);
    }

    process.nextTick(() => {
        if (rawBuffer.length > 0) {
            req.push(rawBuffer);
        }
        req.push(null);
        req.complete = true;
    });

    return new Promise((resolve, reject) => {
        const chunks = [];
        const resHeaders = {};
        const res = new EventEmitter();
        res.statusCode = 200;
        res.locals = {};
        res.setHeader = (k, v) => {
            resHeaders[k.toLowerCase()] = v;
        };
        res.getHeader = (k) => resHeaders[k.toLowerCase()];
        res.removeHeader = (k) => {
            delete resHeaders[k.toLowerCase()];
        };
        res.getHeaders = () => ({ ...resHeaders });
        res.writeHead = (status, hdrs = {}) => {
            res.statusCode = status;
            Object.entries(hdrs).forEach(([k, v]) => res.setHeader(k, v));
            return res;
        };
        res.write = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            return true;
        };
        res.end = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            res.finished = true;
            const text = Buffer.concat(chunks).toString("utf8");
            resolve({
                status: res.statusCode,
                headers: resHeaders,
                json: async () => JSON.parse(text),
                text: async () => text
            });
        };

        try {
            app(req, res);
        } catch (err) {
            reject(err);
        }
    });
};
