你这个结果说明一件事：**`global-agent` 对 Node 里内置的 `fetch`（底层是 undici）不生效**，所以它还是在“直连 Google”，然后超时 `ETIMEDOUT`。

要让 **Node 的 fetch 真正走代理**，正确做法是：**给 undici 设置全局 ProxyAgent（global dispatcher）**。

下面给你一套“100% 对症、可直接落地”的做法（也同样适用于 n8n 里调用 Gemini）。

---

## 1）先创建一个“undici 代理注入脚本”

在服务器上创建文件，例如：

```bash
sudo tee /mnt/local/n8n/undici-proxy.js >/dev/null <<'EOF'
/**
 * Force Node.js built-in fetch (undici) to use HTTP(S) proxy.
 * Works for Node 18+ / 20+ / 22+.
 */
const { ProxyAgent, setGlobalDispatcher } = require('undici');

const proxy =
  process.env.HTTPS_PROXY ||
  process.env.https_proxy ||
  process.env.HTTP_PROXY ||
  process.env.http_proxy;

if (!proxy) {
  console.error('[undici-proxy] No proxy env found (HTTPS_PROXY/HTTP_PROXY).');
} else {
  setGlobalDispatcher(new ProxyAgent(proxy));
  console.log('[undici-proxy] Using proxy:', proxy);
}
EOF
```

给它权限（可选）：

```bash
sudo chmod 644 /mnt/local/n8n/undici-proxy.js
```

---

## 2）先在命令行验证：Node fetch 是否已经会走代理

> 这一步不依赖 systemd，先把链路跑通。

```bash
HTTPS_PROXY='http://172.23.192.1:1080' \
NODE_OPTIONS='--require /mnt/local/n8n/undici-proxy.js' \
node -e "fetch('https://generativelanguage.googleapis.com').then(r=>console.log('status',r.status)).catch(e=>console.error('fetch failed',e))"
```

期望输出：

* 先看到：`[undici-proxy] Using proxy: http://172.23.192.1:1080`
* 然后：`status 404`（404 很正常，因为访问的是 `/`）

如果这里还是超时，我再给你下一层排查（但从你 curl 看，代理是通的，这里一般会立刻变 404）。

---

## 3）把这套注入应用到 systemd 的 n8n.service

你当前的 `n8n.service`，把 `[Service]` 里增加/修改为下面这样（只贴关键行，按需合并）：

```ini
[Service]
Type=simple
WorkingDirectory=/mnt/local/n8n

# 代理环境变量（给脚本读取）
Environment="HTTPS_PROXY=http://172.23.192.1:1080"
Environment="HTTP_PROXY=http://172.23.192.1:1080"
Environment="NO_PROXY=127.0.0.1,localhost,::1"

# 关键：让 Node 内置 fetch(undici) 走代理
Environment="NODE_OPTIONS=--require /mnt/local/n8n/undici-proxy.js"

EnvironmentFile=/mnt/local/n8n/.env
ExecStart=/mnt/local/n8n/node_modules/.bin/n8n start

User=hoga
Group=hoga
Restart=on-failure
RestartSec=3
LimitNOFILE=65536
```

然后执行：

```bash
sudo systemctl daemon-reload
sudo systemctl restart n8n
sudo journalctl -u n8n -n 50 --no-pager
```

你应该能在日志里看到我脚本打印的那行：
`[undici-proxy] Using proxy: ...`

---

## 4）为什么你之前的 global-agent 不行？

一句话：**global-agent 主要接管的是 Node 的 http/https 模块**，但 Node 的 `fetch` 用的是 **undici 自己的连接栈**，不会自动走 http/https 的 agent，所以你看到它仍然 `ETIMEDOUT`。

---

## 5）如果你还同时在修 n8n “连接丢失”（WebSocket）

这套 undici 代理注入不会影响你 Nginx 的 WS 配置；它只影响 n8n 进程向外访问（比如 Gemini/OpenAI/外部 HTTP 请求）的出网方式。

---

如果你把第 2 步的输出贴一下（尤其是有没有打印 `[undici-proxy] Using proxy`），我可以立刻判断是：

* 脚本没被加载（NODE_OPTIONS 没生效/路径不对/权限问题），还是
* undici 走了代理但代理策略/ACL 拦了特定域名（少见）。
