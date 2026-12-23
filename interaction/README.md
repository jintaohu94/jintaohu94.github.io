# 访客互动

手绘双栏和晚霞大图共用一套互动服务。访客无需账号，昵称可不填。留言板支持纯文本留言、逐条回复、点赞和友链申请。每篇文章的讨论区单独列出评论和回复。署名是访客自己填写的，未经身份验证。

## 本机预览

建议用 Node.js 24 或更新版本。在博客根目录执行 `npm start`，或生成静态文件后运行 `npm run preview`。本地接口仅响应来自本机的访问。Windows 的数据文件位于 `%LOCALAPPDATA%\JohnBlog\preview\interaction.sqlite`，其他系统默认在 `~/.local/share/JohnBlog/preview/`。

- 使用 `npm test` 运行隔离测试，检查旧库升级、持久化、点赞、逐篇讨论、回复、分页、重试、隐藏及恢复留言。
- 本机与公开站的留言和统计相互独立。生成网页或发布文章不会同步本机数据库。备份本地留言前，请先关闭所有预览进程，再复制整个预览数据目录。
- 用 `JOHN_PREVIEW_DB=:memory:` 环境变量可启动临时内存数据库，关闭服务后丢弃这次测试的数据。

## 线上维护

当前博客通过 [Cloudflare Workers](https://dash.cloudflare.com/?to=/:account/workers-and-pages) 中的 `john-journal-interactions` 提供服务。前端地址在[主题配置](../themes/jiangpan/_config.yml)中。网页部署和数据存储相互独立。访客浏览、留言和点赞都不使用账号或登录 Cookie。

仅改文章或样式时按平常流程发布即可。更改服务端代码时，先运行 `npm test`，再在原账号用 `npx wrangler@4 deploy --config interaction/wrangler.jsonc --keep-vars` 更新。不要随意更换 Worker 名称、对象类名、对象名称或数据库绑定，以免读到新的空数据库。管理密钥应保留在 Cloudflare Secret 和站主的本地安全存储中。

## 迁移到其他账户或新建副本

[GitHub Pages](https://docs.github.com/zh/pages/getting-started-with-github-pages/what-is-github-pages) 托管静态页面。项目提供一套可单独部署的 [Cloudflare Worker 和 SQLite Durable Object](https://developers.cloudflare.com/durable-objects/get-started/)。可在 Cloudflare 账户中检查资源用量与计费，确认后再部署。以下命令都在博客仓库根目录运行。

1. 检查 [wrangler.jsonc](wrangler.jsonc) 的 `SITE_ORIGIN` 与公开站地址一致，结尾不带斜杠。目前是 `https://jintaohu94.github.io`。
2. 在准备好的 Cloudflare 账户下，用 Wrangler 登录并部署服务。

```sh
npx wrangler@4 login
npx wrangler@4 deploy --config interaction/wrangler.jsonc
npx wrangler@4 secret put MODERATION_KEY --config interaction/wrangler.jsonc
```

3. 最后一条命令提示输入时，用密码管理器生成新的随机管理密钥并保存。仅在服务端使用这个值。不要把它写进仓库、网页或者博客主题。
4. 把输出的 `https://…workers.dev` 域名写进 [主题配置](../themes/jiangpan/_config.yml) 的 `interaction_endpoint`，末尾不加斜杠或 `/api`。更换域名不会自动迁移数据库。先检查新服务的 `/api/messages` 是否返回 JSON，再更新前端。
5. 运行 `npm test` 和 `npm run build`，检查后再按博客的发布流程更新站点。

## 留言板

- 每条留言和回复都可以继续回复。回复显示在原留言下方，回复其他人的回复时会标出对方的昵称和编号。主留言每页 10 条，默认附带最近 3 条回复，点击「查看更早的回复」可以往前翻。列表标题旁的数字只计算主留言。
- 旧版 `GET /api/messages` 仍只列出主留言。新版通过只读的 `POST /api/messages/list` 发送浏览器随机标识 `visitor`，避免把标识放到网址中。可带主留言编号 `thread` 获取这一组回复，用 `before` 分页。`POST /api/messages` 提交时可用 `replyTo` 指定回复对象，带 `visitor` 时返回刚发表的内容和所属主留言编号。
- `POST /api/messages/like` 接收编号 `id`、`visitor` 和布尔值 `liked`。同一浏览器对同一条消息重复提交相同状态只计一次。留言红心与页脚全站红心分开计数，浏览器清除数据或更换后无法识别之前的点赞。
- 首次升级会增加可为空的 `guest_root` 字段、查询索引和 `message_hearts` 表。原有留言编号不变。通过管理工具隐藏主留言会连同整组回复一起隐藏，恢复时会保留各回复自己的隐藏状态。单独隐藏某条回复后，其他人回复它的内容仍在，但不再显示被隐藏者的昵称。

## 文章讨论

- 讨论区使用 `/api/discussions`，GET 查询和 POST 请求体里的 `post` 均为文章规范网址的路径，例如 `/2023/10/19/SLM_2/`。昵称可选，`replyTo` 只能指向同篇可见评论。列表按最新时间倒序，每页 10 条，用 `before` 获取更早的评论。
- 评论最多 2,000 个字符，数据库保存 Markdown 源文。编辑器预览和已发布评论按需加载本站的 Markdown-it 和 KaTeX。支持代码、强调、引用、链接及行内和独立公式。禁用原始 HTML、外部图片加载和需要信任的公式指令。
- 首次升级时为 `messages` 增加 `post` 和 `reply_to` 字段。旧留言的文章路径为空，内容、编号、隐藏状态和计数保留。即使旧留言里提到文章标题，也保留在留言板，不猜测归属。以后发布文章不需要单独注册讨论区。
- 文章评论和留言板共用编号与 `/api/moderate`。隐藏原评论后，它的回复仍可见，引用中的原文和昵称不再返回。恢复后重新显示引用。回退服务时请保留按 `post` 过滤的逻辑，避免旧版查询把评论混入留言板。

## 数据和管理

- 浏览数按页面加载计数，刷新增加一次，404 页不计入。同一个加载事件的编号保留十分钟，避免重试重复计数。
- 页脚红心为全站计数。浏览器分别为页脚和留言板保存随机标识，服务端只记录点赞标识的加盐摘要。再次点击可取消。
- 展示的留言包含昵称、正文、时间和编号。留言板每条最多 300 个字符，所有昵称最多 20 个字符。服务设置同一来源的提交频率限制和重复内容检查。限流存储使用加盐摘要，过期记录随下次写入清理。浏览器来源检查可减少误提交，公开接口仍需留意垃圾留言。
- 管理端可按页面显示的 `#编号` 隐藏或恢复留言。通过受信任的 HTTP 客户端对服务的 `/api/moderate` 发送 POST，内容类型为 `application/json`，以 `Authorization: Bearer` 传入管理密钥。示例请求体 `{"id":12,"hidden":true}` 隐藏第 12 条留言。把 `hidden` 改为 `false` 即可恢复。服务未设置密钥时不接受管理请求。管理接口仅供服务器或命令行调用，网页中不提供密钥输入框。
