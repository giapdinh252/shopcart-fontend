import type { CreateAddressPayload } from "@/app/models/UserModel";
import { TextField } from "./FormControls";

type Address = Omit<CreateAddressPayload, "isDefault">;
const fields = [
  ["receiverName", "Họ tên người nhận", "name"],
  ["phoneNumber", "Số điện thoại", "tel"],
  ["province", "Tỉnh / Thành phố", "address-level1"],
  ["district", "Quận / Huyện", "address-level2"],
  ["ward", "Phường / Xã", "address-level3"],
  ["detailAddress", "Địa chỉ chi tiết", "street-address"],
] as const;

function addressFieldId(prefix: string, key: keyof Address) {
  return `${prefix}-${key}`;
}

export function focusMissingAddressField(prefix: string, value: Address) {
  const missing = fields.find(([key]) => !value[key].trim());
  if (!missing) return false;
  document.getElementById(addressFieldId(prefix, missing[0]))?.focus();
  return true;
}

export function AddressFields({ prefix, value, onChange, showErrors }: {
  prefix: string;
  value: Address;
  onChange: (key: keyof Address, value: string) => void;
  showErrors: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(([key, label, autoComplete]) => (
        <TextField key={key} id={addressFieldId(prefix, key)} label={`${label}*`} required
          autoComplete={`shipping ${autoComplete}`} type={key === "phoneNumber" ? "tel" : "text"}
          className={key === "detailAddress" ? "sm:col-span-2" : undefined}
          value={value[key]} onChange={(event) => onChange(key, event.target.value)}
          error={showErrors && !value[key].trim() ? `Vui lòng nhập ${label.toLowerCase()}.` : undefined} />
      ))}
    </div>
  );
}
