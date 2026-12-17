// 文件从 1 开始连续编号。也可以直接改为文件名数组，例如 ["海边.png", "生日.png"]。
const catalog = {
  photos: Array.from({ length: 158 }, (_, i) => (i + 1) + ".webp"),
  covers: Array.from({ length: 17 }, (_, i) => (i + 1) + ".jpg")
};
