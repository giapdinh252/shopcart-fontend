const COLOR_MAPPINGS = [
  { keywords: ["đen", "black"], className: "bg-gray-900" },
  {
    keywords: ["trắng", "white"],
    className: "bg-white",
  },
  { keywords: ["đỏ", "red"], className: "bg-red-500" },
  { keywords: ["xanh dương", "blue", "sky", "navy"], className: "bg-blue-500" },
  { keywords: ["xanh lá", "green", "mint"], className: "bg-green-500" },
  { keywords: ["xanh ngọc", "teal", "cyan"], className: "bg-teal-500" },
  { keywords: ["hồng", "pink", "rose"], className: "bg-pink-400" },
  { keywords: ["tím", "purple", "violet"], className: "bg-purple-500" },
  { keywords: ["vàng", "yellow", "gold"], className: "bg-yellow-400" },
  { keywords: ["cam", "orange"], className: "bg-orange-500" },
  { keywords: ["nâu", "brown", "beige", "kem"], className: "bg-amber-800" },
  { keywords: ["xám", "gray", "grey", "space gray", "bạc", "silver"], className: "bg-gray-400" },
];

export const getColorClass = (colorName?: string): string => {
  if (!colorName) return "bg-gray-300";
  const name = colorName.toLowerCase();

  const matched = COLOR_MAPPINGS.find((item) =>
    item.keywords.some((keyword) => name.includes(keyword)),
  );

  return matched ? matched.className : "bg-gray-300";
};
