import { Suspense } from "react";
import ProfileView from "@/components/features/profile/ProfileView";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Đang tải hồ sơ...</div>}>
      <ProfileView />
    </Suspense>
  );
}
