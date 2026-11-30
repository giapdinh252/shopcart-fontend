import { getAttributeLabel } from "@/utils/productHelper";

interface ProductSpecificationsProps {
  title?: string;
  attributes?: Record<string, unknown>;
  categoryName?: string;
  specs?: string[];
}

const DEFAULT_SPECS = [
  "Thông tin chi tiết sản phẩm đang được cập nhật",
  "Vui lòng liên hệ cửa hàng để biết thêm chi tiết",
];

export function ProductSpecifications({
  title,
  attributes,
  categoryName,
  specs,
}: ProductSpecificationsProps) {
  const entries = Object.entries(attributes || {}).filter(
    ([, v]) => v !== null && v !== undefined && v !== "",
  );

  const heading =
    title || (categoryName ? `Thông số kỹ thuật (${categoryName})` : "Thông số kỹ thuật");

  // Nếu có attributes động từ API -> render bảng
  if (entries.length > 0) {
    return (
      <section className="mt-16 pt-10 border-t border-gray-200">
        <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
          {heading}
        </h2>
        <div className="overflow-hidden rounded-2xl border border-gray-200">
          <table className="w-full text-sm">
            <tbody>
              {entries.map(([key, value], index) => (
                <tr
                  key={key}
                  className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                >
                  <td className="px-4 py-3 font-semibold text-gray-900 w-1/3 align-top">
                    {getAttributeLabel(key)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {Array.isArray(value) ? value.join(", ") : String(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  // Fallback list cũ
  const list = specs || DEFAULT_SPECS;
  return (
    <section className="mt-16 pt-10 border-t border-gray-200">
      <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
        {heading}
      </h2>
      <ul className="text-sm text-gray-600 space-y-2">
        {list.map((item, index) => (
          <li key={index} className="flex items-start gap-2">
            <span>•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
