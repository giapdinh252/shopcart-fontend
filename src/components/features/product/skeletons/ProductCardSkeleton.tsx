export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col space-y-3 bg-surface p-3 rounded-card border border-line animate-pulse">
      {/* Khung ảnh sản phẩm (Giữ tỷ lệ vuông hoặc tùy ý) */}
      <div className="w-full aspect-square rounded-control bg-surface-inset" />

      {/* Tên danh mục hoặc thương hiệu nhỏ */}
      <div className="h-3 bg-surface-inset rounded-control w-1/3" />

      {/* Tên sản phẩm (2 dòng giả lập) */}
      <div className="space-y-2">
        <div className="h-4 bg-surface-inset rounded-control w-full" />
        <div className="h-4 bg-surface-inset rounded-control w-2/3" />
      </div>

      {/* Giá tiền và Nút thêm vào giỏ hàng */}
      <div className="flex items-center justify-between pt-2">
        <div className="h-5 bg-surface-inset rounded-control w-1/4" />
        <div className="h-8 w-8 bg-surface-inset rounded-pill" />
      </div>
    </div>
  );
}
