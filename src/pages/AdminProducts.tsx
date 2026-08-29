import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { getImageUrl } from "../utils/imageHelper";
import { getRolesFromToken } from "../utils/token";
import type {
  Brand,
  Category,
  Color,
  Product,
  ProductDetail,
  SubCategory,
} from "../types/admin";
import {
  adminProductApi,
  adminCategoryApi,
  adminBrandApi,
  adminColorApi,
  apiErrorMessage,
} from "../api/adminApi";

interface ProductForm {
  id: number | null;
  productName: string;
  code: string;
  description: string;
  price: string;
  discountPrice: string;
  hasDiscount: boolean;
  quantity: string;
  weight: string;
  size: string;
  categoryId: string;
  subCategoryId: string;
  brandId: string;
  colorId: string;
  newImages: File[];
}

const emptyForm: ProductForm = {
  id: null,
  productName: "",
  code: "",
  description: "",
  price: "",
  discountPrice: "",
  hasDiscount: false,
  quantity: "",
  weight: "",
  size: "",
  categoryId: "",
  subCategoryId: "",
  brandId: "",
  colorId: "",
  newImages: [],
};

const PAGE_SIZES = [10, 20, 50];

const AdminProducts = () => {
  const { showToast } = useToast();
  const roles = getRolesFromToken();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [colors, setColors] = useState<Color[]>([]);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalRecord, setTotalRecord] = useState(0);
  const [totalPage, setTotalPage] = useState(1);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterColor, setFilterColor] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminProductApi.list({
        PageNumber: pageNumber,
        PageSize: pageSize,
        ProductName: debouncedSearch || undefined,
        CategoryId: filterCategory ? Number(filterCategory) : undefined,
        BrandId: filterBrand ? Number(filterBrand) : undefined,
        ColorId: filterColor ? Number(filterColor) : undefined,
      });
      setProducts(res.products);
      setTotalRecord(res.totalRecord);
      setTotalPage(Math.max(1, res.totalPage));
      if (res.colors.length) setColors(res.colors);
      if (res.brands.length) setBrands(res.brands);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load products."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setPageNumber(1);
      setDebouncedSearch(search.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pageNumber,
    pageSize,
    debouncedSearch,
    filterCategory,
    filterBrand,
    filterColor,
  ]);

  useEffect(() => {
    adminCategoryApi
      .list()
      .then(setCategories)
      .catch(() => {});
    adminBrandApi
      .list({ PageNumber: 1, PageSize: 200 })
      .then((res) => setBrands(res.items))
      .catch(() => {});
    adminColorApi
      .list()
      .then(setColors)
      .catch(() => {});
  }, []);

  const appliedFilterCount =
    Number(!!debouncedSearch) +
    Number(!!filterCategory) +
    Number(!!filterBrand) +
    Number(!!filterColor);

  const selectedCategory = categories.find(
    (c) => String(c.id) === form.categoryId,
  );
  const subCategories: SubCategory[] = selectedCategory?.subCategories || [];
  const subCategoryOptions = selectedCategory
    ? subCategories
    : categories.flatMap((c) => c.subCategories);

  const openAddForm = () => {
    setForm(emptyForm);
    setDetail(null);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = async (product: Product) => {
    setShowForm(true);
    setDetailLoading(true);
    setFormError("");
    try {
      const d = await adminProductApi.detail(product.id);

      let categoryId = "";
      const subCategoryIds = new Map<number, number>();
      categories.forEach((cat) => {
        cat.subCategories.forEach((sc) => subCategoryIds.set(sc.id, cat.id));
      });
      if (d.subCategoryId && subCategoryIds.has(d.subCategoryId)) {
        categoryId = String(subCategoryIds.get(d.subCategoryId));
      }

      const brand = brands.find(
        (b) => b.brandName?.toLowerCase() === d.brand?.toLowerCase(),
      );
      const color = colors.find(
        (c) => c.colorName?.toLowerCase() === d.color?.toLowerCase(),
      );

      setForm({
        id: product.id,
        productName: d.productName ?? product.productName,
        code: d.code ?? "",
        description: d.description ?? "",
        price: String(d.price ?? product.price ?? ""),
        discountPrice: d.discountPrice ? String(d.discountPrice) : "",
        hasDiscount: Boolean(d.hasDiscount),
        quantity: String(d.quantity ?? product.quantity ?? ""),
        weight: d.weight ?? "",
        size: d.size ?? "",
        categoryId,
        subCategoryId: d.subCategoryId ? String(d.subCategoryId) : "",
        brandId: brand ? String(brand.id) : "",
        colorId: color ? String(color.id) : "",
        newImages: [],
      });
      setDetail(d);
    } catch (err) {
      setForm(emptyForm);
      setDetail(null);
      setFormError(apiErrorMessage(err, "Failed to load product details."));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setDetail(null);
    setFormError("");
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await adminProductApi.remove(id);
      showToast("Product deleted");
      if (products.length === 1 && pageNumber > 1) setPageNumber((p) => p - 1);
      else loadProducts();
    } catch (err) {
      showToast(apiErrorMessage(err, "Failed to delete product."));
    }
  };

  const handleRemoveExistingImage = async (imageId: number) => {
    if (!window.confirm("Remove this image?")) return;
    try {
      await adminProductApi.removeImage(imageId);
      setDetail((prev) =>
        prev
          ? { ...prev, images: prev.images.filter((img) => img.id !== imageId) }
          : prev,
      );
      showToast("Image removed");
    } catch (err) {
      showToast(apiErrorMessage(err, "Failed to remove image."));
    }
  };

  const handleAddImages = async (files: File[]) => {
    if (!form.id || files.length === 0) return;
    try {
      await adminProductApi.addImages(form.id, files);
      const d = await adminProductApi.detail(form.id);
      setDetail(d);
      setForm((prev) => ({ ...prev, newImages: [] }));
      showToast("Images added");
    } catch (err) {
      showToast(apiErrorMessage(err, "Failed to add images."));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productName.trim()) {
      setFormError("Product name is required.");
      return;
    }
    if (form.productName.trim().length > 100) {
      setFormError("Product name must be 100 characters or less.");
      return;
    }
    if (form.description.trim().length > 500) {
      setFormError("Description must be 500 characters or less.");
      return;
    }
    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setFormError("A valid price is required.");
      return;
    }
    if (
      form.quantity === "" ||
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) < 0
    ) {
      setFormError("Quantity must be a whole number of 0 or more.");
      return;
    }
    if (!form.code.trim()) {
      setFormError("Product code is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Description is required.");
      return;
    }
    if (!form.brandId) {
      setFormError("Brand is required.");
      return;
    }
    if (!form.colorId) {
      setFormError("Color is required.");
      return;
    }
    if (!form.subCategoryId) {
      setFormError("Sub-category is required.");
      return;
    }
    if (!form.id && form.newImages.length === 0) {
      setFormError("At least one product image is required.");
      return;
    }

    const payload = {
      productName: form.productName.trim(),
      description: form.description.trim(),
      price: Number(form.price) || 0,
      code: form.code.trim() || "0",
      hasDiscount: form.hasDiscount,
      discountPrice:
        form.hasDiscount && form.discountPrice !== ""
          ? Number(form.discountPrice)
          : undefined,
      quantity: form.quantity !== "" ? Number(form.quantity) : 0,
      weight: form.weight.trim() || undefined,
      size: form.size.trim() || undefined,
      brandId: Number(form.brandId),
      colorId: Number(form.colorId),
      subCategoryId: Number(form.subCategoryId),
    };

    setSubmitting(true);
    setFormError("");
    try {
      if (form.id) {
        await adminProductApi.update(form.id, payload);
        showToast("Product updated");
      } else {
        await adminProductApi.create(payload, form.newImages);
        showToast("Product created");
      }
      closeForm();
      loadProducts();
    } catch (err) {
      setFormError(apiErrorMessage(err, "Failed to save product."));
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setFilterCategory("");
    setFilterBrand("");
    setFilterColor("");
    setPageNumber(1);
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-black dark:text-white">
            Products
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Signed in as{" "}
            {roles.includes("SuperAdmin") ? "Super Admin" : "Admin"}
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center gap-2 bg-[#db4444] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-gray-300 dark:border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            setPageNumber(1);
          }}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500 max-w-[180px]"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.categoryName}
            </option>
          ))}
        </select>
        <select
          value={filterBrand}
          onChange={(e) => {
            setFilterBrand(e.target.value);
            setPageNumber(1);
          }}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500 max-w-[160px]"
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.brandName}
            </option>
          ))}
        </select>
        <select
          value={filterColor}
          onChange={(e) => {
            setFilterColor(e.target.value);
            setPageNumber(1);
          }}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500 max-w-[160px]"
        >
          <option value="">All colors</option>
          {colors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.colorName}
            </option>
          ))}
        </select>
        {appliedFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-sm text-[#db4444] hover:underline"
          >
            Clear filters ({appliedFilterCount})
          </button>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-4 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={loadProducts}
            className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
          >
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-16 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
          <p className="text-gray-500">No products found.</p>
          {appliedFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="mt-2 text-sm text-[#db4444] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-gray-300">
              <tr>
                <th className="p-3">Image</th>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Discount</th>
                <th className="p-3">Stock</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-gray-100 dark:border-gray-800"
                >
                  <td className="p-3">
                    <img
                      src={getImageUrl(p.image)}
                      alt={p.productName}
                      className="w-12 h-12 object-contain bg-gray-100 dark:bg-slate-800 rounded"
                    />
                  </td>
                  <td className="p-3">
                    <div className="text-black dark:text-white line-clamp-1 max-w-[240px]">
                      {p.productName}
                    </div>
                    <div className="text-xs text-gray-400">
                      {p.code ? `Code: ${p.code}` : ""}
                    </div>
                  </td>
                  <td className="p-3 text-gray-500 dark:text-gray-400">
                    {p.categoryName || "-"}
                  </td>
                  <td className="p-3 text-black dark:text-white">${p.price}</td>
                  <td className="p-3 text-gray-500 dark:text-gray-400">
                    {p.hasDiscount ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-0.5 text-xs font-medium">
                        ${p.discountPrice}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        Number(p.quantity) <= 0
                          ? "bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                          : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {p.quantity}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => openEditForm(p)}
                        className="text-gray-500 hover:text-black dark:hover:text-white"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id, p.productName)}
                        className="text-gray-500 hover:text-red-500"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalRecord > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
          <p className="text-sm text-gray-500">
            {totalRecord.toLocaleString()} product{totalRecord !== 1 ? "s" : ""}{" "}
            · page {pageNumber} of {totalPage}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPageNumber(1);
              }}
              className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
            <button
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-black dark:text-white disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              onClick={() => setPageNumber((p) => Math.min(totalPage, p + 1))}
              disabled={pageNumber >= totalPage}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-black dark:text-white disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-black dark:text-white">
                {form.id ? "Edit Product" : "Add Product"}
              </h2>
              <button
                onClick={closeForm}
                className="text-gray-500 hover:text-black dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <div className="py-16 text-center text-gray-500">
                Loading product details...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Product name *
                  </label>
                  <input
                    type="text"
                    value={form.productName}
                    onChange={(e) =>
                      setForm({ ...form, productName: e.target.value })
                    }
                    className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Code
                    </label>
                    <input
                      type="text"
                      value={form.code}
                      onChange={(e) =>
                        setForm({ ...form, code: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Price ($) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.quantity}
                      onChange={(e) =>
                        setForm({ ...form, quantity: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    rows={3}
                    className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Weight (e.g. 0.5)
                    </label>
                    <input
                      type="text"
                      value={form.weight}
                      onChange={(e) =>
                        setForm({ ...form, weight: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Size (e.g. S,M,L)
                    </label>
                    <input
                      type="text"
                      value={form.size}
                      onChange={(e) =>
                        setForm({ ...form, size: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 justify-start md:justify-center pt-6">
                    <label className="flex items-center gap-2 text-sm text-black dark:text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.hasDiscount}
                        onChange={(e) =>
                          setForm({ ...form, hasDiscount: e.target.checked })
                        }
                      />
                      Has discount
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Discount price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      disabled={!form.hasDiscount}
                      value={form.discountPrice}
                      onChange={(e) =>
                        setForm({ ...form, discountPrice: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Category
                    </label>
                    <select
                      value={form.categoryId}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          categoryId: e.target.value,
                          subCategoryId: "",
                        })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.categoryName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Sub-category *
                    </label>
                    <select
                      value={form.subCategoryId}
                      onChange={(e) =>
                        setForm({ ...form, subCategoryId: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    >
                      <option value="">
                        {selectedCategory
                          ? "Select sub-category"
                          : "Select category first"}
                      </option>
                      {subCategoryOptions.map((sc) => (
                        <option key={sc.id} value={sc.id}>
                          {sc.subCategoryName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Brand *
                    </label>
                    <select
                      value={form.brandId}
                      onChange={(e) =>
                        setForm({ ...form, brandId: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    >
                      <option value="">Select brand</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.brandName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Color *
                    </label>
                    <select
                      value={form.colorId}
                      onChange={(e) =>
                        setForm({ ...form, colorId: e.target.value })
                      }
                      className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                    >
                      <option value="">Select color</option>
                      {colors.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.colorName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* New images (create) */}
                {!form.id && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Images
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) =>
                        setForm({
                          ...form,
                          newImages: Array.from(e.target.files || []),
                        })
                      }
                      className="text-sm text-black dark:text-white"
                    />
                    {form.newImages.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        {form.newImages.length} image(s) selected
                      </p>
                    )}
                  </div>
                )}

                {/* Existing images (edit) */}
                {form.id && (
                  <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-medium text-black dark:text-white">
                        Product images
                      </label>
                      <span className="flex items-center gap-2 text-sm">
                        <input
                          id="edit-image-upload"
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length) handleAddImages(files);
                            e.target.value = "";
                          }}
                        />
                        <label
                          htmlFor="edit-image-upload"
                          className="flex items-center gap-1.5 text-sm text-[#db4444] hover:text-red-600 cursor-pointer"
                        >
                          <ImagePlus size={16} /> Add images
                        </label>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {(detail?.images || []).map((img) => (
                        <div key={img.id} className="relative group">
                          <img
                            src={getImageUrl(img.images)}
                            alt=""
                            className="w-full h-20 object-contain bg-gray-100 dark:bg-slate-800 rounded"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(img.id)}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove image"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                      {!detail?.images?.length && (
                        <p className="text-sm text-gray-400 col-span-full">
                          No images yet.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded px-4 py-2">
                    {formError}
                  </div>
                )}

                <div className="flex justify-end gap-4 mt-2">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="text-black dark:text-white font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#db4444] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    {submitting
                      ? "Saving..."
                      : form.id
                        ? "Save Changes"
                        : "Add Product"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
