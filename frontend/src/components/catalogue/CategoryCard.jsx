export default function CategoryCard({ categoryName, products, onClickViewAll }) {
  const previewProducts = products.slice(0, 4)

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden flex flex-col justify-between">
      {/* Category Header */}
      <div className="p-4 border-b border-base-200 bg-base-200/40 flex items-center justify-between">
        <h3 className="font-bold text-lg text-base-content">{categoryName}</h3>
        <span className="badge badge-sm badge-neutral font-medium">{products.length} items</span>
      </div>

      {/* 4 Preview Items Box (Matches 4 small squares in sketch - non-clickable preview thumbnails) */}
      <div className="p-4">
        {products.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-base-content/50 border border-dashed rounded-xl bg-base-200/30">
            No items in category
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {previewProducts.map((prod) => (
              <div
                key={prod.id}
                className="group relative h-24 bg-base-200 rounded-xl overflow-hidden border border-base-200 select-none"
              >
                {prod.imageUrl ? (
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-base-content/40 font-medium">
                    No Image
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-1.5 text-white">
                  <p className="text-[11px] font-semibold truncate leading-tight">{prod.name}</p>
                  <p className="text-[10px] font-bold text-slate-200">₹{prod.price}</p>
                </div>
              </div>
            ))}

            {/* Fill missing preview slots if less than 4 */}
            {Array.from({ length: Math.max(0, 4 - previewProducts.length) }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="h-24 bg-base-200/30 rounded-xl border border-dashed border-base-300 flex items-center justify-center text-xs text-base-content/30"
              >
                Empty
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Wireframe Button: "Click to view all products" */}
      <div className="p-4 pt-0">
        <button
          type="button"
          onClick={() => onClickViewAll(categoryName)}
          className="btn btn-sm btn-outline btn-block rounded-xl border-base-300 text-xs font-semibold hover:btn-neutral"
        >
          Click to view all products &rarr;
        </button>
      </div>
    </div>
  )
}
