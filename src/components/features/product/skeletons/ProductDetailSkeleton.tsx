export function ProductDetailSkeleton() {
  return (
    <div className="page-container py-8 animate-pulse">
      {/* Breadcrumb giả lập */}
      <div className="h-4 bg-surface-inset rounded-control w-48 mb-8" />

      {/* Grid 2 cột (Trái: Ảnh - Phải: Thông tin) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* --- CỘT TRÁI: Gallery ảnh sản phẩm --- */}
        <div className="space-y-4">
          {/* Ảnh lớn chính */}
          <div className="w-full aspect-square rounded-panel bg-surface-inset" />

          {/* Thanh thumbnail nhỏ bên dưới */}
          <div className="flex gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-20 h-20 rounded-control bg-surface-inset flex-shrink-0"
              />
            ))}
          </div>
        </div>

        {/* --- CỘT PHẢI: Thông tin chi tiết sản phẩm --- */}
        <div className="space-y-6">
          {/* Tiêu đề sản phẩm */}
          <div className="space-y-2">
            <div className="h-8 bg-surface-inset rounded-control w-3/4" />
            <div className="h-4 bg-surface-inset rounded-control w-1/4" />
            <div className="h-4 bg-surface-inset rounded-control w-1/2" />
          </div>

          {/* Đánh giá sao */}
          <div className="h-4 bg-surface-inset rounded-control w-32" />

          <hr className="border-line" />

          {/* Giá tiền */}
          <div className="space-y-2">
            <div className="h-8 bg-surface-inset rounded-control w-1/3" />
            <div className="h-3 bg-surface-inset rounded-control w-2/3" />
          </div>

          <hr className="border-line" />

          {/* Chọn Màu sắc (Color Swatches) */}
          <div className="space-y-3">
            <div className="h-4 bg-surface-inset rounded-control w-20" />
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-pill bg-surface-inset" />
              <div className="w-8 h-8 rounded-pill bg-surface-inset" />
            </div>
          </div>

          {/* Chọn Kích thước (Size Options) */}
          <div className="space-y-3">
            <div className="h-4 bg-surface-inset rounded-control w-24" />
            <div className="flex gap-3">
              <div className="w-12 h-10 rounded-control bg-surface-inset" />
              <div className="w-12 h-10 rounded-control bg-surface-inset" />
              <div className="w-12 h-10 rounded-control bg-surface-inset" />
            </div>
          </div>

          {/* Số lượng & Kho hàng */}
          <div className="flex items-center gap-4 pt-2">
            <div className="h-12 w-32 rounded-control bg-surface-inset" />
            <div className="h-4 bg-surface-inset rounded-control w-40" />
          </div>

          {/* Các nút hành động (Mua ngay / Thêm vào giỏ) */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="h-14 rounded-pill bg-surface-inset" />
            <div className="h-14 rounded-pill bg-surface-inset" />
          </div>
        </div>
      </div>
    </div>
  );
}
