// "use client";

// import {
//   useRef,
//   useState,
//   useEffect,
//   MouseEvent as ReactMouseEvent,
// } from "react";
// import {
//   ProductCard,
//   ProductItem,
// } from "@/components/features/product/ProductCard";
// import { useGetBestDealsQuery } from "@/hooks/useProduct";

// export interface DealProductItem extends ProductItem {
//   description?: string;
// }

// const DEALS_PRODUCTS: DealProductItem[] = [
//   {
//     id: "1",
//     name: "HomePod mini",
//     price: 99.0,
//     image: "/images/products/homepod-mini.png",
//     description: "5 Colors Available",
//     rating: 5,
//     reviewsCount: 121,
//   },
//   {
//     id: "2",
//     name: "Instax Mini 9",
//     price: 99.0,
//     image: "/images/products/instax-mini-9.png",
//     description: "Selfie mode and selfie mirror, Macro mode",
//     rating: 5,
//     reviewsCount: 121,
//   },
//   {
//     id: "3",
//     name: "Base Camp Duffel M",
//     price: 159.0,
//     image: "/images/products/base-camp-duffel.png",
//     description: "Color - Summit Gold Swirl - TNF Black",
//     rating: 5,
//     reviewsCount: 121,
//   },
//   {
//     id: "4",
//     name: "Tote Medium",
//     price: 1259.0,
//     image: "/images/products/tote-medium.png",
//     description: "Canvas, full grain leather",
//     rating: 5,
//     reviewsCount: 121,
//   },
//   {
//     id: "5",
//     name: "AirPods Max",
//     price: 549.0,
//     image: "/images/products/homepod-mini.png",
//     description: "Space Gray, Silver, Sky Blue",
//     rating: 5,
//     reviewsCount: 98,
//   },
//   {
//     id: "6",
//     name: "Smart Watch Series 9",
//     price: 399.0,
//     image: "/images/products/instax-mini-9.png",
//     description: "Midnight Aluminum Case",
//     rating: 5,
//     reviewsCount: 230,
//   },
// ];

// export function BestDealsSection() {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const trackRef = useRef<HTMLDivElement>(null);

//   const [scrollProgress, setScrollProgress] = useState(0);
//   const [isDraggingThumb, setIsDraggingThumb] = useState(false);

//   // Kéo chuột trực tiếp trên danh sách sản phẩm
//   const [isDraggingContent, setIsDraggingContent] = useState(false);
//   const [startX, setStartX] = useState(0);
//   const [initialScrollLeft, setInitialScrollLeft] = useState(0);

//   // 1. Cập nhật tiến trình khi container cuộn
//   const updateProgress = () => {
//     if (!containerRef.current) return;
//     const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
//     const maxScroll = scrollWidth - clientWidth;
//     if (maxScroll > 0) {
//       setScrollProgress(scrollLeft / maxScroll);
//     }
//   };

//   // 2. Click hoặc Kéo trên thanh track bar
//   const handleTrackMove = (clientX: number) => {
//     if (!trackRef.current || !containerRef.current) return;
//     const rect = trackRef.current.getBoundingClientRect();
//     const trackWidth = rect.width;
//     const thumbWidth = trackWidth * 0.25; // Thanh trượt dài 25%

//     // Vị trí tâm thumb theo vị trí click/kéo
//     const relativeX = clientX - rect.left - thumbWidth / 2;
//     const maxTrackDistance = trackWidth - thumbWidth;

//     const clampedX = Math.max(0, Math.min(relativeX, maxTrackDistance));
//     const ratio = clampedX / maxTrackDistance;

//     const maxScroll =
//       containerRef.current.scrollWidth - containerRef.current.clientWidth;
//     containerRef.current.scrollLeft = ratio * maxScroll;
//   };

//   // Bắt đầu kéo thanh trượt
//   const handleThumbMouseDown = (e: ReactMouseEvent) => {
//     e.stopPropagation();
//     setIsDraggingThumb(true);
//   };

//   // Click trực tiếp vào bất kỳ vị trí nào trên thanh ray xám
//   const handleTrackClick = (e: ReactMouseEvent) => {
//     handleTrackMove(e.clientX);
//   };

//   // 3. Xử lý kéo trực tiếp danh sách card (Drag content)
//   const handleContentMouseDown = (e: ReactMouseEvent) => {
//     if (!containerRef.current) return;
//     setIsDraggingContent(true);
//     setStartX(e.pageX - containerRef.current.offsetLeft);
//     setInitialScrollLeft(containerRef.current.scrollLeft);
//   };

//   // Lắng nghe sự kiện toàn trang khi đang kéo (tránh tuột chuột khỏi thanh)
//   useEffect(() => {
//     const handleMouseMove = (e: MouseEvent) => {
//       if (isDraggingThumb) {
//         e.preventDefault();
//         handleTrackMove(e.clientX);
//       } else if (isDraggingContent && containerRef.current) {
//         e.preventDefault();
//         const x = e.pageX - containerRef.current.offsetLeft;
//         const walk = (x - startX) * 1.5; // Tốc độ trượt
//         containerRef.current.scrollLeft = initialScrollLeft - walk;
//       }
//     };

//     const handleMouseUp = () => {
//       setIsDraggingThumb(false);
//       setIsDraggingContent(false);
//     };

//     if (isDraggingThumb || isDraggingContent) {
//       window.addEventListener("mousemove", handleMouseMove);
//       window.addEventListener("mouseup", handleMouseUp);
//     }

//     return () => {
//       window.removeEventListener("mousemove", handleMouseMove);
//       window.removeEventListener("mouseup", handleMouseUp);
//     };
//   }, [isDraggingThumb, isDraggingContent, startX, initialScrollLeft]);

//   return (
//     <section className="w-full bg-white py-12 select-none">
//       <div className="max-w-7xl mx-auto px-6 md:px-12">
//         <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-8">
//           Todays Best Deals For You!
//         </h2>

//         {/* 1. Danh sách sản phẩm cuộn ngang */}
//         <div
//           ref={containerRef}
//           onScroll={updateProgress}
//           onMouseDown={handleContentMouseDown}
//           className={`flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
//             isDraggingContent ? "cursor-grabbing" : "cursor-grab"
//           }`}
//         >
//           {DEALS_PRODUCTS.map((product) => (
//             <div
//               key={product.id}
//               className="min-w-[260px] sm:min-w-[280px] flex-shrink-0"
//             >
//               <ProductCard product={product} />
//             </div>
//           ))}
//         </div>

//         {/* 2. Thanh ray cuộn có thể click và kéo thả (Interactive Track & Thumb) */}
//         <div
//           ref={trackRef}
//           onClick={handleTrackClick}
//           className="mt-8 w-full h-[6px] bg-gray-200 rounded-full relative cursor-pointer flex items-center py-2"
//         >
//           <div
//             onMouseDown={handleThumbMouseDown}
//             className={`h-[4px] bg-gray-800 rounded-full absolute cursor-grab active:cursor-grabbing transition-transform ease-out ${
//               isDraggingThumb ? "duration-0 scale-y-125" : "duration-75"
//             }`}
//             style={{
//               width: "25%", // Chiều dài con lăn 25%
//               left: `${scrollProgress * 75}%`, // Giới hạn chạy từ 0% đến 75% chiều dài thanh ray
//             }}
//           />
//         </div>
//       </div>
//     </section>
//   );
// }
