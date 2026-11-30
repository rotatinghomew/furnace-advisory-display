# 炉况建议终端联调

使用 Node.js 22。仓库数据用于本地合成联调。

`materials/line.json` 记录产线调度、设备、工艺版本与建议原文。站点代号 east 和 west 对应独立接收端。

运行已有资料与接口检查：

```sh
npm test
```

`node sink.mjs 7801 /tmp/east-screen.json` 启动东屏接收端，西屏使用另一个端口及状态文件。先将产品交出的显示负载以 `POST /records` 交给它。提交为含 `id` 和 `payload` 的 JSON，`GET /receipts/{id}` 返回该屏自己的受理记录。显示控制接口为 `PUT /displays/{heat}`，数据含已接收的 `id`，值为空时表示清屏。可含 RFC 3339 格式的显示截止时间 `until`。 `GET /displays/{heat}` 查询模拟屏此刻采用的提交号及最后一次显示变更。
 
`PUT /lab/mode` 仅用于本机联调，`mode` 可选 `normal`、`unavailable` 或 `drop-after-write`。首项提供正常接收，后两项分别模拟端点不可达和已落盘后连接断开。每块屏独立设置。

设备和登记方的联调密钥由 `node fixture-signing.mjs new 临时目录 主体代号` 创建，`sign` 操作追加本地正文路径后输出签名信封。密钥为 Ed25519，原文、签名使用 Base64url。
