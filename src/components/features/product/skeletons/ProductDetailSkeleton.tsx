export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 animate-pulse">
      {/* Breadcrumb giả lập */}
      <div className="h-4 bg-gray-100 rounded w-48 mb-8" />

      {/* Grid 2 cột (Trái: Ảnh - Phải: Thông tin) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* --- CỘT TRÁI: Gallery ảnh sản phẩm --- */}
        <div className="space-y-4">
          {/* Ảnh lớn chính */}
          <div className="w-full aspect-square rounded-3xl bg-gray-100" />

          {/* Thanh thumbnail nhỏ bên dưới */}
          <div className="flex gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0"
              />
            ))}
          </div>
        </div>

        {/* --- CỘT PHẢI: Thông tin chi tiết sản phẩm --- */}
        <div className="space-y-6">
          {/* Tiêu đề sản phẩm */}
          <div className="space-y-2">
            <div className="h-8 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-1/4" />
            <div className="h-4 bg-gray-100 rounded w-1/2" />
          </div>

          {/* Đánh giá sao */}
          <div className="h-4 bg-gray-100 rounded w-32" />

          <hr className="border-gray-100" />

          {/* Giá tiền */}
          <div className="space-y-2">
            <div className="h-8 bg-gray-100 rounded w-1/3" />
            <div className="h-3 bg-gray-100 rounded w-2/3" />
          </div>

          <hr className="border-gray-100" />

          {/* Chọn Màu sắc (Color Swatches) */}
          <div className="space-y-3">
            <div className="h-4 bg-gray-100 rounded w-20" />
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-100" />
              <div className="w-8 h-8 rounded-full bg-gray-100" />
            </div>
          </div>

          {/* Chọn Kích thước (Size Options) */}
          <div className="space-y-3">
            <div className="h-4 bg-gray-100 rounded w-24" />
            <div className="flex gap-3">
              <div className="w-12 h-10 rounded-xl bg-gray-100" />
              <div className="w-12 h-10 rounded-xl bg-gray-100" />
              <div className="w-12 h-10 rounded-xl bg-gray-100" />
            </div>
          </div>

          {/* Số lượng & Kho hàng */}
          <div className="flex items-center gap-4 pt-2">
            <div className="h-12 w-32 rounded-xl bg-gray-100" />
            <div className="h-4 bg-gray-100 rounded w-40" />
          </div>

          {/* Các nút hành động (Mua ngay / Thêm vào giỏ) */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="h-14 rounded-full bg-gray-100" />
            <div className="h-14 rounded-full bg-gray-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
