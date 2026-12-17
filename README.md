# 记忆唱片

[打开网页](https://huanggedv.github.io/memory-record-web/) · [原项目](https://github.com/Huanggedv/memory-record)

158 张黑白照片，17 张原版专辑封面。全屏画面无文字、按钮和声音。

- 轻点屏幕切换照片。0.9 秒内连点三下，前两下照常换图，第三下抽一张专辑封面。再点一下返回唱片。
- 手机长按图片、电脑右键点击图片，可通过浏览器菜单保存 PNG。透明底唱片为 1200 × 1200，封面为原图尺寸。
- 电脑也可以用左右方向键翻页，空格或回车模拟轻点，Esc 退出封面。

## 替换素材

照片放在 `assets/photos/`，方形封面放在 `assets/covers/`。在 `catalog.js` 中填写对应的文件名，大小写须与文件一致。两个列表都至少保留一项。

```js
const catalog = {
  photos: ["beach.png", "birthday.png"],
  covers: ["summer.png", "night.png"]
};
```

`art.js` 负责绘制唱片，`markers` 中的位置坐标相对照片裁切区域，`focus` 控制水平裁切。交互逻辑位于 `app.js`。

## 本地预览

在仓库根目录启动静态服务，然后打开 [本地网页](http://127.0.0.1:8080/)。

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

GitHub Pages 从 `main` 分支根目录发布。
