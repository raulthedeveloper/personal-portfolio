import React, { useState } from "react";
import Icon from "./Icon";

interface Product {
  id: number;
  name: string;
  sku: string;
  stock: number;
  price: number;
}
const initial: Product[] = [
  { id: 1, name: "Laptop", sku: "LAP-001", stock: 12, price: 1299 },
  { id: 2, name: "Monitor", sku: "MON-001", stock: 24, price: 249 },
  { id: 3, name: "Keyboard", sku: "KBD-001", stock: 38, price: 79 },
];
const blank = { name: "", sku: "", stock: 0, price: 0 };

export default function InventoryDemo() {
  const [products, setProducts] = useState<Product[]>(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  function edit(product?: Product) {
    setEditing(product ? product.id : null);
    setForm(product ? { ...product } : { ...blank });
    setOpen(true);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) return;
    if (
      products.some(
        (product) =>
          product.id !== editing &&
          product.sku.toLowerCase() === form.sku.trim().toLowerCase(),
      )
    ) {
      setNotice("Choose a unique SKU.");
      return;
    }
    setProducts((previous) =>
      editing !== null
        ? previous.map((product) =>
            product.id === editing ? { ...form, id: editing } : product,
          )
        : [
            ...previous,
            {
              ...form,
              id: Math.max(0, ...previous.map((product) => product.id)) + 1,
            },
          ],
    );
    setOpen(false);
    setNotice(
      editing === null ? "Product added to the demo." : "Product updated.",
    );
  }

  return (
    <div
      className="inventory-demo"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="inventory-heading">
        <strong>Products</strong>
        <button
          className="button button-primary button-small"
          onClick={() => edit()}
        >
          <Icon name="plus" size={14} />
          Add product
        </button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>{product.stock}</td>
                <td>
                  {product.price.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </td>
                <td className="product-actions">
                  <button
                    className="icon-button"
                    aria-label={`Edit ${product.name}`}
                    onClick={() => edit(product)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    className="icon-button danger"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => {
                      if (
                        window.confirm(`Remove ${product.name} from this demo?`)
                      ) {
                        setProducts(
                          products.filter((item) => item.id !== product.id),
                        );
                        setNotice("Product removed.");
                      }
                    }}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!products.length && (
        <p className="empty-state">No products. Add one to explore the demo.</p>
      )}
      {open && (
        <form className="product-form" onSubmit={save}>
          <h4>{editing === null ? "Add product" : "Edit product"}</h4>
          <div className="form-row">
            <label>
              Name
              <input
                required
                maxLength={80}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>
            <label>
              SKU
              <input
                required
                maxLength={30}
                value={form.sku}
                onChange={(event) =>
                  setForm({ ...form, sku: event.target.value })
                }
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Stock
              <input
                type="number"
                required
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) =>
                  setForm({ ...form, stock: Number(event.target.value) })
                }
              />
            </label>
            <label>
              Price
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  setForm({ ...form, price: Number(event.target.value) })
                }
              />
            </label>
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="button button-outline button-small"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              className="button button-primary button-small"
              type="submit"
            >
              Save product
            </button>
          </div>
        </form>
      )}
      <p className="demo-note" role="status">
        {notice ||
          "Interactive browser demo. Changes reset when you leave this page."}
      </p>
    </div>
  );
}
