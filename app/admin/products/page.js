"use client";
import PhotoInput from "../../components/PhotoInput";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../providers";
import { fetchAllProducts, createProduct, updateProduct, deleteProduct } from "../../lib/products";
import { CATEGORIES } from "../../lib/constants";

const EMPTY = {
  name: "",
  description: "",
  category: "",
  price: "",
  rating: "",
  stock: "",
  imageUrl: "",
};

export default function AdminProducts() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  useEffect(() => {
    if (user?.role === "Admin") load();
  }, [user]);

  async function load() {
    try {
      setProducts(await fetchAllProducts());
    } catch (e) {
      setProducts([]);
      setMsg(e.message);
    }
  }

  const [uploading, setUploading] = useState(false);

  function setField(k) {
    return (e) => setForm({ ...form, [k]: e.target.value });
  }

  function setNumberField(k) {
    return (e) => {
      const v = e.target.value.replace(/[^\d.]/g, "");
      setForm({ ...form, [k]: v });
    };
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      description: p.description || "",
      category: p.category || "",
      price: String(p.price ?? ""),
      rating: String(p.rating ?? ""),
      stock: String(p.stock ?? ""),
      imageUrl: p.image_url || "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setMsg("");
  }

  async function save() {
    setMsg("");

    if (!form.name.trim()) return setMsg("Name is required.");
    if (!form.category.trim()) return setMsg("Category is required.");
    if (form.price === "" || Number(form.price) <= 0)
      return setMsg("Price must be greater than 0.");
    if (form.stock === "" || Number(form.stock) < 0)
      return setMsg("Stock is required.");
    if (form.rating === "" || Number(form.rating) < 0 || Number(form.rating) > 5)
      return setMsg("Rating must be between 0 and 5.");

    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description || "",
        category: form.category,
        price: Number(form.price),
        rating: Number(form.rating),
        stock: Number(form.stock),
        imageUrl: form.imageUrl || "",
      };
      if (editingId) await updateProduct(editingId, payload);
      else await createProduct(payload);
      await load();
      resetForm();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this product?")) return;
    setMsg("");
    try {
      await deleteProduct(id);
      await load();
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (!authReady || !user || user.role !== "Admin") {
    return <main className="p-6 text-black">Checking access...</main>;
  }

  const box = "w-full border border-purple-200 rounded-xl px-3 py-2 text-black mb-2 bg-purple-50 outline-none focus:border-purple-400";

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Products</h2>
        <p className="mt-1 text-sm text-slate-500">Create, edit, and manage the store catalog.</p>
      </div>
      {msg && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{msg}</p>}

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-900">{editingId ? `Edit product #${editingId}` : "Add product"}</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <input className={box} placeholder="Name" value={form.name} onChange={setField("name")} />

          <select className={box} value={form.category} onChange={setField("category")}>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <input className={box} placeholder="Price" inputMode="decimal" value={form.price} onChange={setNumberField("price")} />
          <input className={box} placeholder="Stock" inputMode="numeric" value={form.stock} onChange={setNumberField("stock")} />
          <input className={box} placeholder="Rating (0-5)" inputMode="decimal" value={form.rating} onChange={setNumberField("rating")} />
          <input className={box + " md:col-span-2"} placeholder="Image URL" value={form.imageUrl} onChange={setField("imageUrl")} />
          <div className="md:col-span-2">
            <PhotoInput onBusy={setUploading} onUpload={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))} />
          </div>
          <textarea className={box + " md:col-span-2"} placeholder="Description" rows={2} value={form.description} onChange={setField("description")} />
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={save} disabled={busy || uploading} className="bg-purple-700 text-white px-5 py-2 rounded-full font-medium disabled:opacity-60">
            {busy ? "Saving..." : editingId ? "Update" : "Create"}
          </button>
          {editingId && (
            <button onClick={resetForm} className="bg-white border border-purple-300 text-purple-700 px-5 py-2 rounded-full">
              Cancel
            </button>
          )}
        </div>
      </div>

      {products === null && <p className="text-gray-500">Loading...</p>}
      {products && products.length === 0 && <p className="text-gray-500">No products.</p>}

      {products && products.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(products || []).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-5 py-4 text-slate-600">{p.category}</td>
                    <td className="px-5 py-4">Rs. {Number(p.price).toLocaleString()}</td>
                    <td className="px-5 py-4">{p.stock}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEdit(p)} className="rounded-lg bg-purple-100 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-200">Edit</button>
                        <button onClick={() => remove(p.id)} className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}